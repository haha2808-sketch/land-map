// 토지이음 토지이용규제 행위제한 서비스(공공데이터포털) 호출. 서버에서만 사용할 것(키 노출 방지).
import { createGuard } from "./callGuard";

// 명세: 토지이음 표준연계모듈 연계가이드(2024.02) — HANDOFF.md 참고.
// 실호출로 확인한 것: 응답은 EUC-KR, areaCd·landUseNm 필수, landUseNm은 정확한 행위명이어야 함
// (없으면 NODE_DESC가 "검색결과 없음"), 초당 요청 제한 초과 시 HTTP 429.

const BASE = "https://apis.data.go.kr/1613000/arLandUseInfoService";

export type ActRestriction = {
  uname: string; // 지역지구명
  ucode: string;
  act: string; // 행위 (예: 건축)
  result: string; // 가능여부
  landUseName: string; // 토지이용명
  law: string; // 참조 법령조항
  definition: string; // 정의 및 참조사항
  conditions: string[]; // 조건·제한·예외사항
};

type CallError = "NO_KEY" | "RATE_LIMIT" | "UPSTREAM" | "BLOCKED";

export type ActLookupResult =
  | { ok: true; items: ActRestriction[]; noResult: boolean }
  | { ok: false; code: CallError; message: string };

const tag = (s: string, name: string) =>
  (s.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`)) ?? [])[1]?.trim() ?? "";
const all = (s: string, name: string) =>
  [...s.matchAll(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "g"))].map((m) => m[1]);

// 요청을 한 줄로 세우고 간격을 둠(초당 제한 대응) + 같은 요청은 잠시 캐시.
const MIN_GAP_MS = 1100;
const CACHE_MS = 10 * 60 * 1000;
let chain: Promise<unknown> = Promise.resolve();
let lastAt = 0;
const cache = new Map<string, { at: number; value: unknown }>();

function throttled<T>(fn: () => Promise<T>): Promise<T> {
  const run = chain.then(async () => {
    const wait = lastAt + MIN_GAP_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    try {
      return await fn();
    } finally {
      lastAt = Date.now();
    }
  });
  chain = run.catch(() => undefined);
  return run;
}

type CallResult = { ok: true; xml: string } | { ok: false; error: CallError };

// 연속 실패가 10번이 되면 1시간 동안 외부 호출을 중단(쿼터 보호). 성공하면 초기화.
const guard = createGuard("data.go.kr-landuse", { maxFailures: 10, cooldownMs: 60 * 60 * 1000 });

async function call(path: string, params: Record<string, string>): Promise<CallResult> {
  const key = process.env.DATA_GO_KR_SERVICE_KEY;
  if (!key) return { ok: false, error: "NO_KEY" };
  if (!guard.canCall()) return { ok: false, error: "BLOCKED" };
  const url = `${BASE}/${path}?${new URLSearchParams({ serviceKey: key, ...params })}`;
  try {
    const res = await throttled(() => fetch(url, { cache: "no-store" }));
    if (res.status === 429) {
      guard.failure();
      return { ok: false, error: "RATE_LIMIT" };
    }
    if (!res.ok) {
      guard.failure();
      return { ok: false, error: "UPSTREAM" };
    }
    const xml = new TextDecoder("euc-kr").decode(await res.arrayBuffer());
    if (xml.includes("<OpenAPI_ServiceResponse>") || xml.includes("<ERROR_CODE>")) {
      guard.failure();
      return { ok: false, error: "UPSTREAM" };
    }
    guard.success();
    return { ok: true, xml };
  } catch {
    guard.failure();
    return { ok: false, error: "UPSTREAM" };
  }
}

async function cached<T>(k: string, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(k);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value as T;
  const value = await fn();
  // 실패 결과는 캐시하지 않음
  if ((value as { ok?: boolean }).ok) cache.set(k, { at: Date.now(), value });
  return value;
}

const errMsg = {
  NO_KEY: "DATA_GO_KR_SERVICE_KEY가 설정되지 않았습니다.",
  RATE_LIMIT: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.",
  UPSTREAM: "토지이음 서비스에서 오류가 왔습니다.",
  BLOCKED: "연속 실패가 10번을 넘어 외부 호출을 잠시 중단했습니다(쿼터 보호). 나중에 다시 시도해 주세요.",
} as const;

/** 지역지구(ucode)별, 행위명별 가능 여부와 조건을 조회. areaCd는 시군구코드(PNU 앞 5자리). */
export function lookupActRestriction(areaCd: string, ucode: string, landUseNm: string) {
  return cached<ActLookupResult>(`act:${areaCd}:${ucode}:${landUseNm}`, async () => {
    const r = await call("DTarLandUseInfo", { areaCd, ucodeList: ucode, landUseNm });
    if (!r.ok) return { ok: false, code: r.error, message: errMsg[r.error] };
    const conds = new Map<string, string>();
    for (const q of all(r.xml, "QnodeCond")) conds.set(tag(q, "RNUM"), tag(q, "QNODE_DESC"));
    const items: ActRestriction[] = [];
    let noResult = false;
    for (const it of all(r.xml, "item")) {
      for (const ar of all(it, "actRegList")) {
        const landUseName = tag(ar, "NODE_DESC");
        if (landUseName === "검색결과 없음") {
          noResult = true;
          continue;
        }
        items.push({
          uname: tag(it, "UNAME"),
          ucode: tag(it, "UCODE"),
          act: tag(ar, "ACT_NM"),
          result: tag(ar, "REG_NM"),
          landUseName,
          law: tag(ar, "LU_REF_LAW_NM1"),
          definition: tag(ar, "DEF_REF"),
          conditions: all(ar, "RNUM").map((n) => conds.get(n)).filter((c): c is string => Boolean(c)),
        });
      }
    }
    return { ok: true, items, noResult: noResult && items.length === 0 };
  });
}

/** 키워드로 토지이용행위 이름 검색(정확한 행위명을 찾기 위함). */
export function searchActNames(q: string) {
  return cached<{ ok: true; names: string[] } | { ok: false; code: CallError; message: string }>(
    `names:${q}`,
    async () => {
      const r = await call("DTsearchLunCd", { pageNum: "1", numOfRows: "30", landUseNm: q });
      if (!r.ok) return { ok: false, code: r.error, message: errMsg[r.error] };
      return { ok: true, names: all(r.xml, "LUN_NM").map((s) => s.trim()) };
    },
  );
}

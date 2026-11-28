// 토지가격비준표 조회·결합. 순수 함수(데이터는 호출하는 쪽이 넘김).
//
// 데이터 형식은 scripts/bijun_to_json.py 가 만드는 data/bijun.json 과 같다(저장소에는 올리지 않음).
// 방향: 행 이름 = 비교표준지, 열 이름 = 지가산정대상필지. 값은 "표준지 → 대상" 가격배율.
//   근거: 「2025년도 적용 개별공시지가 조사·산정지침」 p160(책 156쪽) "세로방향: 표준지의 토지특성배율, 가로방향: 지가산정대상필지의 토지특성배율".
//   산정: 대상필지 지가 = 표준지 지가 × 가격배율(p162~163). 특성이 같으면 1.00.
// 결정(사용자, 2026-11-28): 값이 "-"(null)인 칸은 미적용 → 곱하지 않고 건너뜀. 사천읍 비준표를 지역 구분 없이 획일 적용(근사).

export type BijunSection = {
  rows: string[]; // 비교표준지 쪽 이름
  cols: string[]; // 대상필지 쪽 이름
  values: (number | null)[][]; // values[행][열]
};
export type BijunTable = Record<string /* 용도지역(시트명) */, Record<string /* 항목명 */, BijunSection>>;

export type RatioLookup =
  | { ok: true; ratio: number | null } // null = 미적용(칸이 "-")
  | { ok: false; reason: string };

export function lookupRatio(
  table: BijunTable,
  zone: string,
  section: string,
  standard: string,
  target: string,
): RatioLookup {
  const sheet = table[zone];
  if (!sheet) return { ok: false, reason: `용도지역 시트 없음: ${zone}` };
  const sec = sheet[section];
  if (!sec) return { ok: false, reason: `${zone}에 항목 없음: ${section}` };
  const r = sec.rows.indexOf(standard);
  if (r < 0) return { ok: false, reason: `${section}에 표준지 값 없음: ${standard}` };
  const c = sec.cols.indexOf(target);
  if (c < 0) return { ok: false, reason: `${section}에 대상 값 없음: ${target}` };
  return { ok: true, ratio: sec.values[r]?.[c] ?? null };
}

export type RatioItem = { section: string; standard: string; target: string };
export type RatioDetail = { section: string; standard: string; target: string; ratio: number | null; note?: string };

export type CombineResult =
  | { ok: true; price: number; ratio: number; details: RatioDetail[] }
  | { ok: false; reason: string };

/** 항목별 배율을 곱해 대상필지 지가를 구한다. 미적용(null) 항목은 건너뛰고 details에 표시. 반올림·절사는 하지 않음. */
export function combineRatios(
  table: BijunTable,
  zone: string,
  standardPrice: number,
  items: RatioItem[],
): CombineResult {
  if (!Number.isFinite(standardPrice) || standardPrice <= 0) return { ok: false, reason: "표준지 지가는 0보다 커야 합니다." };
  let ratio = 1;
  const details: RatioDetail[] = [];
  for (const it of items) {
    const res = lookupRatio(table, zone, it.section, it.standard, it.target);
    if (!res.ok) return { ok: false, reason: res.reason };
    if (res.ratio === null) {
      details.push({ ...it, ratio: null, note: "비준표 칸이 '-'라 미적용" });
      continue;
    }
    ratio *= res.ratio;
    details.push({ ...it, ratio: res.ratio });
  }
  return { ok: true, price: standardPrice * ratio, ratio, details };
}

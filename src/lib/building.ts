// 건축법상 접도(대지와 도로의 관계) 조건과 건축 가능성 참고 판정. 클라이언트·서버 공용(순수 함수).
//
// 근거(국가법령정보센터 원문 확인, 2026-11-28 시점 현행 조문):
// - 건축법 제2조 제1항 제11호: "도로"란 보행과 자동차 통행이 가능한 너비 4미터 이상의 도로(지형적으로 자동차 통행이
//   불가능한 경우와 막다른 도로의 경우에는 대통령령으로 정하는 구조와 너비의 도로)로서 ① 관계 법령에 따라 신설·변경 고시가 된 도로
//   ② 건축허가·신고 시 허가권자가 위치를 지정·공고한 도로, 또는 그 예정도로.
// - 건축법 제44조 제1항: 대지는 2미터 이상이 도로(자동차만의 통행에 사용되는 도로는 제외)에 접하여야 한다. 다만 ① 출입에 지장이
//   없다고 인정되는 경우 ② 대통령령으로 정하는 공지가 있는 경우 ③ 농막을 건축하는 경우는 예외. 제2항: 도로의 너비·접하는 길이 등은 대통령령.
// - 건축법 시행령 제28조 제1항: 위 ②의 공지 = 광장, 공원, 유원지, 그 밖에 관계 법령에 따라 건축이 금지되고 공중의 통행에 지장이 없는 공지로서 허가권자가 인정한 것.
//   제2항: 연면적 합계 2천㎡(공장 3천㎡) 이상 건축물(축사·작물 재배사 등 건축조례로 정하는 규모의 건축물 제외)은 너비 6미터 이상 도로에 4미터 이상 접해야 함.
// - 건축법 시행령 제3조의3: 지형적 조건으로 차량 통행용 도로 설치가 곤란하다고 허가권자가 인정해 위치를 지정·공고한 구간은 너비 3미터 이상
//   (길이 10미터 미만 막다른 도로는 2미터 이상). 그 밖의 막다른 도로는 길이별 너비 기준(표). 표의 값(10m 미만 2m, 10m 이상 35m 미만 3m,
//   35m 이상 6m[도시지역 아닌 읍·면은 4m])은 법제처 화면에서 텍스트로 읽지 못해 질의회신·해설 자료로 대조함 → 적용 전 원문 확인 필요.
// - 도로접면 12구분·정의: 「2025년도 적용 개별공시지가 조사·산정지침」 토지특성조사 도로접면 표(PDF 123~124쪽). 이는 공시지가 조사 기준이며
//   "사실상 이용 중인 도로(현황도로)" 기준이라 건축법상 도로 지위와 같지 않음.

export type RoadLevel = "likely" | "check" | "unlikely" | "blocked" | "unknown";

export type RoadRule = {
  code: string; // 지침 전산코드 01~12
  name: string; // 도로접면(약어)
  definition: string; // 지침상 적용범위(요약)
  level: RoadLevel;
  summary: string; // 건축법 접도 관점의 한 줄 요약
  checks: string[]; // 추가로 확인할 사항
};

const COMMON_WIDE_CHECKS = [
  "그 도로가 건축법상 도로인지(관계 법령에 따른 고시 도로, 허가권자가 위치를 지정·공고한 도로 등, 법 제2조 제1항 제11호 가·나목) 확인",
  "대지가 그 도로에 2m 이상 접하는지(접한 길이) 확인 — 법 제44조 제1항",
  "연면적 2,000㎡(공장 3,000㎡) 이상이면 너비 6m 이상 도로에 4m 이상 접해야 함 — 시행령 제28조 제2항",
];

export const ROAD_RULES: RoadRule[] = [
  { code: "01", name: "광대한면", definition: "폭 25m 이상 도로에 한 면 접함", level: "likely", summary: "폭 8m 이상 도로에 접해 너비 4m 요건은 충족하는 규모", checks: COMMON_WIDE_CHECKS },
  { code: "02", name: "광대소각", definition: "광대로에 한 면 접하고 소로(폭 8m 이상 12m 미만) 이상 도로에 한 면 이상 접함", level: "likely", summary: "폭 8m 이상 도로에 접해 너비 4m 요건은 충족하는 규모", checks: COMMON_WIDE_CHECKS },
  { code: "03", name: "광대세각", definition: "광대로에 한 면 접하고 자동차 통행이 가능한 세로(폭 8m 미만)에 한 면 이상 접함", level: "likely", summary: "광대로(폭 25m 이상)에 접해 너비 4m 요건은 충족하는 규모", checks: COMMON_WIDE_CHECKS },
  { code: "04", name: "중로한면", definition: "폭 12m 이상 25m 미만 도로에 한 면 접함", level: "likely", summary: "폭 8m 이상 도로에 접해 너비 4m 요건은 충족하는 규모", checks: COMMON_WIDE_CHECKS },
  { code: "05", name: "중로각지", definition: "중로에 한 면 접하고 중로·소로·자동차 통행 가능한 세로(가)에 한 면 이상 접함", level: "likely", summary: "폭 8m 이상 도로에 접해 너비 4m 요건은 충족하는 규모", checks: COMMON_WIDE_CHECKS },
  { code: "06", name: "소로한면", definition: "폭 8m 이상 12m 미만 도로에 한 면 접함", level: "likely", summary: "폭 8m 이상 도로에 접해 너비 4m 요건은 충족하는 규모", checks: COMMON_WIDE_CHECKS },
  { code: "07", name: "소로각지", definition: "소로에 두 면 이상 접하거나 소로에 한 면, 자동차 통행 가능한 세로(가)에 한 면 이상 접함", level: "likely", summary: "폭 8m 이상 도로에 접해 너비 4m 요건은 충족하는 규모", checks: COMMON_WIDE_CHECKS },
  {
    code: "08", name: "세로한면(가)", definition: "자동차 통행이 가능한 폭 8m 미만 도로에 한 면 접함", level: "check",
    summary: "자동차 통행은 가능하나 폭이 4m 이상인지 이 자료로는 알 수 없음(8m 미만이라는 것만 앎)",
    checks: [
      "도로 너비가 4m 이상인지 확인(보행과 자동차 통행 가능한 너비 4m 이상 — 법 제2조 제1항 제11호)",
      "4m 미만이면: 지형적 조건으로 허가권자가 위치를 지정·공고한 구간(너비 3m 이상), 또는 막다른 도로의 길이별 너비 기준(시행령 제3조의3)에 해당하는지 확인",
      "건축법상 도로 지위(고시·지정·공고) 및 대지가 2m 이상 접하는지 확인 — 법 제44조 제1항",
    ],
  },
  {
    code: "09", name: "세각(가)", definition: "자동차 통행이 가능한 세로에 두 면 이상 접함", level: "check",
    summary: "자동차 통행은 가능하나 폭이 4m 이상인지 알 수 없음. 두 면 접해 한 면이라도 요건을 충족하면 유리",
    checks: [
      "접한 도로들 중 너비 4m 이상 건축법상 도로가 있는지 확인",
      "대지가 그 도로에 2m 이상 접하는지 확인 — 법 제44조 제1항",
      "막다른 도로이면 길이별 너비 기준 확인(시행령 제3조의3)",
    ],
  },
  {
    code: "10", name: "세로한면(불)", definition: "자동차 통행은 불가능하나 이륜자동차 통행이 가능한 세로에 한 면 접함", level: "unlikely",
    summary: "건축법상 도로는 '보행과 자동차 통행이 가능한 너비 4m 이상'이 원칙이라 접도 요건 미충족 가능성이 큼",
    checks: [
      "예외 가능성: 지형적 조건으로 차량 통행용 도로 설치가 곤란하다고 허가권자가 위치를 지정·공고한 구간(너비 3m 이상, 막다른 도로 10m 미만은 2m 이상 — 시행령 제3조의3 제1호)",
      "법 제44조 제1항 단서 예외(출입에 지장이 없다고 인정, 광장·공원 등 공지, 농막) 해당 여부",
      "허가권자(시·군·구)에 건축 가능 여부 사전 확인 필요",
    ],
  },
  {
    code: "11", name: "세각(불)", definition: "자동차 통행은 불가능하나 이륜자동차 통행이 가능한 세로에 두 면 이상 접함", level: "unlikely",
    summary: "건축법상 도로는 '보행과 자동차 통행이 가능한 너비 4m 이상'이 원칙이라 접도 요건 미충족 가능성이 큼",
    checks: [
      "예외 가능성: 지형적 조건으로 지정·공고된 도로(너비 3m 이상 — 시행령 제3조의3 제1호)",
      "법 제44조 제1항 단서 예외(출입에 지장이 없다고 인정, 광장·공원 등 공지, 농막) 해당 여부",
      "허가권자(시·군·구)에 건축 가능 여부 사전 확인 필요",
    ],
  },
  {
    code: "12", name: "맹지", definition: "이륜자동차 통행이 불가능한 도로에 접한 토지와 도로에 접하지 않은 토지", level: "blocked",
    summary: "도로에 접하지 않아 대지가 2m 이상 도로에 접해야 한다는 요건(법 제44조 제1항)을 원칙적으로 충족하지 못함",
    checks: [
      "법 제44조 제1항 단서 예외: ① 출입에 지장이 없다고 인정되는 경우 ② 주변에 광장·공원·유원지 등 허가권자가 인정한 공지가 있는 경우(시행령 제28조 제1항) ③ 농막 건축",
      "현황도로가 아닌 지적도상 도로·통행권(도로 확보 가능성) 등은 이 자료로 알 수 없음",
      "허가권자(시·군·구)에 건축 가능 여부 사전 확인 필요",
    ],
  },
];

const ALIASES: Record<string, string> = {
  광대로한면: "01", 광대한면: "01", 광대소각: "02", 광대세각: "03", 중로한면: "04", 중로각지: "05", 소로한면: "06", 소로각지: "07",
  세로한면가: "08", 세로가: "08", 세각가: "09", 세로한면불: "10", 세로불: "10", 세각불: "11", 맹지: "12",
};

/** 도로접면 코드(01~12) 또는 이름으로 규칙을 찾음. 못 찾으면 null. */
export function getRoadRule(code?: string, name?: string): RoadRule | null {
  const byCode = ROAD_RULES.find((r) => r.code === code);
  if (byCode) return byCode;
  const key = (name ?? "").replace(/[\s()（）-]/g, "");
  const c = ALIASES[key];
  return ROAD_RULES.find((r) => r.code === c) ?? null;
}

export type Buildability = {
  tone: "good" | "caution" | "bad" | "unknown";
  label: string;
  reasons: string[];
};

/**
 * 건축 가능성 참고 판정. road: 도로접면 규칙, act: 지역지구 행위제한 조회 결과(가능여부 문자열, 없으면 미조회).
 * 행위제한 응답에서 확인된 가능여부 값은 "가능"뿐이라(다른 값은 미확인), "가능" 이외는 확인 필요로 처리하고 "불가"가 들어 있으면 불가로 봄.
 */
export function judgeBuildability(
  road: RoadRule | null,
  act?: { name: string; result: string; hasConditions: boolean } | null,
): Buildability {
  const reasons: string[] = [];
  const actState = !act ? "none" : act.result.includes("불가") ? "no" : act.result.trim() === "가능" ? "yes" : "other";

  if (!road) reasons.push("도로접면 정보를 해석하지 못해 도로 조건을 판단할 수 없음");
  else reasons.push(`도로접면 ${road.name}: ${road.summary}`);
  if (act) reasons.push(`행위제한(${act.name}): ${act.result || "결과 없음"}${act.hasConditions ? " — 조건·제한 있음" : ""}`);
  else reasons.push("지역지구 행위제한은 아직 조회하지 않음(아래에서 행위를 선택해 조회)");

  if (actState === "no") return { tone: "bad", label: "건축 곤란 — 지역지구 행위제한상 불가", reasons };
  if (road?.level === "blocked") return { tone: "bad", label: "건축 곤란 가능성 큼 — 맹지(접도 요건)", reasons };
  if (road?.level === "unlikely") return { tone: "bad", label: "건축 곤란 가능성 — 접도 요건 미충족 우려", reasons };
  if (!road) return { tone: "unknown", label: "판단 불가 — 도로 조건 불명", reasons };
  if (road.level === "check") return { tone: "caution", label: "조건부 — 도로 너비 확인 필요", reasons };
  if (actState === "yes") {
    return act?.hasConditions
      ? { tone: "caution", label: "건축 가능성 높음 — 단, 행위제한 조건 확인 필요", reasons }
      : { tone: "good", label: "건축 가능성 높음 (확인 사항 있음)", reasons };
  }
  if (actState === "other") return { tone: "caution", label: "조건부 — 행위제한 결과 확인 필요", reasons };
  return { tone: "caution", label: "도로 조건 양호 — 행위제한 조회 필요", reasons };
}

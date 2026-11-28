// 공법상 제한(도시·군계획시설, 기타제한구역) 저촉에 따른 지가 보정. 순수 함수.
//
// 근거: 「2025년도 적용 개별공시지가 조사·산정지침」(국토교통부, 2024.10) 도시·군계획시설(PDF p167~169)·기타제한구역(p171) 보정식.
//   P = S × [1 − ρ(1 − α)] / [1 − θ(1 − β)]
//   P 대상필지 ㎡당 지가, S 비교표준지 ㎡당 지가, ρ 대상필지 저촉률, θ 비교표준지 저촉률,
//   α 대상필지에 적용할 시설(구역) 가격배율, β 비교표준지에 적용할 시설(구역) 가격배율. 저촉이 없는 일반필지는 배율 1(저촉률 0).
// 지침의 계산 예: S=540,000, ρ=0.5, α=0.6, 표준지는 일반 → 432,000.
//
// 주의(HANDOFF.md 기준 미확인):
// - 지침의 "셋째 자리까지 구하고 이하 절사"가 어느 값(저촉률·배율·지가)에 걸리는지는 이 코드에서 단정하지 않음 → 반올림·절사를 하지 않고 원값을 반환.
// - 가격배율(α, β)의 실제 값은 한국부동산원 비준표에서 와야 하며, 이 저장소에는 임의 값을 두지 않음(호출하는 쪽이 입력).
// - 지정면적 10% 이하면 지정 없는 것으로 보는 규정(p167~)은 호출 전에 처리해야 함(이 함수는 입력 저촉률을 그대로 사용).

export type RestrictionInput = {
  /** 저촉률 0~1 (저촉 면적 ÷ 필지 면적). 저촉 없으면 0 */
  rate: number;
  /** 시설(구역) 가격배율. 저촉 없으면 1 */
  multiplier: number;
};

export type AdjustInput = {
  /** 비교표준지 ㎡당 지가(원) */
  standardPrice: number;
  /** 대상필지의 저촉 */
  target: RestrictionInput;
  /** 비교표준지의 저촉(일반 표준지면 rate 0, multiplier 1) */
  standard: RestrictionInput;
};

export type AdjustResult =
  | { ok: true; price: number; targetFactor: number; standardFactor: number }
  | { ok: false; reason: string };

function validRestriction(r: RestrictionInput): string | null {
  if (!Number.isFinite(r.rate) || r.rate < 0 || r.rate > 1) return "저촉률은 0 이상 1 이하여야 합니다.";
  if (!Number.isFinite(r.multiplier) || r.multiplier <= 0) return "가격배율은 0보다 커야 합니다.";
  return null;
}

/** 저촉에 따른 배율 요소: 1 − 저촉률 × (1 − 가격배율) */
export function restrictionFactor(r: RestrictionInput): number {
  return 1 - r.rate * (1 - r.multiplier);
}

export function adjustForRestriction(input: AdjustInput): AdjustResult {
  if (!Number.isFinite(input.standardPrice) || input.standardPrice <= 0) {
    return { ok: false, reason: "비교표준지 지가는 0보다 커야 합니다." };
  }
  const err = validRestriction(input.target) ?? validRestriction(input.standard);
  if (err) return { ok: false, reason: err };
  const targetFactor = restrictionFactor(input.target);
  const standardFactor = restrictionFactor(input.standard);
  if (standardFactor === 0) return { ok: false, reason: "비교표준지 보정 요소가 0이라 계산할 수 없습니다." };
  return { ok: true, price: (input.standardPrice * targetFactor) / standardFactor, targetFactor, standardFactor };
}

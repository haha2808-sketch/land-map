"use client";

import type { Buildability, RoadRule } from "@/lib/building";

const TONE: Record<Buildability["tone"], string> = {
  good: "border-emerald-500 bg-emerald-500/15 text-emerald-300",
  caution: "border-amber-500 bg-amber-500/15 text-amber-300",
  bad: "border-red-500 bg-red-500/15 text-red-300",
  unknown: "border-zinc-500 bg-zinc-500/15 text-zinc-300",
};

/** 건축 가능성 종합 표시(상단 배지). 참고용 추정임을 항상 함께 표시. */
export function BuildBadge({ result }: { result: Buildability }) {
  return (
    <div className={`mb-3 rounded border p-2 ${TONE[result.tone]}`}>
      <p className="text-xs opacity-80">건축 가능 여부 (참고용 추정)</p>
      <p className="font-semibold">{result.label}</p>
      <ul className="mt-1 list-disc pl-4 text-xs opacity-90">
        {result.reasons.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}

const LEVEL_TEXT: Record<RoadRule["level"], string> = {
  likely: "접도 요건 충족 가능성 높음",
  check: "확인 필요",
  unlikely: "접도 요건 미충족 우려",
  blocked: "접도 요건 미충족(맹지)",
  unknown: "판단 불가",
};

/** 건축법상 도로조건 상세: 이 필지의 도로접면 해석 + 건축법 접도 요건 + 추가 확인 사항. */
export function RoadConditions({ road, nameFromData }: { road: RoadRule | null; nameFromData: string }) {
  return (
    <div className="mt-4 border-t border-zinc-300 pt-3">
      <h2 className="mb-2 font-semibold">건축법상 도로조건</h2>

      {road ? (
        <div className="rounded bg-zinc-500/10 p-2">
          <p className="font-medium">
            {road.name} · {LEVEL_TEXT[road.level]}
          </p>
          <p className="mt-1 text-xs text-zinc-400">조사 기준(개별공시지가 조사·산정지침): {road.definition}</p>
          <p className="mt-1 text-xs">{road.summary}</p>
          <p className="mt-2 text-xs font-medium">추가 확인 사항</p>
          <ul className="list-disc pl-4 text-xs">
            {road.checks.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-xs text-zinc-400">도로접면 &quot;{nameFromData}&quot;를 해석하지 못했습니다.</p>
      )}

      <details className="mt-2 text-xs">
        <summary className="cursor-pointer font-medium">건축법상 접도 요건 (법령 근거)</summary>
        <ul className="mt-1 list-disc pl-4 text-zinc-300">
          <li>
            대지는 <b>2m 이상</b>이 도로(자동차만의 통행에 사용되는 도로 제외)에 접해야 함 — 건축법 제44조 제1항
          </li>
          <li>
            예외: ① 출입에 지장이 없다고 인정되는 경우 ② 광장·공원·유원지 등 건축이 금지되고 공중 통행에 지장 없는 공지로서 허가권자가 인정한 경우(시행령 제28조 제1항) ③ 농막 건축 — 같은 항 단서
          </li>
          <li>
            &quot;도로&quot; = 보행과 자동차 통행이 가능한 <b>너비 4m 이상</b>의 도로로서 관계 법령에 따라 신설·변경 고시가 된 도로, 또는 허가권자가 위치를 지정·공고한 도로(예정도로 포함) — 건축법 제2조 제1항 제11호
          </li>
          <li>
            지형적으로 자동차 통행이 불가능한 경우: 허가권자가 지정·공고한 구간은 너비 3m 이상(길이 10m 미만 막다른 도로는 2m 이상) — 시행령 제3조의3 제1호
          </li>
          <li>
            막다른 도로: 길이 10m 미만 2m, 10m 이상 35m 미만 3m, 35m 이상 6m(도시지역 아닌 읍·면 4m) 이상 — 시행령 제3조의3 제2호 표(표 원문은 확인하지 못해 해설·질의회신 자료로 대조, 적용 전 원문 확인 필요)
          </li>
          <li>
            연면적 합계 2,000㎡(공장 3,000㎡) 이상 건축물(축사·작물 재배사 등 조례로 정하는 규모 제외)은 <b>너비 6m 이상 도로에 4m 이상</b> 접해야 함 — 시행령 제28조 제2항
          </li>
          <li>건축선 지정, 도시·군계획시설 도로 예정지, 지방자치단체 조례 등은 반영하지 않음</li>
        </ul>
      </details>

      <p className="mt-2 text-xs text-zinc-500">
        도로접면은 공시지가 조사 기준(사실상 이용 중인 현황도로, 폭·자동차 통행 가능 여부)이라 건축법상 도로 지위·접한 길이와 다를 수 있습니다. 실제 건축 가부는 허가권자(시·군·구)와 건축 전문가에게 확인하세요.
      </p>
    </div>
  );
}

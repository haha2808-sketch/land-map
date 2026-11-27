"use client";

import { useEffect, useState } from "react";
import type { Parcel, ParcelsResponse } from "@/lib/parcels";
import { judgeBuildability, getRoadRule } from "@/lib/building";
import ActLookup, { type ActSummary } from "./ActLookup";
import { BuildBadge, RoadConditions } from "./Buildability";

const won = (n: number) => n.toLocaleString("ko-KR");

export default function Home() {
  const [data, setData] = useState<ParcelsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Parcel | null>(null);
  const [act, setAct] = useState<ActSummary | null>(null);

  useEffect(() => {
    fetch("/api/parcels")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setData)
      .catch((e) => setError(`데이터를 불러오지 못했습니다 (${e.message})`));
  }, []);

  const zones = (selected?.restrictions ?? []).flatMap((r) => (r.ucode ? [{ name: r.name, ucode: r.ucode }] : []));

  const road = selected ? getRoadRule(selected.roadSideCode, selected.roadSideCodeNm) : null;

  const rows: [string, string][] = selected
    ? [
        ["주소", selected.addr],
        ["고유번호(PNU)", selected.pnu],
        ["지목", selected.lndcgrCodeNm],
        ["이용상황", selected.ladUseSittnNm],
        ["지세(지형높이)", selected.tpgrphHgCodeNm],
        ["형상", selected.tpgrphFrmCodeNm],
        ["도로접면", selected.roadSideCodeNm],
        [
          "공법상제한",
          selected.restrictions.map((r) => `${r.name} (${r.cnflcAtNm})`).join("\n") || "해당 없음",
        ],
        ["면적", `${selected.lndpclAr.toLocaleString("ko-KR")} ㎡`],
        [`개별공시지가(${selected.stdrYear})`, `${won(selected.pblntfPclnd)} 원/㎡`],
      ]
    : [];

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 p-4">
      <h1 className="text-xl font-semibold">토지특성 · 개별공시지가 지도</h1>

      {data && (
        <p className="rounded bg-amber-100 px-3 py-2 text-sm text-amber-900">
          {data.notice} (지도 배경과 실제 필지 도형은 연동 전)
        </p>
      )}
      {error && <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-900">{error}</p>}

      <div className="grid gap-4 md:grid-cols-[1fr_20rem]">
        <svg
          viewBox="0 0 100 100"
          className="aspect-square w-full rounded border border-zinc-300 bg-zinc-100"
          role="img"
          aria-label="필지 개략도"
        >
          {data?.parcels.map((p) => (
            <polygon
              key={p.pnu}
              points={p.polygon.map((pt) => pt.join(",")).join(" ")}
              onClick={() => {
                setSelected(p);
                setAct(null);
              }}
              className={`cursor-pointer stroke-zinc-600 transition-colors ${
                selected?.pnu === p.pnu ? "fill-sky-400" : "fill-emerald-200 hover:fill-emerald-300"
              }`}
              strokeWidth={0.5}
            />
          ))}
        </svg>

        <aside className="rounded border border-zinc-300 p-3 text-sm">
          {selected ? (
            <>
              <BuildBadge result={judgeBuildability(road, act)} />
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
                {rows.map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt className="text-zinc-500">{k}</dt>
                    <dd className="whitespace-pre-line break-all font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <RoadConditions road={road} nameFromData={selected.roadSideCodeNm} />
              {zones.length > 0 && (
                <ActLookup key={selected.pnu} areaCd={selected.pnu.slice(0, 5)} zones={zones} onResult={setAct} />
              )}
            </>
          ) : (
            <p className="text-zinc-500">필지를 클릭하면 토지특성과 공시지가가 표시됩니다.</p>
          )}
        </aside>
      </div>

      <p className="text-xs text-zinc-500">
        출처: 국토교통부 브이월드(연동 후 정확한 표기 방법은 약관에 따라 확정 필요). 현재 화면의 값은 모두 가상 샘플입니다.
      </p>
    </main>
  );
}

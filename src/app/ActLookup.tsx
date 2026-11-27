"use client";

import { useState } from "react";
import type { ActRestriction } from "@/lib/landUse";

type Zone = { name: string; ucode: string };

// 선택한 필지의 지역지구(ucode)에서 특정 행위(예: 단독주택 건축)가 가능한지 토지이음 행위제한 서비스로 조회.
// 행위명은 정확해야 하므로 먼저 키워드로 검색해 목록에서 고르게 함.
export type ActSummary = { name: string; result: string; hasConditions: boolean };

export default function ActLookup({
  areaCd,
  zones,
  onResult,
}: {
  areaCd: string;
  zones: Zone[];
  onResult?: (r: ActSummary | null) => void;
}) {
  const [ucode, setUcode] = useState(zones[0]?.ucode ?? "");
  const [kw, setKw] = useState("");
  const [names, setNames] = useState<string[] | null>(null);
  const [picked, setPicked] = useState("");
  const [items, setItems] = useState<ActRestriction[] | null>(null);
  const [noResult, setNoResult] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function getJson(url: string) {
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch(url);
      const j = await r.json();
      if (!j.ok) setMsg(j.message ?? "조회에 실패했습니다.");
      return j.ok ? j : null;
    } catch {
      setMsg("조회에 실패했습니다.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function search() {
    if (!kw.trim()) return;
    setItems(null);
    setPicked("");
    onResult?.(null);
    const j = await getJson(`/api/land-use?q=${encodeURIComponent(kw.trim())}`);
    if (j) setNames(j.names);
  }

  async function pick(name: string, code = ucode) {
    setPicked(name);
    setItems(null);
    onResult?.(null);
    const j = await getJson(
      `/api/land-use?areaCd=${areaCd}&ucode=${encodeURIComponent(code)}&act=${encodeURIComponent(name)}`,
    );
    if (j) {
      setItems(j.items);
      setNoResult(j.noResult);
      // 여러 건이면 "불가"가 있는 것을 우선, 아니면 첫 건을 종합 판정에 사용
      const items: ActRestriction[] = j.items;
      const worst = items.find((i) => i.result.includes("불가")) ?? items[0];
      onResult?.(worst ? { name, result: worst.result, hasConditions: worst.conditions.length > 0 } : null);
    }
  }

  return (
    <div className="mt-4 border-t border-zinc-300 pt-3">
      <h2 className="mb-2 font-semibold">행위제한 조회 (토지이음)</h2>
      {zones.length > 1 && (
        <select
          className="mb-2 w-full rounded border border-zinc-300 bg-transparent p-1"
          value={ucode}
          onChange={(e) => {
            setUcode(e.target.value);
            setItems(null);
            if (picked) pick(picked, e.target.value);
          }}
        >
          {zones.map((z) => (
            <option key={z.ucode} value={z.ucode}>
              {z.name}
            </option>
          ))}
        </select>
      )}
      <form
        className="flex gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
      >
        <input
          className="min-w-0 flex-1 rounded border border-zinc-300 bg-transparent p-1"
          placeholder="행위 검색 (예: 주택, 공장)"
          value={kw}
          onChange={(e) => setKw(e.target.value)}
        />
        <button className="rounded border border-zinc-400 px-2" disabled={busy}>
          검색
        </button>
      </form>

      {names && (
        <ul className="mt-2 flex max-h-32 flex-wrap gap-1 overflow-auto">
          {names.length === 0 && <li className="text-zinc-500">검색 결과가 없습니다.</li>}
          {names.map((n) => (
            <li key={n}>
              <button
                className={`rounded border px-1.5 py-0.5 text-xs ${picked === n ? "border-sky-400 bg-sky-500/20" : "border-zinc-400"}`}
                onClick={() => pick(n)}
                disabled={busy}
              >
                {n}
              </button>
            </li>
          ))}
        </ul>
      )}

      {busy && <p className="mt-2 text-zinc-500">조회 중…</p>}
      {msg && <p className="mt-2 text-red-500">{msg}</p>}
      {noResult && <p className="mt-2 text-zinc-500">이 지역지구에서 &quot;{picked}&quot; 조회 결과가 없습니다.</p>}

      {items?.map((it, i) => (
        <div key={i} className="mt-2 rounded bg-zinc-500/10 p-2">
          <p className="font-medium">
            {it.uname} · {it.landUseName}: {it.act} <span className="text-emerald-500">{it.result}</span>
          </p>
          {it.conditions.map((c) => (
            <p key={c} className="mt-1 text-xs">
              조건: {c}
            </p>
          ))}
          <p className="mt-1 text-xs text-zinc-500">{it.law}</p>
          {it.definition && (
            <details className="mt-1 text-xs text-zinc-500">
              <summary className="cursor-pointer">정의 및 참조사항</summary>
              {it.definition}
            </details>
          )}
        </div>
      ))}
      {items && (
        <p className="mt-2 text-xs text-zinc-500">
          출처: 국토교통부 토지이음 토지이용규제정보서비스(공공데이터포털). 참고용이며 법적 효력은 확인서·조례 원문을 따릅니다.
        </p>
      )}
    </div>
  );
}

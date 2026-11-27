import { connection } from "next/server";
import { lookupActRestriction, searchActNames } from "@/lib/landUse";

// GET /api/land-use?areaCd=11110&ucode=UQA430&act=단독주택  → 지역지구별 행위제한
// GET /api/land-use?q=주택                                  → 행위명 검색
export async function GET(request: Request) {
  await connection();
  const sp = new URL(request.url).searchParams;
  const q = sp.get("q");

  if (q !== null) {
    const kw = q.trim();
    if (kw.length < 1 || kw.length > 30) return Response.json({ ok: false, message: "검색어는 1~30자" }, { status: 400 });
    const r = await searchActNames(kw);
    return Response.json(r, { status: r.ok ? 200 : r.code === "RATE_LIMIT" ? 429 : r.code === "BLOCKED" ? 503 : 502 });
  }

  const areaCd = sp.get("areaCd") ?? "";
  const ucode = sp.get("ucode") ?? "";
  const act = (sp.get("act") ?? "").trim();
  if (!/^\d{5}$/.test(areaCd) || !/^[A-Z0-9]{4,12}$/.test(ucode) || act.length < 1 || act.length > 50) {
    return Response.json({ ok: false, message: "areaCd(숫자 5자리), ucode, act를 확인하세요." }, { status: 400 });
  }
  const r = await lookupActRestriction(areaCd, ucode, act);
  return Response.json(r, { status: r.ok ? 200 : r.code === "RATE_LIMIT" ? 429 : r.code === "BLOCKED" ? 503 : 502 });
}

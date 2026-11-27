import { connection } from "next/server";
import { SAMPLE_PARCELS, type ParcelsResponse } from "@/lib/parcels";

// 서버에서만 실행됨. API 키는 여기서만 읽고 브라우저로 내보내지 않음.
// 키가 없으면 샘플 데이터를 돌려줌.
// TODO(키 발급 후): 주소 → Geocoder 좌표 → 연속지적도(POINT)로 PNU·도형 → 토지특성속성조회.
//   아직 키가 없어 실제 호출 방식은 검증하지 못했으므로 여기서 호출을 구현하지 않음.
export async function GET() {
  await connection(); // 요청마다 실행(환경변수를 빌드 시점에 굳히지 않음)
  const hasKey = Boolean(process.env.VWORLD_API_KEY);
  const body: ParcelsResponse = {
    source: "sample",
    notice: hasKey
      ? "키는 설정돼 있지만 브이월드 연동은 아직 구현 전이라 샘플 데이터를 표시합니다."
      : "API 키가 없어 가상 샘플 데이터를 표시합니다.",
    parcels: SAMPLE_PARCELS,
  };
  return Response.json(body);
}

// 필지 데이터 형식과 샘플 데이터.
// 샘플은 화면 뼈대 확인용 가상 데이터이며 실제 필지가 아님.
// 항목 이름은 브이월드 "토지특성속성조회"(getLandCharacteristics) 응답 항목을 따름.
// 출처: https://www.vworld.kr/dtna/dtna_apiSvcFc_s001.do?apiNum=18

export type Parcel = {
  pnu: string; // 19자리 고유번호
  addr: string; // 주소(가상)
  lndcgrCodeNm: string; // 지목
  ladUseSittnNm: string; // 토지이용상황
  tpgrphHgCodeNm: string; // 지형높이 (사용자의 "지세"에 해당한다고 추정)
  tpgrphFrmCodeNm: string; // 지형형상
  roadSideCodeNm: string; // 도로접면
  lndpclAr: number; // 토지면적(㎡)
  pblntfPclnd: number; // 개별공시지가(원/㎡)
  stdrYear: string; // 기준연도
  // 공법상제한(토지이용계획): 브이월드 "토지이용계획속성조회"(getLandUseAttr) 응답 항목
  // prposAreaDstrcCodeNm(용도지역지구명) + cnflcAtNm(저촉여부: 포함/저촉/접합)
  // 출처: https://www.vworld.kr/dtna/dtna_apiSvcFc_s001.do?apiNum=51
  restrictions: { name: string; cnflcAtNm: string }[];
  // 화면용 간이 도형: 0~100 좌표의 꼭짓점 목록 (실제 연동 시 연속지적도 도형으로 교체)
  polygon: [number, number][];
};

export type ParcelsResponse = {
  source: "sample" | "vworld";
  notice: string;
  parcels: Parcel[];
};

export const SAMPLE_PARCELS: Parcel[] = [
  {
    pnu: "0000000000100010000",
    addr: "(가상) 예시동 1번지",
    lndcgrCodeNm: "대",
    ladUseSittnNm: "단독주택",
    tpgrphHgCodeNm: "평지",
    tpgrphFrmCodeNm: "정방형",
    roadSideCodeNm: "세로(가)",
    lndpclAr: 198.5,
    pblntfPclnd: 1250000,
    stdrYear: "2025",
    restrictions: [{ name: "제1종일반주거지역", cnflcAtNm: "포함" }, { name: "가축사육제한구역(가상)", cnflcAtNm: "저촉" }],
    polygon: [[5, 5], [45, 5], [45, 40], [5, 40]],
  },
  {
    pnu: "0000000000100020000",
    addr: "(가상) 예시동 2번지",
    lndcgrCodeNm: "전",
    ladUseSittnNm: "전",
    tpgrphHgCodeNm: "완경사",
    tpgrphFrmCodeNm: "사다리형",
    roadSideCodeNm: "맹지",
    lndpclAr: 640,
    pblntfPclnd: 85000,
    stdrYear: "2025",
    restrictions: [{ name: "계획관리지역", cnflcAtNm: "포함" }, { name: "개발제한구역(가상)", cnflcAtNm: "저촉" }],
    polygon: [[50, 5], [95, 5], [90, 45], [50, 40]],
  },
  {
    pnu: "0000000000100030000",
    addr: "(가상) 예시동 3번지",
    lndcgrCodeNm: "답",
    ladUseSittnNm: "답",
    tpgrphHgCodeNm: "저지",
    tpgrphFrmCodeNm: "부정형",
    roadSideCodeNm: "소로한면",
    lndpclAr: 1210,
    pblntfPclnd: 62000,
    stdrYear: "2025",
    restrictions: [{ name: "농림지역", cnflcAtNm: "포함" }],
    polygon: [[5, 48], [60, 45], [65, 95], [5, 95]],
  },
  {
    pnu: "0000000000100040000",
    addr: "(가상) 예시동 4번지",
    lndcgrCodeNm: "대",
    ladUseSittnNm: "상업용",
    tpgrphHgCodeNm: "평지",
    tpgrphFrmCodeNm: "가로장방형",
    roadSideCodeNm: "중로한면",
    lndpclAr: 330,
    pblntfPclnd: 3400000,
    stdrYear: "2025",
    restrictions: [{ name: "일반상업지역", cnflcAtNm: "포함" }, { name: "방화지구(가상)", cnflcAtNm: "포함" }],
    polygon: [[68, 50], [95, 52], [95, 95], [68, 95]],
  },
];

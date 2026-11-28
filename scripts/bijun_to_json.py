"""한국부동산원 토지가격비준표(xlsx) -> data/bijun.json 변환.

사용: python scripts/bijun_to_json.py <비준표.xlsx> [출력경로]
- 구형 .xls는 Excel에서 .xlsx로 저장한 뒤 넣을 것.
- 시트 = 용도지역, 시트 안에서 빈 줄로 구분된 블록 = 항목(지목, 도로접면 등).
- 블록의 첫 행 = 열 이름(대상필지), 첫 열 = 행 이름(비교표준지). 근거: 개별공시지가 조사·산정지침 p160(책 156쪽).
- 값은 문자열 "1.00" -> 숫자, "-" 또는 빈 칸 -> null(미적용, 사용자 결정 2026-11-28).
"""
import json
import sys

import openpyxl


def to_num(v):
    if v is None:
        return None
    s = str(v).strip()
    if s in ("", "-"):
        return None
    return float(s.replace(",", ""))


def blocks(ws):
    rows = [list(r) for r in ws.iter_rows(values_only=True)]
    i = 0
    while i < len(rows):
        if rows[i][0] is not None and (i == 0 or all(c is None for c in rows[i - 1])):
            j = i
            while j + 1 < len(rows) and any(c is not None for c in rows[j + 1]):
                j += 1
            yield rows[i : j + 1]
            i = j + 1
        else:
            i += 1


def main():
    src = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else "data/bijun.json"
    wb = openpyxl.load_workbook(src)
    data = {}
    for ws in wb:
        sections = {}
        for blk in blocks(ws):
            name = str(blk[0][0]).strip()
            cols = [str(c).strip() for c in blk[0][1:] if c is not None]
            row_labels = [str(r[0]).strip() for r in blk[1:]]
            values = [[to_num(c) for c in r[1 : 1 + len(cols)]] for r in blk[1:]]
            sections[name] = {"rows": row_labels, "cols": cols, "values": values}
        data[ws.title] = sections
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)
    print(f"{out}: 시트 {len(data)}개, 항목 {sum(len(s) for s in data.values())}개")


main()

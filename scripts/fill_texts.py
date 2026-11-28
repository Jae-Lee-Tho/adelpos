"""번역본 본문을 붙여넣기 양식으로 채운다 (개역개정 전체, ESV의 사도신경 등).

1) 양식 만들기:   python3 scripts/fill_texts.py template krv ast-2026.json > krv.txt
2) krv.txt를 열어 각 '>>> ' 줄 아래에 본문을 붙여넣는다 (AST 공식 개역개정 자료 그대로)
3) 반영하기:      python3 scripts/fill_texts.py apply krv ast-2026.json krv.txt

번역본 id: krv(개역개정), esv(ESV), woorimal(우리말성경)
이미 채워진 카드는 template에서 기존 본문이 미리 들어가 있어 수정만 하면 된다.
"""
import json, re, sys

mode, tr, path = sys.argv[1], sys.argv[2], sys.argv[3]
data = json.load(open(path, encoding="utf-8"))
if mode == "template":
    print(f"# 번역본: {tr} — 각 '>>> ' 줄 아래 본문을 붙여넣으세요. 줄바꿈은 공백으로 합쳐집니다.")
    print("# 띄어쓰기와 문장부호까지 검사 기준이니 공식 자료에서 그대로 복사하세요.\n")
    week = None
    for c in data["cards"]:
        if c["week"] != week:
            week = c["week"]; print(f"\n######## {week}주차 ########\n")
        print(f">>> {c['id']} | {c['ref']}")
        print((c["texts"].get(tr) or "") + "\n")
elif mode == "apply":
    blocks = re.split(r"^>>> ", open(sys.argv[4], encoding="utf-8").read(), flags=re.M)[1:]
    byid = {c["id"]: c for c in data["cards"]}
    filled = 0
    for b in blocks:
        head, _, body = b.partition("\n")
        cid = head.split("|")[0].strip()
        body = "\n".join(l for l in body.splitlines() if not l.startswith("#"))
        text = " ".join(body.split())
        if cid not in byid: sys.exit(f"알 수 없는 카드 id: {cid}")
        byid[cid]["texts"][tr] = text or None
        filled += bool(text)
    json.dump(data, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    empty = [c["id"] for c in data["cards"] if not c["texts"].get(tr)]
    print(f"{tr}: {filled}장 반영, 비어 있는 카드 {len(empty)}장" + (f" → {', '.join(empty[:10])}…" if empty else ""))

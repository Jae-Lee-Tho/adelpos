"""ESV 본문을 Crossway 공식 ESV API로 받아 ast-2026.json의 texts.esv를 채운다.

사용법:
  1) https://api.esv.org 에서 계정을 만들고 앱을 등록해 API 키를 받는다 (비상업용 무료)
  2) ESV_API_KEY=xxxx python3 scripts/fetch_esv.py ast-2026.json

ESV API 이용 조건(요약): 비상업용, 저장 500절 이하이면서 한 권의 절반 미만, 화면마다 "ESV" 표시와 esv.org 링크, 저작권 페이지 필수.
이 프로그램은 약 113절이라 조건 안에 들어간다.
사도신경은 성경 본문이 아니므로 API에서 받지 않는다 → fill_texts.py로 채운다.
"""
import json, os, sys, time, urllib.parse, urllib.request

KEY = os.environ.get("ESV_API_KEY") or sys.exit("ESV_API_KEY 환경변수를 설정하세요")
path = sys.argv[1]
data = json.load(open(path, encoding="utf-8"))
params = {
    "include-passage-references": "false", "include-verse-numbers": "false",
    "include-first-verse-numbers": "false", "include-footnotes": "false",
    "include-footnote-body": "false", "include-headings": "false",
    "include-short-copyright": "false", "include-selahs": "false", "indent-poetry": "false",
    "indent-paragraphs": "0", "indent-declares": "0", "indent-psalm-doxology": "0",
}
todo = [c for c in data["cards"] if c["esvQuery"] and not c["texts"].get("esv")]
for i, c in enumerate(todo, 1):
    q = urllib.parse.urlencode({"q": c["esvQuery"], **params})
    req = urllib.request.Request(f"https://api.esv.org/v3/passage/text/?{q}", headers={"Authorization": f"Token {KEY}"})
    with urllib.request.urlopen(req) as r:
        passages = json.load(r)["passages"]
    c["texts"]["esv"] = " ".join(" ".join(passages).split())
    print(f"[{i}/{len(todo)}] {c['esvQuery']}: {c['texts']['esv'][:50]}…")
    json.dump(data, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)  # 중간에 끊겨도 이어받기 가능
    time.sleep(1.1)  # 분당 60회 제한
print("완료. 사도신경(영문)은 fill_texts.py로 채우세요.")

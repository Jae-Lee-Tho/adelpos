import json, re, sys
src = open(sys.argv[1], encoding="utf-8").read()
src = src.replace("\\[", "[").replace("\\]", "]").replace("\\.", ".").replace("\\-", "-").replace("\\+", "+").replace("\\$", "$")

def section(title, nxt_pat=r"\n#{1,3} "):
    m = re.search(r"\n#{1,3} " + re.escape(title) + r"\s*\n", src)
    start = m.end()
    n = re.search(nxt_pat, src[start:])
    return src[start:start + n.start()] if n else src[start:]

def clean(s):
    s = re.sub(r"\*\*", "", s)
    return re.sub(r"\s+", " ", s).strip()

cards = []
def add(cid, ref, text, week, group):
    cards.append({"id": cid, "ref": ref, "text": clean(text), "week": week, "group": group})

def numbered_verses(body, book, ch, prefix, weekmap, group):
    for line in body.split("\n"):
        m = re.match(r"\s*(\d+)\s+(.+)", line)
        if m:
            v = int(m.group(1))
            add(f"{prefix}-{v}", f"{book} {ch}:{v}", m.group(2), weekmap(v), group)

numbered_verses(section("이사야 53장"), "이사야", 53, "isa53", lambda v: 1 if v <= 7 else 2, "이사야 53장")
numbered_verses(section("시편 23편"), "시편", 23, "ps23", lambda v: 3, "시편 23편")
numbered_verses(section("로마서 8장"), "로마서", 8, "rom8",
                lambda v: 11 if v <= 10 else 12 if v <= 20 else 13 if v <= 29 else 14, "로마서 8장")

# 사도신경: 문단(신앙고백 단위)별 카드
ac = [p for p in section("사도신경").split("\n\n") if p.strip()]
if ac[-1].strip() == "아멘.": ac[-2] += " 아멘."; ac.pop()
for i, p in enumerate(ac, 1):
    add(f"creed-{i}", f"사도신경 ({i}/{len(ac)})", p, 4, "사도신경")

# 십계명: 서문 + 계명별
tc = section("십계명")
paras = [p.strip() for p in tc.split("\n\n") if p.strip() and not p.strip().startswith("[")]
TEN = {1:"3",2:"4-6",3:"7",4:"8-11",5:"12",6:"13",7:"14",8:"15",9:"16",10:"17"}
add("ten-0", "출애굽기 20:2 (서문)", paras[0], 5, "십계명")
for p in paras[1:]:
    m = re.match(r"(\d+)\.\s*(.+)", p, re.S)
    n = int(m.group(1)); add(f"ten-{n}", f"출애굽기 20:{TEN[n]} (제{n}계명)", m.group(2), 5, "십계명")

# 주기도문 (마 6:5-13): 모든 번역본에 공통인 절 단위 카드
lp = section("주기도문")
lp_paras = [p.strip() for p in lp.split("\n\n") if p.strip() and not p.strip().startswith("[")]
prayer = [l.strip().strip("'") for l in lp_paras[4].split("\n") if l.strip()]
mt6 = [("mt6-5", "마태복음 6:5", lp_paras[0]), ("mt6-6", "마태복음 6:6", lp_paras[1]),
       ("mt6-7", "마태복음 6:7-8", lp_paras[2]), ("mt6-9", "마태복음 6:9", lp_paras[3] + " " + prayer[0]),
       ("mt6-10", "마태복음 6:10", prayer[1]), ("mt6-11", "마태복음 6:11", prayer[2]),
       ("mt6-12", "마태복음 6:12", prayer[3]), ("mt6-13", "마태복음 6:13", prayer[4] + " " + prayer[5])]
for cid, ref, t in mt6:
    add(cid, ref, t, 6, "주기도문")

# 주제별 암송구절
themes = [("중심 되신 그리스도", 7), ("구원의 확신", 7), ("하나님의 속성", 7),
          ("성경", 8), ("기도", 8), ("교제", 8), ("전도", 9), ("성령 충만한 삶", 9),
          ("시험을 이기는 삶", 10), ("순종하는 삶", 10), ("사역하는 삶", 10)]
k = 0
for t, w in themes:
    body = section(t, r"\n## ")
    items = re.split(r"\n\s*\d+\.\s+", "\n" + body)
    for it in items:
        if not it.strip(): continue
        m = re.search(r"\[([^\]]+)\]", it)
        k += 1
        add(f"topic-{k}", m.group(1).strip(), it[:m.start()], w, f"주제별 · {t}")

weeks = [
 (1,"2026-12-04","2026-12-11",["2026-12-11","2026-12-12"],"이사야 53장","53:1-7",7),
 (2,"2026-12-12","2026-12-18",["2026-12-18","2026-12-19"],"이사야 53장","53:8-12",5),
 (3,"2026-12-19","2026-12-25",["2026-12-26"],"시편 23편","23:1-6 (전체)",6),
 (4,"2026-12-26","2027-01-01",["2027-01-02"],"사도신경","전체",None),
 (5,"2027-01-02","2027-01-08",["2027-01-08","2027-01-09"],"십계명","출 20:2-17 (전체)",16),
 (6,"2027-01-09","2027-01-15",["2027-01-15","2027-01-16"],"주기도문","마 6:5-13 (전체)",9),
 (7,"2027-01-16","2027-01-22",["2027-01-22","2027-01-23"],"주제별 암송구절","중심 되신 그리스도, 구원의 확신, 하나님의 속성",7),
 (8,"2027-01-23","2027-01-29",["2027-01-29","2027-01-30"],"주제별 암송구절","성경, 기도, 교제",10),
 (9,"2027-01-30","2027-02-05",["2027-02-05","2027-02-06"],"주제별 암송구절","전도, 성령 충만한 삶",6),
 (10,"2027-02-06","2027-02-12",["2027-02-12","2027-02-13"],"주제별 암송구절","시험을 이기는 삶, 순종하는 삶, 사역하는 삶",8),
 (11,"2027-02-13","2027-02-19",["2027-02-19","2027-02-20"],"로마서 8장","8:1-10",10),
 (12,"2027-02-20","2027-02-26",["2027-02-26","2027-02-27"],"로마서 8장","8:11-20",10),
 (13,"2027-02-27","2027-03-05",["2027-03-05","2027-03-06"],"로마서 8장","8:21-29",9),
 (14,"2027-03-06","2027-03-12",["2027-03-12","2027-03-13"],"로마서 8장","8:30-39",10),
]
BOOKS = {"이사야":"Isaiah","시편":"Psalm","로마서":"Romans","출애굽기":"Exodus","마태복음":"Matthew",
 "갈라디아서":"Galatians","요한복음":"John","요한일서":"1 John","역대상":"1 Chronicles","디모데후서":"2 Timothy",
 "베드로전서":"1 Peter","빌립보서":"Philippians","고린도전서":"1 Corinthians","에베소서":"Ephesians","야고보서":"James",
 "누가복음":"Luke"}
for c in cards:
    m = re.match(r"(\S+) (\d+:[\d\-]+)", c["ref"])
    c["esvQuery"] = f'{BOOKS[m.group(1)]} {m.group(2)}' if m else None   # 사도신경은 성경이 아님 → None
    c["texts"] = {"woorimal": c.pop("text"), "krv": None, "esv": None}
data = {
 "program": {
  "id": "ast-2026", "title": "Adelpos Scripture Training (AST)",
  "start": "2026-12-04", "end": "2027-03-12", "translations": [{"id":"woorimal","label":"우리말성경","copyright":"우리말성경 © 두란노서원"},{"id":"krv","label":"개역개정","copyright":"성경전서 개역개정판 © 대한성서공회"},{"id":"esv","label":"ESV","copyright":"Scripture quotations are from the ESV® Bible (The Holy Bible, English Standard Version®), © 2001 by Crossway, a publishing ministry of Good News Publishers. Used by permission. All rights reserved."}],
  "orientation": "2026-11-28 08:00 아델홀",
  "checkRule": "매주 금 5:30pm 아델홀 또는 토 8pm Zoom 검사, 최대 3번, 한 글자도 틀리지 않아야 통과 (못 하면 20번 필사)",
  "finalExam": {"date": "2027-03-13", "format": "빈칸 채우기 100문제", "pass": 0.9, "retakePass": 0.95},
  "themeVerse": {"ref": "시편 1:1-2", "text": "복이 있는 사람은… 오직 여호와의 율법을 즐거워하고 그 율법을 밤낮으로 깊이 생각하는 자로다."}
 },
 "weeks": [{"week": w, "start": s, "end": e, "checkDates": c, "title": t, "range": r, "verseCount": n,
            "cardIds": [x["id"] for x in cards if x["week"] == w]} for (w,s,e,c,t,r,n) in weeks],
 "cards": cards,
}
json.dump(data, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(len(cards), "cards")
print(sum(1 for c in cards if c["esvQuery"]), "ESV queries")

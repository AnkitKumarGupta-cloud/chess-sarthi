"""Browser checks for the beginner patch, progress recovery, and teacher assignments."""
import json
import os
import re
from uuid import uuid4

from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("BASE", "http://localhost:4173")


def auth(session):
    return {"Authorization": "Bearer " + session["token"]}


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    api = playwright.request.new_context(base_url=BASE)

    def login(username, password):
        response = api.post("/api/login", data={"username": username, "password": password})
        assert response.ok, response.status
        return response.json()

    teacher = login("teacher", "demo-teacher")
    batch = "Browser " + uuid4().hex[:8]
    response = api.post("/api/users", headers=auth(teacher), data={"name": "Browser Regression", "batch": batch, "withParent": True})
    student_password, parent_password = response.json()["accounts"]
    student = login(student_password["username"], student_password["password"])
    parent = login(parent_password["username"], parent_password["password"])

    response = api.post("/api/progress", headers=auth(student), data={
        "revision": None,
        "state": {"p0": {"learn": 1}, "sc": {"on": 1, "used": 1}, "mk": {"c": {"hung": [1, 0, 0]}, "r": []},
                  "lv": {"unlocked": 1, "done": {}, "part": {"1": ["ok", "ok"] + [None] * 8}}},
        "summary": {"bs": {"rpz": 42, "lv": 108}},
    })
    assert response.ok, response.status
    assignment = api.post("/api/assignments", headers=auth(teacher), data={
        "title": "First game homework", "batch": batch, "kind": "basics", "due": "2099-12-31",
    })
    assert assignment.ok, assignment.status

    ctx = browser.new_context(base_url=BASE, viewport={"width": 390, "height": 844}, service_workers="block")
    payload = json.dumps({"liveToken": student["token"], "liveUser": student["user"]})
    ctx.add_init_script(f"if(!localStorage.getItem('targetchess.v2'))localStorage.setItem('targetchess.v2',{json.dumps(payload)})")
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("/")
    expect(page.get_by_text("First game homework")).to_be_visible()
    page.wait_for_function("p0().learn && scOn()")
    assert page.evaluate("S.mk.c.hung[0]") == 1
    assert page.evaluate("""() => {
      const a=crypto.randomUUID(),b=crypto.randomUUID();
      const x={devices:{[a]:{hung:[2,0,0]}}},y={devices:{[a]:{hung:[1,0,0]},[b]:{hung:[0,3,0]}}};
      return mergeProgress({mk:x},{mk:y}).mk.c.hung;
    }""") == [2, 3, 0]
    assert page.evaluate("async () => { await lvLoad(); return lvPart(1).filter(x=>x==='ok').length; }") == 2

    page.goto("/#basics?step=p")
    page.get_by_role("button", name=re.compile(r"^How it moves")).click()
    for start, end in zip(["e2", "e4", "e5", "e6", "e7"], ["e4", "e5", "e6", "e7", "e8"]):
        page.locator(f'.pb-board [data-s="{start}"]').click()
        page.locator(f'.pb-board [data-s="{end}"]').click()
    chooser = page.get_by_role("group", name="Choose a piece")
    expect(chooser).to_be_visible()
    chooser.get_by_role("button", name="Knight").click()
    expect(page.locator('.pb-board [data-s="e8"]')).to_have_accessible_name("e8 white knight")
    page.locator('.pb-board [data-s="e8"]').focus()
    page.keyboard.press("ArrowLeft")
    expect(page.locator('.pb-board [data-s="d8"]')).to_be_focused()
    assert page.evaluate("document.documentElement.scrollWidth") == 390

    assert page.evaluate("""() => PB_P.every(({t}) =>
      PB_CAPTURE[t].length===5 && PB_CAPTURE[t].every((_,i) => {
        const {start,board,solution}=pbCaptureBoard(t,i);
        const planning=i>=3;
        if(solution.length!==(planning?3:i===0?1:2))return false;
        const used=new Set([start]);
        const routes=(position,from,left) => {
          if(!left)return [[]];
          if(t==="k"&&Object.entries(position).some(([sq,piece])=>piece[0]==="b" &&
            pbAtt(piece[1].toLowerCase(),"b",sq,position).includes(from)))return [];
          const off={...position};
          delete off[from];
          return pbMoves(t,"w",from,position).cp.flatMap(to => {
            used.add(to);
            const guards=Object.entries(off).filter(([sq,piece])=>sq!==to&&piece[0]==="b" &&
              pbAtt(piece[1].toLowerCase(),"b",sq,off).includes(to));
            guards.forEach(([sq])=>used.add(sq));
            if(guards.length)return [];
            return routes({...off,[to]:position[from]},to,left-1).map(tail=>[to,...tail]);
          });
        };
        const wins=routes(board,start,solution.length);
        const choices=pbCaptureChoices(t,board,start);
        const hasDeadEnd=Object.entries(choices).some(([to,guards])=>!guards.length&&!wins.some(route=>route[0]===to));
        return wins.some(route=>route.join()===solution.join())&&wins.every(route=>route[0]===solution[0])&&
          Object.keys(board).every(sq=>used.has(sq))&&
          (planning?hasDeadEnd:i===0?Object.keys(choices).length===1:Object.keys(choices).length>=2);
      }))""")
    board = page.locator("#pbBoard")
    marks = board.locator(".pb-guide-arrow, .sq.hi, .sq.bad, .sq.dot, .sq.capd, .sq.dz, .sq.ok")
    for piece in "kqrbnp":
        page.goto(f"/#basics?step={piece}")
        page.locator('.pbh-lv[data-i="0"]').click()
        expect(board.locator(".pb-star")).to_have_count(1)
        board.locator(".pb-draggable").click()
        expect(marks).to_have_count(0)
        page.get_by_role("button", name=re.compile(r"^Back to the .* lesson$")).click()
        page.locator('[data-p="game"][data-g="c"]').click()
        board.locator(".pb-draggable").click()
        expect(marks).to_have_count(0)

    page.goto("/#basics?step=k")
    page.locator('[data-p="game"][data-g="c"]').click()
    expect(page.get_by_role("heading", name="Safe Captures")).to_be_visible()
    expect(page.get_by_role("link", name="Learn", exact=True)).to_have_attribute("aria-current", "page")
    expect(marks).to_have_count(0)
    page.get_by_role("button", name="Show me a hint").click()
    expect(board.locator(".pb-guide-arrow")).to_be_visible()
    board.locator('[data-s="c4"]').click()
    board.locator('[data-s="d4"]').click()
    expect(page.get_by_text("Level 2 of 5", exact=True)).to_be_visible()
    expect(board.locator(".pb-guide-arrow")).to_have_count(0)
    page.get_by_role("button", name="Show me a hint").click()
    expect(page.get_by_role("status").filter(has_text="guards e4")).to_be_visible()
    board.locator('[data-s="f3"]').click()
    board.locator('[data-s="f4"]').click()
    expect(board.locator('[data-s="f4"]')).to_have_accessible_name("f4 white king")
    expect(page.get_by_role("button", name="Restart challenge")).to_be_enabled()
    expect(board.locator('[data-s="f5"]')).to_have_accessible_name("f5 black pawn")
    page.get_by_role("button", name="Restart challenge").click()
    expect(board.locator('[data-s="f3"]')).to_have_accessible_name("f3 white king")
    expect(board.locator('[data-s="f4"]')).to_have_accessible_name("f4 black pawn")
    assert page.evaluate("document.documentElement.scrollWidth") == 390
    for route in [("f3", "f4", "f5"), ("d4", "e4", "f4")]:
        for start, end in zip(route, route[1:]):
            board.locator(f'[data-s="{start}"]').click()
            board.locator(f'[data-s="{end}"]').click()
            expect(page.get_by_role("button", name="Restart challenge")).to_be_enabled()
    expect(page.get_by_text("Level 4 of 5", exact=True)).to_be_visible()
    board.locator('[data-s="d4"]').click()
    board.locator('[data-s="c4"]').click()
    expect(page.get_by_role("status").filter(has_text="That capture is safe")).to_be_visible()
    expect(board.locator('[data-s="d4"]')).to_have_accessible_name("d4 white king")
    expect(marks).to_have_count(0)
    for start, end in [("d4", "e4"), ("e4", "f4"), ("f4", "g4")]:
        if not page.evaluate("BP.sel"):
            board.locator(f'[data-s="{start}"]').click()
        board.locator(f'[data-s="{end}"]').click()
        expect(page.get_by_role("button", name="Restart challenge")).to_be_enabled()
    expect(page.get_by_text("Level 5 of 5", exact=True)).to_be_visible()

    page.set_viewport_size({"width": 1280, "height": 850})
    wide_board = board.bounding_box()
    panel = page.locator(".pb-challenge-panel").bounding_box()
    assert wide_board["width"] > 350 and wide_board["x"] < panel["x"], (wide_board, panel)
    page.get_by_role("button", name="Back to the king lesson").click()
    expect(page.locator('[data-p="game"]')).to_have_count(1)
    page.locator('.pbh-lv[data-i="0"]').click()
    expect(page.get_by_role("heading", name="Star Collector")).to_be_visible()
    expect(board.locator(".pb-star")).to_have_count(1)
    board.locator('[data-s="b2"]').click()
    expect(marks).to_have_count(0)
    page.get_by_role("button", name="Show me a hint").click()
    expect(page.get_by_role("status").filter(has_text="Follow the arrow from b2 to c3")).to_be_visible()
    board.locator('[data-s="b2"]').click()
    board.locator('[data-s="e5"]').click()
    expect(board.locator('[data-s="b2"]')).to_have_accessible_name("b2 white king")
    expect(marks).to_have_count(0)
    start = board.locator('[data-s="b2"]').bounding_box()
    end = board.locator('[data-s="c2"]').bounding_box()
    page.mouse.move(start["x"] + start["width"]/2, start["y"] + start["height"]/2)
    page.mouse.down()
    page.mouse.move(end["x"] + end["width"]/2, end["y"] + end["height"]/2, steps=5)
    expect(board.locator(".pb-dragging")).to_have_count(1)
    expect(marks).to_have_count(0)
    page.mouse.up()
    expect(board.locator('[data-s="c2"]')).to_have_accessible_name("c2 white king")
    expect(page.get_by_label("0 of 1 targets collected")).to_be_visible()
    page.get_by_role("button", name="Restart challenge").click()
    for start, end in [("b2", "c3"), ("c3", "d4")]:
        board.locator(f'[data-s="{start}"]').click()
        board.locator(f'[data-s="{end}"]').click()
    page.get_by_role("button", name="Next level").click()
    expect(board.locator(".pb-guide-arrow")).to_have_count(0)
    page.get_by_role("button", name="Show me a hint").click()
    expect(board.locator(".pb-guide-arrow")).to_be_visible()
    page.goto("/#basics?step=q")
    page.locator('[data-p="game"][data-g="c"]').click()
    board.locator('[data-s="b3"]').click()
    board.locator('[data-s="e6"]').click()
    expect(page.get_by_text("Level 2 of 5", exact=True)).to_be_visible()
    board.locator('[data-s="e5"]').click()
    board.locator('[data-s="e7"]').click()
    expect(board.locator('[data-s="e7"]')).to_have_accessible_name("e7 black rook")
    expect(board.locator('[data-s="e5"]')).to_have_accessible_name("e5 white queen")
    expect(marks).to_have_count(0)
    page.goto("/#basics?step=mate")
    board.locator('[data-s="a1"]').click()
    expect(marks).to_have_count(0)
    board.locator('[data-s="b2"]').click()
    expect(page.get_by_text("That move isn’t legal. Try another square.", exact=True)).to_be_visible()
    expect(marks).to_have_count(0)
    page.get_by_role("button", name="Hint", exact=True).click()
    expect(board.locator(".sq.hi")).to_have_count(1)
    board.locator('[data-s="a8"]').click()
    expect(page.get_by_text("Yes! Back-rank checkmate!", exact=True)).to_be_visible()
    assert page.evaluate("""() => PB_S.length===42 && Object.entries(PB_LV).every(([t, levels]) =>
      levels.length===6 && levels[0].tg.length===1 && levels[1].tg.length===2 &&
      levels.slice(0,3).every((l,i)=>i===0||l.par>levels[i-1].par) &&
      levels.every(l=>pbLSolve(t,l.start,l.blk,l.tg,30,l.gd)?.par===l.par)) &&
      PB_S.every(p=>{const g=new Chess(p.fen);return g.moves({verbose:true}).some(v=>{
        const m=g.move(v);const won=p.goal(m,g);g.undo();return won;
      })})""")

    page.evaluate("() => { BAS.mode='pb'; BP.k='q'; pbLvStart(0); }")
    expect(board.locator(".pb-draggable")).to_have_count(1)
    path = page.evaluate("pbLSolve(BP.k,BP.lv.start,BP.lv.blk,BP.lv.tg,30,BP.lv.gd).path")
    for start, end in path:
        page.locator(f'.pb-board [data-s="{start}"]').click()
        page.locator(f'.pb-board [data-s="{end}"]').click()
    page.evaluate("location.hash='home'")
    assert page.evaluate("pbGet('q').lv[0]") == 3
    page.wait_for_function("progLoaded && !progBusy && !progT")
    assert api.get("/api/progress", headers=auth(student)).json()["progress"]["state"]["p0"]["pieces"]["q"]["lv"][0] == 3

    page.route("**/levels.json*", lambda route: route.fulfill(status=503, body="fixture outage"))
    page.goto("/?test=retry#tests")
    expect(page.get_by_role("button", name="Try again")).to_be_visible()
    page.wait_for_function("progLoaded")
    page.unroute("**/levels.json*")
    page.get_by_role("button", name="Try again").click()
    expect(page.get_by_role("heading", name="Question 1 of 10")).to_be_visible()

    coach_requests = []
    def mock_coach(route):
        coach_requests.append(route.request.post_data_json)
        route.fulfill(json={"text": "Check what your opponent can do next."})

    page.route("**/api/coach", mock_coach)
    page.evaluate("""() => {
      TT={tier:0, level:1, qs:[{kind:'pz',fen:new Chess().fen(),color:'w',rating:500,o:['e4','a3','h3','f3'],a:0}]};
      tq=0;tAns=[];tGood=[];tDone=false;tChecking=false;AI_OFF=false;
      const stockfish=sfAsk;
      window.originalTestEngine=stockfish;
      sfAsk=async fen => {
        const game=new Chess(fen);
        return game.turn()==='w'?{white:450,best:'e2e4',mate:null}:
          {white:game.get('e4')?450:-300,best:'e7e5',mate:null};
      };
      render();
    }""")
    expect(page.get_by_role("textbox", name="Ask Sathi a question")).to_have_count(0)
    assert coach_requests == []
    page.locator('[data-opt="1"]').click()
    expect(page.get_by_text("Check what your opponent can do next.")).to_be_visible()
    assert len(coach_requests) == 1
    assert coach_requests[0]["where"] == "test" and coach_requests[0]["winning"] == ["e4"]
    page.get_by_role("button", name="See result").click()
    expect(page.get_by_text("Sathi noticed")).to_be_visible()
    page.evaluate("() => { sfAsk=window.originalTestEngine; }")
    page.wait_for_function("progLoaded && !progBusy && !progT")
    parent_report = api.get("/api/attempts", headers=auth(parent)).json()["summary"]["mk"]
    assert parent_report["c"]["bigMistake"] == [0, 0, 1] and len(parent_report["r"][0]) == 3

    page.goto("/#drill?t=first-game")
    expect(page.get_by_role("heading", name="Your first full game")).to_be_visible()
    expect(page.get_by_role("textbox", name="Ask Sathi a question")).to_be_visible()
    page.evaluate("""() => { PRS.g=new Chess('7k/8/5KQ1/8/8/8/8/8 w - - 0 1'); render(); }""")
    page.locator('#prBoard [data-s="g6"]').click()
    page.locator('#prBoard [data-s="g7"]').click()
    expect(page.get_by_text("Checkmate! You won your first game!")).to_be_visible()
    page.wait_for_function("progLoaded && !progBusy && !progT")
    assert api.get("/api/assignments", headers=auth(student)).json()["assignments"][0]["status"] == "done"

    page.goto("/#opening?id=scholars")
    expect(page.locator("#opGuess")).to_be_hidden()
    page.get_by_role("button", name="Practise recall").click()
    expect(page.locator("#opTx")).to_be_hidden()
    page.locator("#opGuess input").fill(page.evaluate("OPL.moves[0]"))
    page.locator("#opGuess").get_by_role("button", name="Check", exact=True).click()
    expect(page.locator("#opFeedback")).to_have_text("Correct.")
    expect(page.locator("#opPos")).to_contain_text("Move 1 of")
    page.evaluate("pmState().miss.push([1, 0, 'h', dayKey()])")
    page.goto("/#review")
    expect(page.get_by_role("heading", name="Daily review")).to_be_visible()
    expect(page.get_by_text("1 puzzle ready from past mistakes or hints.")).to_be_visible()
    expect(page.get_by_role("link", name="Recall the line")).to_have_attribute("href", "#opening?id=scholars&recall=1")
    assert page.evaluate("nextPuzzleReview({run:1}, '2026-12-03', true).due") == "2026-12-07"

    offline = browser.new_context(base_url=BASE)
    offline.add_init_script(f"if(!localStorage.getItem('targetchess.v2'))localStorage.setItem('targetchess.v2',{json.dumps(payload)})")
    offline_page = offline.new_page()
    offline_page.goto("/")
    offline_page.get_by_role("button", name="Save for offline").click()
    expect(offline_page.locator("#dlPracticeStatus")).to_have_text("Practice is ready for offline use.", timeout=30_000)
    offline.set_offline(True)
    offline_page.goto("/#practice")
    offline_page.reload()
    expect(offline_page.get_by_role("heading", name="Practice makes perfect")).to_be_visible()
    offline.close()

    staff = browser.new_context(base_url=BASE, service_workers="block")
    staff_payload = json.dumps({"liveToken": teacher["token"], "liveUser": teacher["user"]})
    staff.add_init_script(f"if(!localStorage.getItem('targetchess.v2'))localStorage.setItem('targetchess.v2',{json.dumps(staff_payload)})")
    staff.add_init_script("localStorage.setItem('cs.av', JSON.stringify({cam:false,mic:false}))")
    staff_page = staff.new_page()
    room_errors = []
    staff_page.on("pageerror", lambda e: room_errors.append(str(e)))
    staff_page.route_web_socket("wss://**", lambda websocket: None)
    staff_page.goto("/#live")
    form = staff_page.locator("#lvNew")
    title = "Weekly " + batch
    form.locator("#lvTitle").fill(title)
    form.locator("#lvBatch").fill(batch)
    form.locator("#lvRepeat").select_option("3")
    form.get_by_role("button", name="Add class").click()
    heading = staff_page.get_by_role("heading", name=title, exact=True)
    expect(heading).to_have_count(3)
    cards = staff_page.locator(".classcard").filter(has=heading)
    expect(cards.get_by_text("Week 3 of 3", exact=True)).to_be_visible()
    room_link = cards.first.get_by_role("link", name="Start class")
    assets = []
    staff_page.on("request", lambda request: assets.append(request.url))
    landing_url = room_link.get_attribute("href")
    staff_page.goto(landing_url)
    expect(staff_page.get_by_role("heading", name="Ready to join?")).to_be_visible()
    assert not any("/assets/classroom-" in url for url in assets), assets
    with staff_page.expect_request(lambda request: "/assets/classroom-" in request.url and request.url.endswith(".js")):
        staff_page.get_by_role("button", name="Join now").click()
    room_or_retry = staff_page.locator("[data-lk-theme=default]").or_(staff_page.get_by_role("button", name="Try again"))
    expect(room_or_retry.first).to_be_visible()
    expect(staff_page.get_by_role("heading", name="You left the class")).to_have_count(0)
    assert not room_errors, room_errors
    staff.close()

    assert not errors, errors
    print("Learning browser checks passed.")

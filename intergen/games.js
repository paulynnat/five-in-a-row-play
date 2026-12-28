(function () {
  var RULES = globalThis.GAMESDAY_RULES;
  var app = document.getElementById("app");
  var screen = "menu";
  var game = null;

  var MEMORY = [
    { id: "kopi", name: "Kopi" },
    { id: "tingkat", name: "Tingkat" },
    { id: "bangkit", name: "Kuih bangkit" },
    { id: "ondeh", name: "Ondeh-ondeh" },
    { id: "trishaw", name: "Trishaw" },
    { id: "pineapple", name: "Pineapple tarts" }
  ];
  var SPOTS = [
    { x: 91, y: 8, rx: 6, ry: 7, name: "Moon" },
    { x: 84, y: 11, rx: 7, ry: 6, name: "Cloud" },
    { x: 10, y: 28, rx: 6, ry: 8, name: "Lantern" },
    { x: 56, y: 49, rx: 18, ry: 7, name: "Bunting flags" },
    { x: 65, y: 68, rx: 7, ry: 6, name: "Gold cloth" },
    { x: 7, y: 88, rx: 8, ry: 9, name: "Blue pot" }
  ];
  var WARMUP = [
    { id: "StPgOXnUhUg", title: "Seated warm-up, teach and demo", short: "Warm-up demo", channel: "SKILLS AND WELLNESS", seconds: 607 },
    { id: "9DwKlVmHSZQ", title: "Auld Lang Syne", short: "Auld Lang Syne", channel: "Yoga Vista", seconds: 234 },
    { id: "UIrhrdQL1wM", title: "Dancing Queen", short: "Dancing Queen", channel: "We Keep Moving", seconds: 240 },
    { id: "GRmBXODw2xU", title: "Mamma Mia", short: "Mamma Mia", channel: "Danspire", seconds: 206 },
    { id: "HpPtnDbGBVg", title: "Seated chair stretches, cool-down", short: "Cool-down stretch", channel: "Improved Health", seconds: 654 }
  ];
  function warmSeconds(through) {
    var total = 0;
    for (var i = 0; i <= through; i++) total += WARMUP[i].seconds;
    return total;
  }
  function warmMinutes(seconds) {
    return Math.round(seconds / 60);
  }
  var SOUNDS = [
    { id: "kopi", file: "kopi", name: "Kopi being poured", pic: "kopipull2", wrong: ["rooster", "zincroof"] },
    { id: "rooster", file: "rooster", name: "Rooster", pic: "rooster", wrong: ["kopipull2", "churchbell"] },
    { id: "rain", file: "rain", name: "Rain on a zinc roof", pic: "zincroof", wrong: ["rooster", "bell"] },
    { id: "church", file: "church", name: "Church bells", pic: "churchbell", wrong: ["bell", "clock"] },
    { id: "bell", file: "bell", name: "Bicycle bell", pic: "bell", wrong: ["train", "clock"] },
    { id: "train", file: "train", name: "Train", pic: "train", wrong: ["bird", "zincroof"] },
    { id: "bird", file: "bird", name: "Birdsong", pic: "bird", wrong: ["rooster", "churchbell"] },
    { id: "clock", file: "clock", name: "Ticking clock", pic: "clock", wrong: ["bell", "train"] }
  ];
  var PICS = { kopipull2: "Kopi being poured", rooster: "Rooster", zincroof: "Rain on a zinc roof", churchbell: "Church bells", bell: "Bicycle bell", train: "Train", bird: "Birdsong", clock: "Ticking clock" };
  var REVEAL = [
    { id: "marinabay", name: "Marina Bay fireworks" },
    { id: "hawker", name: "Hawker noodle stall" },
    { id: "kampung", name: "Kampung house" },
    { id: "trishaw", name: "Trishaw" },
    { id: "kopi", name: "Kopitiam coffee" },
    { id: "voiddeck", name: "HDB void deck" }
  ];
  var THEN = [
    [
      { id: "rotary", now: "mobile", oldName: "Rotary phone", nowName: "Mobile phone" },
      { id: "rediffusion", now: "smartphone", oldName: "Rediffusion radio", nowName: "Smartphone" },
      { id: "lamp", now: "led", oldName: "Kerosene lamp", nowName: "LED bulb" },
      { id: "abacus", now: "calculator", oldName: "Abacus", nowName: "Calculator" }
    ],
    [
      { id: "tingkat", now: "lunchbox", oldName: "Tingkat", nowName: "Lunch box" },
      { id: "trishaw", now: "taxi", oldName: "Trishaw", nowName: "Taxi" },
      { id: "typewriter", now: "laptop", oldName: "Typewriter", nowName: "Laptop" },
      { id: "handfan", now: "electricfan", oldName: "Hand fan", nowName: "Electric fan" }
    ]
  ];

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "class") node.className = attrs[key];
      else if (key === "text") node.textContent = attrs[key];
      else if (key.slice(0, 2) === "on") node.addEventListener(key.slice(2), attrs[key]);
      else if (attrs[key] != null) node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) {
      if (child == null) return;
      node.append(child.nodeType ? child : document.createTextNode(String(child)));
    });
    return node;
  }
  function photo(id, extra) {
    return el("div", { class: "photo", style: "background-image:url(img/" + id + ".jpg);" + (extra || "") });
  }
  function stone(team) {
    return el("span", { class: "stone " + team, text: team === "red" ? "R" : "G" });
  }
  function teamName(team) { return team === "red" ? "Red" : "Green"; }
  function other(team) { return team === "red" ? "green" : "red"; }
  function shuffle(list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  }
  function remember(key, value) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (err) {}
  }
  function lastSet(key) {
    try { return JSON.parse(sessionStorage.getItem(key) || "null"); } catch (err) { return null; }
  }
  function sameList(a, b) {
    return !!a && !!b && a.length === b.length && a.every(function (item, index) { return item === b[index]; });
  }
  function freshOrder(list, key) {
    var previous = lastSet(key);
    var next = shuffle(list);
    var tries = 0;
    while (sameList(next, previous) && tries < 12) {
      next = shuffle(list);
      tries += 1;
    }
    if (sameList(next, previous) && next.length > 1) {
      next = next.slice(1).concat(next[0]);
    }
    remember(key, next);
    return next;
  }
  function fullLabel() { return document.fullscreenElement ? "Exit full screen" : "Full screen"; }
  function toggleFull() {
    if (!document.fullscreenElement) {
      var req = document.documentElement.requestFullscreen;
      if (req) req.call(document.documentElement).catch(function () {});
    } else if (document.exitFullscreen) document.exitFullscreen();
  }
  function fullButton(dark) {
    return el("button", { class: dark ? "on-dark" : "", type: "button", text: fullLabel(), onclick: toggleFull });
  }
  function homeButton() {
    return el("button", { type: "button", text: "Home", onclick: function () { show("menu"); } });
  }
  function banner(team, title, round) {
    var head = el("h1");
    if (team) head.append(stone(team));
    head.append(document.createTextNode(title));
    var side = el("div", { class: "banner-side" });
    if (round) side.append(el("span", { class: "banner-round", text: round }));
    side.append(fullButton(true));
    return el("header", { class: "banner" }, [el("span", { class: "sparkle" }), head, side]);
  }
  function howto(text) {
    return el("div", { class: "howto" }, [el("b", { text: "How to play:" }), el("span", { text: text })]);
  }
  function scorePanel(scores, turn, extra, heading) {
    var box = el("div", { class: "panel side" }, [el("h2", { text: heading || "Score" })]);
    ["red", "green"].forEach(function (team) {
      box.append(el("div", { class: "score-row" + (turn === team ? " turn" : "") }, [
        stone(team),
        el("span", { class: "score-name", text: teamName(team) + " team" }),
        el("span", { class: "score-num", text: String(scores[team]) })
      ]));
    });
    (extra || []).forEach(function (node) { box.append(node); });
    return box;
  }
  function show(name) {
    screen = name;
    render();
  }
  function winnerText(result) {
    if (result === "draw") return "It's a draw";
    return teamName(result) + " team wins";
  }
  function renderWin(result, again) {
    app.replaceChildren(el("main", { class: "win" }, [
      el("div", { class: "win-card" }, [
        el("p", { class: "win-kicker", text: "Happy New Year 2027" }),
        el("h1", { text: winnerText(result) }),
        el("p", { class: "note", text: "Thank you for playing. Welcoming 2027 together." }),
        el("div", { class: "win-actions" }, [
          el("button", { class: "primary", type: "button", text: "Play again", onclick: again }),
          homeButton(),
          fullButton(false)
        ])
      ])
    ]));
  }

  function renderMenu() {
    var tiles = [
      ["keep", warmIcon(), "Chair exercise warm-up", startWarm],
      ["", tttIcon(), "Tic-tac-toe", startTtt],
      ["", memIcon(), "Memory match", startMemory],
      ["", spotIcon(), "Spot the difference", startSpot],
      ["", soundIcon(), "Guess the sound", startSound],
      ["", c4Icon(), "Connect Four", startC4],
      ["", revIcon(), "Picture reveal", startReveal],
      ["", thenIcon(), "Then and Now", startThen]
    ];
    var grid = el("div", { class: "menu-grid" });
    tiles.forEach(function (tile) {
      grid.append(el("button", { class: "tile " + tile[0], type: "button", onclick: tile[3] }, [
        el("div", { class: "pic" }, [tile[1]]),
        el("span", { class: "name", text: tile[2] })
      ]));
    });
    var title = el("h1", { class: "title", text: "New Year's Eve Games Day" });
    app.replaceChildren(el("main", { class: "start" }, [
      el("div", { class: "topbar" }, [homeButton(), fullButton(false)]),
      el("div", { class: "start-main" }, [
        el("div", { class: "titlewrap" }, [title, el("p", { class: "date", text: "Thursday 31 December 2026, 10:00 to 11:30 am" })]),
        el("p", { class: "subtitle", text: "Welcoming 2027 together" }),
        el("p", { class: "lede", text: "Start with the chair exercise, then choose a game. Two teams, Red and Green." }),
        el("div", { class: "gold-rule" }),
        grid
      ])
    ]));
  }
  function warmIcon() {
    return el("div", { class: "warm-mini", text: "2027" });
  }
  function tttIcon() {
    var box = el("div", { class: "ttt-mini" });
    ["X", "O", "", "", "X", "O", "", "", "X"].forEach(function (mark) {
      box.append(el("div", { text: mark }));
    });
    return box;
  }
  function memIcon() {
    var box = el("div", { class: "mem-mini" });
    ["bk", "pineapple", "bk", "trishaw", "bk", "pineapple"].forEach(function (id) {
      box.append(id === "bk" ? el("div", { class: "bk" }) : photo(id));
    });
    return box;
  }
  function spotIcon() {
    return el("div", { class: "spot-mini" }, [photo("shophouse"), photo("shophouse-b")]);
  }
  function soundIcon() {
    var speaker = el("div", { class: "spk" });
    speaker.innerHTML = '<svg viewBox="0 0 100 100" width="58" height="58"><path d="M18 38 H34 L56 20 V80 L34 62 H18 Z" fill="#fffaf0"/><path d="M66 34 Q76 50 66 66 M76 24 Q92 50 76 76" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/></svg>';
    return el("div", { class: "snd-mini" }, [speaker, photo("rooster", "width:92px;height:118px;border-radius:8px;border:3px solid #2a2320;")]);
  }
  function c4Icon() {
    var box = el("div", { class: "c4-mini" });
    "...............rg..rrgg".split("").forEach(function (ch) {
      box.append(el("i", { class: ch === "." ? "" : ch }));
    });
    return box;
  }
  function revIcon() {
    var tiles = el("div", { class: "tiles" });
    for (var i = 0; i < 20; i++) tiles.append(el("i", { class: [6, 7, 8, 11, 12, 13].indexOf(i) >= 0 ? "o" : "" }));
    return el("div", { class: "rev-mini" }, [photo("marinabay"), tiles]);
  }
  function thenIcon() {
    return el("div", { class: "tn-mini" }, [photo("rediffusion"), el("span", { text: "→" }), photo("mobile")]);
  }

  function startTtt() {
    game = { kind: "ttt", board: Array(9).fill(""), turn: "red", scores: { red: 0, green: 0 }, gameNo: 1, history: [], over: null, line: [] };
    show("ttt");
  }
  function renderTtt() {
    if (game.over) return renderWin(game.over, startTtt);
    var board = el("div", { class: "ttt" });
    game.board.forEach(function (cell, index) {
      var button = el("button", { type: "button", class: game.line.indexOf(index) >= 0 ? "line" : "", "data-cell": String(index), onclick: function () { playTtt(index); } });
      if (cell === "red") button.innerHTML = '<svg viewBox="0 0 100 100" width="78%" height="78%"><path d="M20 20 L80 80 M80 20 L20 80" stroke="#9e2330" stroke-width="18" stroke-linecap="round" fill="none"/></svg>';
      if (cell === "green") button.innerHTML = '<svg viewBox="0 0 100 100" width="78%" height="78%"><circle cx="50" cy="50" r="32" stroke="#1f4a33" stroke-width="14" fill="none"/></svg>';
      board.append(button);
    });
    var left = scorePanel(game.scores, game.turn, [
      el("div", { class: "legend" }, [
        el("div", { text: "Red team: X" }),
        el("div", { text: "Green team: O" })
      ])
    ], "Games won");
    var right = el("div", { class: "panel side" }, [
      el("h2", { text: "This turn" }),
      el("p", { class: "small", text: teamName(game.turn) + " team, tap an empty square." }),
      el("div", { class: "spacer" }),
      el("button", { type: "button", text: "Undo", onclick: undoTtt }),
      el("button", { type: "button", text: "New game", onclick: startTtt }),
      homeButton()
    ]);
    app.replaceChildren(el("main", { class: "screen" }, [
      banner(game.turn, teamName(game.turn) + " team's turn", "Tic-tac-toe, game " + game.gameNo + " of 3"),
      howto("Take turns to tap an empty square. Three in a row wins. Best of three."),
      el("div", { class: "main game-ttt" }, [left, el("div", { class: "boardwrap" }, [board]), right])
    ]));
  }
  function playTtt(index) {
    if (game.board[index] || game.lock) return;
    game.board[index] = game.turn;
    game.history.push(index);
    var win = RULES.tttWinner(game.board);
    if (win) {
      game.scores[win.team] += 1;
      game.line = win.line;
      var match = RULES.matchOver(game.scores, 2);
      if (match) { game.over = match; render(); return; }
      game.lock = true;
      render();
      setTimeout(nextTtt, 900);
      return;
    }
    if (RULES.tttDraw(game.board)) {
      game.lock = true;
      render();
      setTimeout(nextTtt, 900);
      return;
    }
    game.turn = other(game.turn);
    render();
  }
  function nextTtt() {
    game.board = Array(9).fill("");
    game.history = [];
    game.line = [];
    game.turn = "red";
    game.gameNo += 1;
    game.lock = false;
    render();
  }
  function undoTtt() {
    var last = game.history.pop();
    if (last == null) return;
    game.board[last] = "";
    game.turn = game.history.length % 2 === 0 ? "red" : "green";
    game.line = [];
    game.lock = false;
    render();
  }

  function startMemory() {
    var ids = freshOrder(MEMORY.concat(MEMORY).map(function (item) { return item.id; }), "nye-memory");
    var deck = ids.map(function (id, index) {
      var item = MEMORY.filter(function (entry) { return entry.id === id; })[0];
      return { key: id + "-" + index, id: id, name: item.name, up: false, won: false };
    });
    game = { kind: "memory", deck: deck, turn: "red", scores: { red: 0, green: 0 }, open: [], lock: false, found: 0 };
    show("memory");
  }
  function renderMemory() {
    if (game.found === 6) return renderWin(RULES.higherScore(game.scores), startMemory);
    var cards = el("div", { class: "cards" });
    game.deck.forEach(function (card, index) {
      var button = el("button", { class: "card" + (card.won ? " won" : card.up ? " up" : " bk"), type: "button", "data-card": String(index), onclick: function () { flipMemory(index); } });
      if (card.up || card.won) button.append(photo(card.id));
      if (card.won) button.append(el("span", { class: "tick", text: "✓" }));
      cards.append(button);
    });
    var marks = el("div", { class: "pairs" });
    for (var i = 0; i < 6; i++) marks.append(el("i", { class: i < game.found ? "on" : "", text: i < game.found ? "✓" : "" }));
    app.replaceChildren(el("main", { class: "screen" }, [
      banner(game.turn, teamName(game.turn) + " team's turn", "Memory match"),
      howto("Turn over two cards. A matching pair stays, and that team plays again."),
      el("div", { class: "main game-memory" }, [
        scorePanel(game.scores, game.turn, [el("p", { class: "small", text: "Pairs found " + game.found + " of 6" }), marks]),
        el("div", { class: "board" }, [cards]),
        el("div", { class: "panel side" }, [
          el("h2", { text: "This turn" }),
          el("p", { class: "small", text: teamName(game.turn) + " team, turn over two cards." }),
          el("div", { class: "spacer" }),
          el("button", { type: "button", text: "New game", onclick: startMemory }),
          homeButton()
        ])
      ])
    ]));
  }
  function flipMemory(index) {
    var card = game.deck[index];
    if (game.lock || card.up || card.won) return;
    card.up = true;
    game.open.push(index);
    render();
    if (game.open.length < 2) return;
    game.lock = true;
    var a = game.deck[game.open[0]];
    var b = game.deck[game.open[1]];
    if (a.id === b.id) {
      a.won = b.won = true;
      game.scores[game.turn] += 1;
      game.found += 1;
      game.open = [];
      game.lock = false;
      render();
      return;
    }
    setTimeout(function () {
      a.up = b.up = false;
      game.open = [];
      game.turn = other(game.turn);
      game.lock = false;
      render();
    }, 2000);
  }

  function startSpot() {
    var swapped = lastSet("nye-spot") === true ? false : true;
    if (lastSet("nye-spot") == null) swapped = false;
    remember("nye-spot", swapped);
    game = { kind: "spot", turn: "red", scores: { red: 0, green: 0 }, found: [], miss: null, done: false, swapped: swapped };
    show("spot");
  }
  function renderSpot() {
    if (game.done) return renderWin(RULES.higherScore(game.scores), startSpot);
    function picture(src) {
      var wrap = el("div", { class: "spot-pic", "data-pic": src });
      wrap.append(el("img", { src: "img/" + src + ".jpg", alt: "Shophouse street" }));
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 100 100");
      svg.setAttribute("preserveAspectRatio", "none");
      game.found.forEach(function (index) {
        var spot = SPOTS[index];
        var halo = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
        halo.setAttribute("cx", spot.x);
        halo.setAttribute("cy", spot.y);
        halo.setAttribute("rx", spot.rx);
        halo.setAttribute("ry", spot.ry);
        halo.setAttribute("fill", "none");
        halo.setAttribute("stroke", "#fff");
        halo.setAttribute("stroke-width", "9");
        halo.setAttribute("vector-effect", "non-scaling-stroke");
        var ring = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
        ring.setAttribute("cx", spot.x);
        ring.setAttribute("cy", spot.y);
        ring.setAttribute("rx", spot.rx);
        ring.setAttribute("ry", spot.ry);
        ring.setAttribute("fill", "none");
        ring.setAttribute("stroke", "#b3261e");
        ring.setAttribute("stroke-width", "5");
        ring.setAttribute("vector-effect", "non-scaling-stroke");
        svg.append(halo, ring);
      });
      if (game.miss) {
        var cross = document.createElementNS("http://www.w3.org/2000/svg", "text");
        cross.setAttribute("x", game.miss.x);
        cross.setAttribute("y", game.miss.y);
        cross.setAttribute("fill", "#9e2330");
        cross.setAttribute("font-size", "8");
        cross.textContent = "×";
        svg.append(cross);
      }
      wrap.append(svg);
      wrap.addEventListener("click", function (event) { tapSpot(event, wrap); });
      return wrap;
    }
    var left = 6 - game.found.length;
    var marks = el("div", { class: "marks" });
    for (var i = 0; i < 6; i++) marks.append(el("i", { class: i < game.found.length ? "" : "off", text: i < game.found.length ? "✓" : "" }));
    app.replaceChildren(el("main", { class: "screen" }, [
      banner(game.turn, teamName(game.turn) + " team's turn", "Spot the difference"),
      howto("Take turns to tap a difference. Each one found is circled and scores a point."),
      el("div", { class: "main game-spot" }, [
        el("div", { class: "pics" }, game.swapped ? [picture("shophouse-b"), picture("shophouse")] : [picture("shophouse"), picture("shophouse-b")]),
        el("div", { class: "panel side" }, [
          el("h2", { text: "Differences left" }),
          el("div", { class: "left-count" }, [el("b", { text: String(left) }), el("span", { class: "small", text: "of 6" })]),
          marks,
          el("h2", { text: "Score" }),
          scoreRow("red"), scoreRow("green"),
          el("div", { class: "spacer" }),
          el("button", { type: "button", text: "Show all", onclick: showAllSpot }),
          homeButton()
        ])
      ])
    ]));
  }
  function scoreRow(team) {
    return el("div", { class: "score-row" + (game.turn === team ? " turn" : "") }, [
      stone(team), el("span", { class: "score-name", text: teamName(team) + " team" }), el("span", { class: "score-num", text: String(game.scores[team]) })
    ]);
  }
  function tapSpot(event, wrap) {
    if (game.miss) return;
    var rect = wrap.getBoundingClientRect();
    var x = ((event.clientX - rect.left) / rect.width) * 100;
    var y = ((event.clientY - rect.top) / rect.height) * 100;
    var hit = -1;
    var best = Infinity;
    SPOTS.forEach(function (spot, index) {
      if (game.found.indexOf(index) >= 0) return;
      var dx = (x - spot.x) / (spot.rx + 3);
      var dy = (y - spot.y) / (spot.ry + 3);
      var dist = dx * dx + dy * dy;
      if (dist <= 1 && dist < best) {
        best = dist;
        hit = index;
      }
    });
    if (hit >= 0) {
      game.found.push(hit);
      game.scores[game.turn] += 1;
      if (game.found.length === 6) game.done = true;
      else game.turn = other(game.turn);
      render();
      return;
    }
    game.miss = { x: x, y: y };
    render();
    setTimeout(function () {
      game.miss = null;
      game.turn = other(game.turn);
      render();
    }, 1000);
  }
  function showAllSpot() {
    SPOTS.forEach(function (_, index) {
      if (game.found.indexOf(index) < 0) game.found.push(index);
    });
    game.done = true;
    render();
  }

  function startSound() {
    var order = freshOrder(SOUNDS.map(function (item) { return item.id; }), "nye-sound");
    game = { kind: "sound", turn: "red", scores: { red: 0, green: 0 }, round: 0, picked: null, results: [], audio: null, order: order };
    show("sound");
  }
  function soundItem() {
    var id = game.order[game.round];
    return SOUNDS.filter(function (item) { return item.id === id; })[0];
  }
  function playSound() {
    var item = soundItem();
    if (game.audio) game.audio.pause();
    game.audio = new Audio("sounds/" + item.file + ".mp3");
    game.audio.play().catch(function () {});
  }
  function renderSound() {
    if (game.round >= 8) return renderWin(RULES.higherScore(game.scores), startSound);
    var item = soundItem();
    var choices = shuffle([item.pic].concat(item.wrong));
    if (game.choiceOrder && game.choiceRound === game.round) choices = game.choiceOrder;
    else { game.choiceOrder = choices; game.choiceRound = game.round; }
    var row = el("div", { class: "choices" });
    choices.forEach(function (pic) {
      var button = el("button", { class: "ch" + (game.picked ? (pic === item.pic ? " right" : game.picked === pic ? " wrong" : "") : ""), type: "button", "data-pic": pic, onclick: function () { pickSound(pic); } }, [
        photo(pic),
        el("span", { class: "nm", text: PICS[pic] })
      ]);
      row.append(button);
    });
    var marks = el("div", { class: "rounds" });
    for (var i = 0; i < 8; i++) {
      var mark = game.results[i];
      marks.append(el("i", { class: mark ? mark : (i === game.round ? "now" : ""), text: mark === "red" ? "R" : mark === "green" ? "G" : "" }));
    }
    app.replaceChildren(el("main", { class: "screen" }, [
      banner(game.turn, teamName(game.turn) + " team's turn", "Guess the sound, sound " + (game.round + 1) + " of 8"),
      howto("Listen to the sound, then tap the picture that makes it."),
      el("div", { class: "main game-sound" }, [
        el("div", { class: "play" }, [
          el("div", { class: "soundbox" }, [
            (function () {
              var play = el("button", { class: "bigplay", type: "button", id: "play-sound", "aria-label": "Play sound", onclick: playSound });
              play.innerHTML = '<svg viewBox="0 0 100 100" width="110" height="110"><path d="M14 38 H32 L58 16 V84 L32 62 H14 Z" fill="#fffaf0" stroke="#fffaf0" stroke-width="4" stroke-linejoin="round"/><path d="M68 34 Q80 50 68 66 M78 22 Q98 50 78 78" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/></svg>';
              return play;
            })(),
            el("div", { class: "small", text: "Play sound" }),
            el("p", { class: "small", text: "Tap to hear it again" })
          ]),
          row
        ]),
        scorePanel(game.scores, game.turn, [el("p", { class: "small", text: "Sounds played" }), marks, el("div", { class: "spacer" }), homeButton()])
      ])
    ]));
  }
  function pickSound(pic) {
    if (game.picked) return;
    var item = soundItem();
    game.picked = pic;
    if (pic === item.pic) {
      game.scores[game.turn] += 1;
      game.results[game.round] = game.turn;
    } else {
      game.results[game.round] = "none";
    }
    render();
    setTimeout(function () {
      game.round += 1;
      game.picked = null;
      game.turn = other(game.turn);
      render();
    }, 1400);
  }

  function startC4() {
    game = { kind: "c4", board: emptyC4(), turn: "red", scores: { red: 0, green: 0 }, gameNo: 1, history: [], last: null, hover: 3, over: null, lock: false };
    show("c4");
  }
  function emptyC4() {
    return Array.from({ length: 6 }, function () { return Array(7).fill(""); });
  }
  function renderC4() {
    if (game.over) return renderWin(game.over, startC4);
    var arrows = el("div", { class: "arrows" });
    var board = el("div", { class: "c4" });
    for (var c = 0; c < 7; c++) {
      (function (col) {
        var arrow = el("button", { type: "button", class: game.hover === col ? "hl" : "", "data-col": String(col), "aria-label": "Column " + (col + 1), onclick: function () { dropC4(col); } });
        if (game.hover === col) arrow.innerHTML = '<svg viewBox="0 0 40 40" width="36" height="36"><path d="M20 4 V28 M8 18 L20 31 L32 18" fill="none" stroke="#17303a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        arrow.addEventListener("pointerenter", function () { setC4Hover(col); });
        arrows.append(arrow);
      })(c);
    }
    for (var r = 0; r < 6; r++) {
      for (var c2 = 0; c2 < 7; c2++) {
        (function (row, col) {
          var cell = game.board[row][col];
          var last = game.last && game.last.r === row && game.last.c === col;
          var button = el("button", {
            type: "button",
            class: (cell === "red" ? "r" : cell === "green" ? "g" : (game.hover === col ? "col" : "")) + (last ? " last" : "") + (game.drop && last ? " drop" : ""),
            "data-col": String(col),
            "data-row": String(row),
            "aria-label": "Column " + (col + 1),
            onclick: function () { dropC4(col); }
          });
          button.addEventListener("pointerenter", function () { setC4Hover(col); });
          board.append(button);
        })(r, c2);
      }
    }
    app.replaceChildren(el("main", { class: "screen" }, [
      banner(game.turn, teamName(game.turn) + " team's turn", "Connect Four, game " + game.gameNo + " of 3"),
      howto("Tap a column to drop a disc. Four in a row wins the game. Best of three."),
      el("div", { class: "main game-c4" }, [
        scorePanel(game.scores, game.turn, [
          el("div", { class: "legend" }, [
            el("div", {}, [stone("red"), document.createTextNode("Red discs")]),
            el("div", {}, [stone("green"), document.createTextNode("Green discs")]),
            el("div", { text: "Last disc has a gold ring" })
          ])
        ], "Games won"),
        el("div", { class: "c4-wrap" }, [arrows, board]),
        el("div", { class: "panel side" }, [
          el("h2", { text: "This turn" }),
          el("p", { class: "small", text: teamName(game.turn) + " team, tap a column. The arrow shows where the disc will drop." }),
          el("div", { class: "spacer" }),
          el("button", { type: "button", text: "Undo", onclick: undoC4 }),
          el("button", { type: "button", text: "New game", onclick: startC4 }),
          homeButton()
        ])
      ])
    ]));
    game.drop = false;
  }
  function setC4Hover(col) {
    if (!game || game.kind !== "c4" || game.hover === col) return;
    game.hover = col;
    document.querySelectorAll(".arrows button").forEach(function (button) {
      var on = Number(button.getAttribute("data-col")) === col;
      button.classList.toggle("hl", on);
      button.innerHTML = on ? '<svg viewBox="0 0 40 40" width="36" height="36"><path d="M20 4 V28 M8 18 L20 31 L32 18" fill="none" stroke="#17303a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>' : "";
    });
    document.querySelectorAll(".c4 button").forEach(function (button) {
      var empty = !button.classList.contains("r") && !button.classList.contains("g");
      button.classList.toggle("col", empty && Number(button.getAttribute("data-col")) === col);
    });
  }
  function dropC4(col) {
    if (game.lock) return;
    var row = RULES.connectDropRow(game.board, col);
    if (row < 0) return;
    game.board[row][col] = game.turn;
    game.history.push({ r: row, c: col, team: game.turn });
    game.last = { r: row, c: col };
    game.drop = true;
    var win = RULES.connectWinner(game.board);
    if (win) {
      game.scores[win.team] += 1;
      var match = RULES.matchOver(game.scores, 2);
      if (match) { game.over = match; render(); return; }
      game.lock = true;
      render();
      setTimeout(nextC4, 900);
      return;
    }
    if (game.history.length === 42) {
      game.lock = true;
      render();
      setTimeout(nextC4, 900);
      return;
    }
    game.turn = other(game.turn);
    render();
  }
  function nextC4() {
    game.board = emptyC4();
    game.history = [];
    game.last = null;
    game.turn = "red";
    game.gameNo += 1;
    game.lock = false;
    render();
  }
  function undoC4() {
    var last = game.history.pop();
    if (!last) return;
    game.board[last.r][last.c] = "";
    game.turn = last.team;
    game.last = game.history.length ? { r: game.history[game.history.length - 1].r, c: game.history[game.history.length - 1].c } : null;
    game.lock = false;
    render();
  }

  function startReveal() {
    var order = freshOrder(REVEAL.map(function (item) { return item.id; }), "nye-reveal");
    game = { kind: "reveal", index: 0, open: [], scores: { red: 0, green: 0 }, revealed: false, done: false, order: order };
    show("reveal");
  }
  function renderReveal() {
    if (game.done) return renderWin(RULES.higherScore(game.scores), startReveal);
    var pic = REVEAL.filter(function (item) { return item.id === game.order[game.index]; })[0];
    var cover = el("div", { class: "cover" });
    for (var i = 0; i < 30; i++) cover.append(el("i", { class: game.revealed || game.open.indexOf(i) >= 0 ? "open" : "" }));
    var frame = el("div", { class: "frame" }, [photo(pic.id), cover]);
    if (game.revealed) frame.append(el("div", { class: "caption", text: pic.name }));
    var marks = el("div", { class: "pairs" });
    for (var n = 0; n < 6; n++) marks.append(el("i", { class: n < game.index || game.revealed ? "on" : "", text: n < game.index ? "✓" : "" }));
    var right = el("div", { class: "panel side" }, [
      el("button", { class: "primary", type: "button", text: "Reveal more", onclick: revealMore }),
      el("h2", { text: "Which team got it?" }),
      el("div", { class: "got" }, [
        el("button", { type: "button", onclick: function () { awardReveal("red"); } }, [stone("red"), document.createTextNode("Red team")]),
        el("button", { type: "button", onclick: function () { awardReveal("green"); } }, [stone("green"), document.createTextNode("Green team")])
      ]),
      el("div", { class: "spacer" }),
      game.revealed
        ? el("button", { type: "button", text: game.index === 5 ? "See the winner" : "Next picture", onclick: nextReveal })
        : el("button", { type: "button", text: "Show answer", onclick: function () { game.revealed = true; render(); } })
    ]);
    app.replaceChildren(el("main", { class: "screen" }, [
      banner("", "Everyone, look at the picture", "Picture reveal, picture " + (game.index + 1) + " of 6"),
      howto("The picture opens bit by bit. Call out when you know what it is."),
      el("div", { class: "main game-reveal" }, [
        scorePanel(game.scores, null, [el("p", { class: "small", text: "Pictures played" }), marks, el("div", { class: "spacer" }), homeButton()]),
        el("div", { class: "stage" }, [frame]),
        right
      ])
    ]));
  }
  function revealMore() {
    if (game.revealed) return;
    var closed = [];
    for (var i = 0; i < 30; i++) if (game.open.indexOf(i) < 0) closed.push(i);
    shuffle(closed).slice(0, 2).forEach(function (i) { game.open.push(i); });
    render();
  }
  function awardReveal(team) {
    if (game.revealed) return;
    game.scores[team] += 1;
    game.revealed = true;
    render();
  }
  function nextReveal() {
    if (game.index >= 5) { game.done = true; render(); return; }
    game.index += 1;
    game.open = [];
    game.revealed = false;
    render();
  }

  function startThen() {
    var left = freshOrder(THEN[0].map(function (pair) { return pair.id; }), "nye-then-0-left");
    var order = freshOrder(THEN[0].map(function (pair) { return pair.now; }), "nye-then-0-right");
    game = { kind: "then", round: 0, turn: "red", scores: { red: 0, green: 0 }, matched: [], selected: null, left: left, order: order, done: false };
    show("then");
  }
  function thenPairs() {
    var source = THEN[game.round];
    return game.left.map(function (id) {
      return source.filter(function (pair) { return pair.id === id; })[0];
    });
  }
  function renderThen() {
    if (game.done) return renderWin(RULES.higherScore(game.scores), startThen);
    var pairs = thenPairs();
    var board = el("div", { class: "tn", id: "then-board" });
    var left = el("div", { class: "col" }, [el("div", { class: "hd", text: "Then" })]);
    var right = el("div", { class: "col" }, [el("div", { class: "hd", text: "Now" })]);
    pairs.forEach(function (pair) {
      var done = game.matched.indexOf(pair.id) >= 0;
      left.append(el("button", {
        class: "item" + (done ? " done" : game.selected === pair.id ? " sel" : ""),
        type: "button",
        "data-old": pair.id,
        onclick: function () { pickOld(pair.id); }
      }, [photo(pair.id), el("span", { class: "nm", text: pair.oldName + (game.selected === pair.id ? " (chosen)" : "") })]));
    });
    game.order.forEach(function (nowId) {
      var pair = pairs.filter(function (item) { return item.now === nowId; })[0];
      var done = game.matched.indexOf(pair.id) >= 0;
      right.append(el("button", {
        class: "item" + (done ? " done" : ""),
        type: "button",
        "data-now": nowId,
        onclick: function () { pickNow(nowId); }
      }, [photo(nowId), el("span", { class: "nm", text: pair.nowName })]));
    });
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "lines");
    board.append(left, right, svg);
    app.replaceChildren(el("main", { class: "screen" }, [
      banner(game.turn, teamName(game.turn) + " team's turn", "Then and Now, round " + (game.round + 1) + " of 2"),
      howto("Tap an old thing, then tap the new thing that does the same job."),
      el("div", { class: "main game-then" }, [
        board,
        scorePanel(game.scores, game.turn, [
          el("p", { class: "small", text: "Pairs matched " + game.matched.length + " of 4" }),
          el("div", { class: "spacer" }),
          homeButton()
        ])
      ])
    ]));
    requestAnimationFrame(drawThenLines);
  }
  function drawThenLines() {
    var board = document.getElementById("then-board");
    if (!board) return;
    var svg = board.querySelector(".lines");
    var box = board.getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
    var html = "";
    game.matched.forEach(function (id) {
      var pair = THEN[game.round].filter(function (item) { return item.id === id; })[0];
      var a = board.querySelector('[data-old="' + id + '"]').getBoundingClientRect();
      var b = board.querySelector('[data-now="' + pair.now + '"]').getBoundingClientRect();
      var x1 = a.right - box.left;
      var y1 = a.top + a.height / 2 - box.top;
      var x2 = b.left - box.left;
      var y2 = b.top + b.height / 2 - box.top;
      html += '<path d="M' + x1 + " " + y1 + " C" + (x1 + 40) + " " + y1 + " " + (x2 - 40) + " " + y2 + " " + x2 + " " + y2 + '" fill="none" stroke="#1b4d52" stroke-width="8" stroke-linecap="round"/>';
    });
    svg.innerHTML = html;
  }
  function pickOld(id) {
    if (game.matched.indexOf(id) >= 0) return;
    game.selected = id;
    render();
  }
  function pickNow(nowId) {
    if (!game.selected) return;
    var pair = THEN[game.round].filter(function (item) { return item.id === game.selected; })[0];
    if (pair.now === nowId) {
      game.matched.push(pair.id);
      game.scores[game.turn] += 1;
      game.selected = null;
      if (game.matched.length === 4) {
        if (game.round === 0) {
          game.round = 1;
          game.matched = [];
          game.left = freshOrder(THEN[1].map(function (item) { return item.id; }), "nye-then-1-left");
          game.order = freshOrder(THEN[1].map(function (item) { return item.now; }), "nye-then-1-right");
        } else game.done = true;
      }
      render();
      return;
    }
    game.selected = null;
    game.turn = other(game.turn);
    render();
  }

  function startWarm() {
    game = { kind: "warm", index: 0 };
    show("warm");
  }
  function warmOnline() {
    return navigator.onLine !== false;
  }
  function renderWarm() {
    var item = WARMUP[game.index];
    var stage = el("div", { class: "video-frame" });
    if (warmOnline()) {
      stage.append(el("iframe", {
        src: "https://www.youtube-nocookie.com/embed/" + item.id + "?rel=0",
        title: item.title,
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
        allowfullscreen: "true"
      }));
    } else {
      stage.append(el("div", { class: "offline-card" }, [
        el("strong", { text: item.title }),
        el("p", { class: "small", text: "This video needs Wi-Fi." }),
        el("p", { class: "small", text: "The games still work without Wi-Fi." })
      ]));
    }
    var list = el("div", { class: "song-list" });
    WARMUP.forEach(function (song, index) {
      list.append(el("button", {
        type: "button",
        class: index === game.index ? "now" : index < game.index ? "done" : "",
        text: (index + 1) + ". " + song.short,
        onclick: function () { game.index = index; render(); }
      }));
    });
    var last = game.index === WARMUP.length - 1;
    var soFar = warmMinutes(warmSeconds(game.index));
    var whole = warmMinutes(warmSeconds(WARMUP.length - 1));
    app.replaceChildren(el("main", { class: "screen" }, [
      banner("", "Chair exercise warm-up", "Video " + (game.index + 1) + " of " + WARMUP.length),
      howto("Sit tall and follow the video. Move only as far as is comfortable. About " + whole + " minutes."),
      el("div", { class: "main game-warm" }, [
        stage,
        el("div", { class: "panel side" }, [
          el("h2", { text: "Videos" }),
          el("p", { class: "small total", text: soFar + " of " + whole + " minutes" }),
          list,
          el("button", { class: "primary", type: "button", text: last ? "Finish warm-up" : "Next song", onclick: function () {
            if (last) show("menu");
            else { game.index += 1; render(); }
          } }),
          homeButton()
        ])
      ])
    ]));
  }

  function render() {
    if (screen === "menu") renderMenu();
    else if (screen === "warm") renderWarm();
    else if (screen === "ttt") renderTtt();
    else if (screen === "memory") renderMemory();
    else if (screen === "spot") renderSpot();
    else if (screen === "sound") renderSound();
    else if (screen === "c4") renderC4();
    else if (screen === "reveal") renderReveal();
    else if (screen === "then") renderThen();
  }

  document.addEventListener("fullscreenchange", function () { render(); });
  window.addEventListener("resize", function () { if (screen === "then") drawThenLines(); });
  window.addEventListener("online", function () { if (screen === "warm") render(); });
  window.addEventListener("offline", function () { if (screen === "warm") render(); });
  if (location.search.indexOf("test=1") >= 0) {
    globalThis.GAMESDAY = {
      state: function () { return { screen: screen, game: game, spots: SPOTS, sounds: SOUNDS, then: THEN, reveal: REVEAL }; },
      show: show
    };
  }
  render();
})();

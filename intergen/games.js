(function () {
  var RULES = globalThis.GAMESDAY_RULES;
  var app = document.getElementById("app");
  var screen = "menu";
  var game = null;
  var chosenLevel = "easy";
  var spotBase = null;
  var spotDiff = null;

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
  var SPOT_LEVELS = {
    easy: ["Moon", "Blue pot"],
    medium: ["Moon", "Bunting flags", "Blue pot"],
    difficult: ["Cloud", "Lantern", "Gold cloth", "Blue pot"]
  };
  var LEVELS = {
    easy: { label: "Easy", pairs: 2, choices: 2, spots: 2, tiles: 4, answers: true },
    medium: { label: "Medium", pairs: 3, choices: 3, spots: 3, tiles: 6, answers: true },
    difficult: { label: "Difficult", pairs: 4, choices: 4, spots: 4, tiles: 8, answers: false }
  };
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
    { id: "kopi", file: "kopi", name: "Kopi being poured", pic: "kopipull2" },
    { id: "rooster", file: "rooster", name: "Rooster", pic: "rooster" },
    { id: "rain", file: "rain", name: "Rain on a zinc roof", pic: "zincroof" },
    { id: "church", file: "church", name: "Church bells", pic: "churchbell" },
    { id: "bell", file: "bell", name: "Bicycle bell", pic: "bell" },
    { id: "train", file: "train", name: "Train", pic: "train" },
    { id: "bird", file: "bird", name: "Birdsong", pic: "bird" },
    { id: "clock", file: "clock", name: "Ticking clock", pic: "clock" }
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
  function sideName(side) {
    if (side === "red") return game && game.kind === "c4" ? "Red" : "X";
    return game && game.kind === "c4" ? "Light" : "O";
  }
  function other(side) { return side === "red" ? "green" : "red"; }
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
  function sameSet(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    return sameList(a.slice().sort(), b.slice().sort());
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
  function freshPick(list, count, key) {
    var previous = lastSet(key);
    var picked = shuffle(list).slice(0, count);
    var tries = 0;
    while (sameSet(picked, previous) && tries < 16 && list.length > count) {
      picked = shuffle(list).slice(0, count);
      tries += 1;
    }
    if (sameSet(picked, previous) && list.length > count) {
      var unused = list.filter(function (id) { return picked.indexOf(id) < 0; });
      if (unused.length) picked = picked.slice(1).concat([unused[0]]);
    }
    remember(key, picked);
    return picked;
  }
  function levelInfo() {
    return LEVELS[chosenLevel] || LEVELS.easy;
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
  function levelTitle(name) {
    return name + " (" + LEVELS[game.level].label + ")";
  }
  function banner(title, round) {
    var head = el("h1", { text: title });
    var side = el("div", { class: "banner-side" });
    if (round) side.append(el("span", { class: "banner-round", text: round }));
    side.append(fullButton(true));
    return el("header", { class: "banner" }, [el("span", { class: "sparkle" }), head, side]);
  }
  function howto(text) {
    return el("div", { class: "howto" }, [el("b", { text: "How to play:" }), el("span", { text: text })]);
  }
  function hintLine(text) {
    return el("p", { class: "hint" + (text ? " show" : ""), text: text || " " });
  }
  function show(name) {
    screen = name;
    render();
  }
  function openLevel(kind) {
    chosenLevel = "easy";
    game = { kind: "level", gameKind: kind };
    show("level");
  }
  function renderPraise(note, again, individual) {
    var actions = [];
    if (individual) {
      actions.push(el("button", { class: "primary", type: "button", text: "Next player", onclick: again }));
      actions.push(el("button", { type: "button", text: "Play again", onclick: again }));
      actions.push(el("button", { type: "button", text: "Change level", onclick: function () { openLevel(game.kind); } }));
    } else {
      actions.push(el("button", { class: "primary", type: "button", text: "Play again", onclick: again }));
    }
    actions.push(homeButton());
    actions.push(fullButton(false));
    app.replaceChildren(el("main", { class: "win" }, [
      el("div", { class: "win-card" }, [
        el("p", { class: "win-kicker", text: "Happy New Year 2027" }),
        el("h1", { text: "Well played!" }),
        el("p", { class: "note", text: note || "Happy New Year 2027!" }),
        el("div", { class: "win-actions" }, actions)
      ])
    ]));
  }
  function renderLevel() {
    var kind = game.gameKind;
    var titles = {
      memory: "Memory match",
      then: "Then and Now",
      spot: "Spot the difference",
      sound: "Guess the sound",
      reveal: "Picture reveal"
    };
    var notes = {
      memory: ["2 pairs", "3 pairs", "4 pairs"],
      then: ["2 pictures", "3 pictures", "4 pictures"],
      spot: ["2 differences", "3 differences", "4 differences"],
      sound: ["2 pictures", "3 pictures", "4 pictures"],
      reveal: ["4 big tiles, with choices", "6 tiles, with choices", "8 tiles, no choices"]
    };
    var row = el("div", { class: "levels" });
    ["easy", "medium", "difficult"].forEach(function (key, index) {
      row.append(el("button", {
        class: "level" + (chosenLevel === key ? " on" : ""),
        type: "button",
        "data-level": key,
        onclick: function () { chosenLevel = key; render(); }
      }, [
        el("span", { class: "level-name", text: LEVELS[key].label }),
        el("span", { class: "level-note", text: notes[kind][index] })
      ]));
    });
    app.replaceChildren(el("main", { class: "screen level-screen" }, [
      banner(titles[kind], "Choose a level"),
      howto("Easy is ready. Tap another level if you wish, then tap Start."),
      el("div", { class: "level-main" }, [
        row,
        el("button", { class: "primary start-level", type: "button", text: "Start", onclick: function () { startChosen(kind); } }),
        homeButton()
      ])
    ]));
  }
  function startChosen(kind) {
    if (kind === "memory") startMemory();
    else if (kind === "then") startThen();
    else if (kind === "spot") startSpot();
    else if (kind === "sound") startSound();
    else if (kind === "reveal") startReveal();
  }

  function renderMenu() {
    var tiles = [
      ["keep", warmIcon(), "Chair exercise warm-up", startWarm, ""],
      ["", tttIcon(), "Tic-tac-toe", startTtt, "Group warm-up"],
      ["", c4Icon(), "Connect Four", startC4, "Group warm-up"],
      ["", memIcon(), "Memory match", function () { openLevel("memory"); }, ""],
      ["", thenIcon(), "Then and Now", function () { openLevel("then"); }, ""],
      ["", spotIcon(), "Spot the difference", function () { openLevel("spot"); }, ""],
      ["", soundIcon(), "Guess the sound", function () { openLevel("sound"); }, ""],
      ["", revIcon(), "Picture reveal", function () { openLevel("reveal"); }, ""]
    ];
    var grid = el("div", { class: "menu-grid" });
    tiles.forEach(function (tile) {
      var kids = [
        el("div", { class: "pic" }, [tile[1]]),
        el("span", { class: "name", text: tile[2] })
      ];
      if (tile[4]) kids.push(el("span", { class: "tag", text: tile[4] }));
      grid.append(el("button", { class: "tile " + tile[0], type: "button", onclick: tile[3] }, kids));
    });
    var title = el("h1", { class: "title", text: "New Year's Eve Games Day" });
    app.replaceChildren(el("main", { class: "start" }, [
      el("div", { class: "topbar" }, [homeButton(), fullButton(false)]),
      el("div", { class: "start-main" }, [
        el("div", { class: "titlewrap" }, [title, el("p", { class: "date", text: "Thursday 31 December 2026, 10:00 to 11:30 am" })]),
        el("p", { class: "subtitle", text: "Welcoming 2027 together" }),
        el("p", { class: "lede", text: "Start with the chair exercise. Each person plays in turn, and everyone is welcome." }),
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
    game = { kind: "ttt", board: Array(9).fill(""), turn: "red", history: [], line: [], lock: false, result: null };
    show("ttt");
  }
  function renderTtt() {
    if (game.result) {
      var note = game.result === "draw" ? "The board is full. Happy New Year 2027!" : sideName(game.result) + " got the line. Happy New Year 2027!";
      return renderPraise(note, startTtt, false);
    }
    var board = el("div", { class: "ttt" });
    game.board.forEach(function (cell, index) {
      var button = el("button", { type: "button", class: game.line.indexOf(index) >= 0 ? "line" : "", "data-cell": String(index), onclick: function () { playTtt(index); } });
      if (cell === "red") button.innerHTML = '<svg viewBox="0 0 100 100" width="78%" height="78%"><path d="M20 20 L80 80 M80 20 L20 80" stroke="#9e2330" stroke-width="18" stroke-linecap="round" fill="none"/></svg>';
      if (cell === "green") button.innerHTML = '<svg viewBox="0 0 100 100" width="78%" height="78%"><circle cx="50" cy="50" r="32" stroke="#1f4a33" stroke-width="14" fill="none"/></svg>';
      board.append(button);
    });
    app.replaceChildren(el("main", { class: "screen" }, [
      banner(sideName(game.turn) + " to play", "Tic-tac-toe"),
      howto("Take turns to tap an empty square. Three in a row makes a line. The room plays together."),
      el("div", { class: "main game-ttt" }, [
        el("div", { class: "boardwrap" }, [board]),
        el("div", { class: "panel side" }, [
          el("h2", { text: "This turn" }),
          el("p", { class: "small", text: sideName(game.turn) + " taps an empty square." }),
          el("div", { class: "legend" }, [
            el("div", { text: "X plays first" }),
            el("div", { text: "O plays second" })
          ]),
          el("div", { class: "spacer" }),
          el("button", { type: "button", text: "Undo", onclick: undoTtt }),
          el("button", { type: "button", text: "New game", onclick: startTtt }),
          homeButton()
        ])
      ])
    ]));
  }
  function playTtt(index) {
    if (game.board[index] || game.lock || game.result) return;
    game.board[index] = game.turn;
    game.history.push(index);
    var win = RULES.tttWinner(game.board);
    if (win) {
      game.line = win.line;
      game.result = win.team;
      render();
      return;
    }
    if (RULES.tttDraw(game.board)) {
      game.result = "draw";
      render();
      return;
    }
    game.turn = other(game.turn);
    render();
  }
  function undoTtt() {
    if (game.result) {
      game.result = null;
      game.line = [];
    }
    var last = game.history.pop();
    if (last == null) return;
    game.board[last] = "";
    game.turn = game.history.length % 2 === 0 ? "red" : "green";
    game.line = [];
    game.lock = false;
    render();
  }

  function startMemory() {
    var count = levelInfo().pairs;
    var picked = freshPick(MEMORY.map(function (item) { return item.id; }), count, "nye-memory-" + chosenLevel);
    var ids = freshOrder(picked.concat(picked), "nye-memory-deck-" + chosenLevel);
    var deck = ids.map(function (id, index) {
      var item = MEMORY.filter(function (entry) { return entry.id === id; })[0];
      return { key: id + "-" + index, id: id, name: item.name, up: false, won: false };
    });
    game = { kind: "memory", level: chosenLevel, deck: deck, open: [], lock: false, found: 0, need: count, hint: "" };
    show("memory");
  }
  function renderMemory() {
    if (game.found === game.need) return renderPraise("Happy New Year 2027!", startMemory, true);
    var cards = el("div", { class: "cards n" + game.deck.length });
    game.deck.forEach(function (card, index) {
      var button = el("button", { class: "card" + (card.won ? " won" : card.up ? " up" : " bk"), type: "button", "data-card": String(index), "data-pic": card.id, onclick: function () { flipMemory(index); } });
      if (card.up || card.won) button.append(photo(card.id));
      cards.append(button);
    });
    app.replaceChildren(el("main", { class: "screen" }, [
      banner(levelTitle("Memory match")),
      howto("Turn over two cards. A matching pair stays face up."),
      el("div", { class: "main game-memory" }, [
        el("div", { class: "board" }, [cards]),
        el("div", { class: "panel side" }, [
          el("h2", { text: "Your turn" }),
          el("p", { class: "small", text: "Turn over two cards." }),
          hintLine(game.hint),
          el("div", { class: "spacer" }),
          el("button", { type: "button", text: "Play again", onclick: startMemory }),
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
    game.hint = "";
    render();
    if (game.open.length < 2) return;
    game.lock = true;
    var a = game.deck[game.open[0]];
    var b = game.deck[game.open[1]];
    if (a.id === b.id) {
      a.won = b.won = true;
      game.found += 1;
      game.open = [];
      game.lock = false;
      game.hint = "";
      render();
      return;
    }
    game.hint = "Try another one";
    render();
    setTimeout(function () {
      if (!game || game.kind !== "memory") return;
      a.up = b.up = false;
      game.open = [];
      game.lock = false;
      render();
    }, 1600);
  }

  function activeSpots() {
    var names = SPOT_LEVELS[game.level] || SPOT_LEVELS.easy;
    return SPOTS.filter(function (spot) { return names.indexOf(spot.name) >= 0; });
  }
  function loadSpotImages(done) {
    if (spotBase && spotDiff && spotBase.complete && spotDiff.complete && spotBase.naturalWidth) return done();
    var left = 2;
    function one() {
      left -= 1;
      if (!left) done();
    }
    spotBase = new Image();
    spotDiff = new Image();
    spotBase.onload = one;
    spotDiff.onload = one;
    spotBase.onerror = one;
    spotDiff.onerror = one;
    spotBase.src = "img/shophouse.jpg";
    spotDiff.src = "img/shophouse-b.jpg";
  }
  function paintDiff(canvas) {
    var ctx = canvas.getContext("2d");
    canvas.width = 1152;
    canvas.height = 864;
    if (!spotDiff || !spotDiff.naturalWidth) return;
    ctx.drawImage(spotDiff, 0, 0, 1152, 864);
    var names = SPOT_LEVELS[game.level] || SPOT_LEVELS.easy;
    SPOTS.forEach(function (spot) {
      if (names.indexOf(spot.name) >= 0) return;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(spot.x / 100 * 1152, spot.y / 100 * 864, (spot.rx + 2) / 100 * 1152, (spot.ry + 2) / 100 * 864, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(spotBase, 0, 0, 1152, 864);
      ctx.restore();
    });
  }
  function startSpot() {
    var swapped = lastSet("nye-spot") === true ? false : true;
    if (lastSet("nye-spot") == null) swapped = false;
    remember("nye-spot", swapped);
    game = { kind: "spot", level: chosenLevel, found: [], hint: "", done: false, swapped: swapped, ready: false };
    show("spot");
    loadSpotImages(function () {
      if (game && game.kind === "spot") {
        game.ready = true;
        render();
      }
    });
  }
  function renderSpot() {
    if (game.done) return renderPraise("Happy New Year 2027!", startSpot, true);
    var spots = activeSpots();
    function picture(kind) {
      var wrap = el("div", { class: "spot-pic", "data-pic": kind });
      if (kind === "diff") {
        var canvas = el("canvas", { width: "1152", height: "864", "aria-label": "Shophouse street" });
        wrap.append(canvas);
        if (game.ready) paintDiff(canvas);
      } else {
        wrap.append(el("img", { src: "img/shophouse.jpg", alt: "Shophouse street" }));
      }
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 100 100");
      svg.setAttribute("preserveAspectRatio", "none");
      game.found.forEach(function (name) {
        var spot = SPOTS.filter(function (item) { return item.name === name; })[0];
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
        ring.setAttribute("stroke", "#1a2c4e");
        ring.setAttribute("stroke-width", "5");
        ring.setAttribute("vector-effect", "non-scaling-stroke");
        svg.append(halo, ring);
      });
      wrap.append(svg);
      wrap.addEventListener("click", function (event) { tapSpot(event, wrap); });
      return wrap;
    }
    var pics = game.swapped ? [picture("diff"), picture("base")] : [picture("base"), picture("diff")];
    app.replaceChildren(el("main", { class: "screen" }, [
      banner(levelTitle("Spot the difference")),
      howto("Tap a difference. Each one found is circled."),
      el("div", { class: "main game-spot" }, [
        el("div", { class: "pics" }, pics),
        el("div", { class: "panel side" }, [
          el("h2", { text: "Find them" }),
          el("p", { class: "small", text: "Tap the picture where something has changed." }),
          hintLine(game.hint),
          el("div", { class: "spacer" }),
          el("button", { type: "button", text: "Show all", onclick: showAllSpot }),
          el("button", { type: "button", text: "Play again", onclick: startSpot }),
          homeButton()
        ])
      ])
    ]));
  }
  function tapSpot(event, wrap) {
    if (game.done) return;
    var rect = wrap.getBoundingClientRect();
    var x = ((event.clientX - rect.left) / rect.width) * 100;
    var y = ((event.clientY - rect.top) / rect.height) * 100;
    var hit = null;
    var best = Infinity;
    activeSpots().forEach(function (spot) {
      if (game.found.indexOf(spot.name) >= 0) return;
      var dx = (x - spot.x) / (spot.rx + 3);
      var dy = (y - spot.y) / (spot.ry + 3);
      var dist = dx * dx + dy * dy;
      if (dist <= 1 && dist < best) {
        best = dist;
        hit = spot.name;
      }
    });
    if (hit) {
      game.found.push(hit);
      game.hint = "";
      if (game.found.length === activeSpots().length) game.done = true;
      render();
      return;
    }
    game.hint = "Try another one";
    render();
  }
  function showAllSpot() {
    activeSpots().forEach(function (spot) {
      if (game.found.indexOf(spot.name) < 0) game.found.push(spot.name);
    });
    game.done = true;
    render();
  }

  function startSound() {
    var order = freshPick(SOUNDS.map(function (item) { return item.id; }), 4, "nye-sound-" + chosenLevel);
    game = { kind: "sound", level: chosenLevel, round: 0, picked: null, hint: "", audio: null, order: order, choiceOrder: null, choiceRound: -1 };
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
  function soundChoices(item) {
    var count = levelInfo().choices;
    var wrongs = shuffle(Object.keys(PICS).filter(function (pic) { return pic !== item.pic; }));
    return shuffle([item.pic].concat(wrongs.slice(0, count - 1)));
  }
  function renderSound() {
    if (game.round >= game.order.length) return renderPraise("Happy New Year 2027!", startSound, true);
    var item = soundItem();
    var choices = game.choiceOrder && game.choiceRound === game.round ? game.choiceOrder : soundChoices(item);
    game.choiceOrder = choices;
    game.choiceRound = game.round;
    var row = el("div", { class: "choices n" + choices.length });
    choices.forEach(function (pic) {
      var button = el("button", { class: "ch" + (game.picked === pic && pic === item.pic ? " right" : ""), type: "button", "data-pic": pic, onclick: function () { pickSound(pic); } }, [
        photo(pic),
        el("span", { class: "nm", text: PICS[pic] })
      ]);
      row.append(button);
    });
    app.replaceChildren(el("main", { class: "screen" }, [
      banner(levelTitle("Guess the sound"), "Sound " + (game.round + 1) + " of " + game.order.length),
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
            el("p", { class: "small", text: "Tap to hear it again" }),
            hintLine(game.hint)
          ]),
          row
        ]),
        el("div", { class: "panel side" }, [
          el("h2", { text: LEVELS[game.level].label }),
          el("p", { class: "small", text: "Tap Play sound, then choose the picture." }),
          el("div", { class: "spacer" }),
          homeButton()
        ])
      ])
    ]));
  }
  function pickSound(pic) {
    if (game.picked) return;
    var item = soundItem();
    if (pic !== item.pic) {
      game.hint = "Try another one";
      render();
      return;
    }
    game.picked = pic;
    game.hint = "";
    render();
    setTimeout(function () {
      if (!game || game.kind !== "sound") return;
      game.round += 1;
      game.picked = null;
      game.choiceOrder = null;
      render();
    }, 900);
  }

  function startC4() {
    game = { kind: "c4", board: emptyC4(), turn: "red", history: [], last: null, hover: 3, result: null, lock: false };
    show("c4");
  }
  function emptyC4() {
    return Array.from({ length: 6 }, function () { return Array(7).fill(""); });
  }
  function renderC4() {
    if (game.result) {
      var note = game.result === "draw" ? "The board is full. Happy New Year 2027!" : sideName(game.result) + " got the line. Happy New Year 2027!";
      return renderPraise(note, startC4, false);
    }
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
      banner(sideName(game.turn) + " to play", "Connect Four"),
      howto("Tap a column to drop a disc. Four in a row makes a line. The room plays together."),
      el("div", { class: "main game-c4" }, [
        el("div", { class: "c4-wrap" }, [arrows, board]),
        el("div", { class: "panel side" }, [
          el("h2", { text: "This turn" }),
          el("p", { class: "small", text: sideName(game.turn) + " taps a column. The arrow shows where the disc will drop." }),
          el("div", { class: "legend" }, [
            el("div", { text: "Red discs play first" }),
            el("div", { text: "Light discs play second" }),
            el("div", { text: "Last disc has a gold ring" })
          ]),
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
    if (game.lock || game.result) return;
    var row = RULES.connectDropRow(game.board, col);
    if (row < 0) return;
    game.board[row][col] = game.turn;
    game.history.push({ r: row, c: col, side: game.turn });
    game.last = { r: row, c: col };
    game.drop = true;
    var win = RULES.connectWinner(game.board);
    if (win) {
      game.result = win.team;
      render();
      return;
    }
    if (game.history.length === 42) {
      game.result = "draw";
      render();
      return;
    }
    game.turn = other(game.turn);
    render();
  }
  function undoC4() {
    if (game.result) game.result = null;
    var last = game.history.pop();
    if (!last) return;
    game.board[last.r][last.c] = "";
    game.turn = last.side;
    game.last = game.history.length ? { r: game.history[game.history.length - 1].r, c: game.history[game.history.length - 1].c } : null;
    game.lock = false;
    render();
  }

  function startReveal() {
    var order = freshPick(REVEAL.map(function (item) { return item.id; }), 3, "nye-reveal-" + chosenLevel);
    game = { kind: "reveal", level: chosenLevel, index: 0, open: [], revealed: false, done: false, hint: "", order: order, choices: null };
    show("reveal");
  }
  function revealPic() {
    return REVEAL.filter(function (item) { return item.id === game.order[game.index]; })[0];
  }
  function revealChoices() {
    if (game.choices) return game.choices;
    var pic = revealPic();
    var others = shuffle(REVEAL.filter(function (item) { return item.id !== pic.id; })).slice(0, 2);
    game.choices = shuffle([pic].concat(others));
    return game.choices;
  }
  function renderReveal() {
    if (game.done) return renderPraise("Happy New Year 2027!", startReveal, true);
    var pic = revealPic();
    var tiles = levelInfo().tiles;
    var cover = el("div", { class: "cover t" + tiles });
    for (var i = 0; i < tiles; i++) {
      (function (index) {
        var open = game.revealed || game.open.indexOf(index) >= 0;
        cover.append(el("button", {
          class: open ? "open" : "",
          type: "button",
          "aria-label": open ? "Open tile" : "Open a tile",
          onclick: function () { openTile(index); }
        }));
      })(i);
    }
    var frame = el("div", { class: "frame" }, [photo(pic.id), cover]);
    if (game.revealed) frame.append(el("div", { class: "caption", text: pic.name }));
    var side = [
      el("h2", { text: LEVELS[game.level].label }),
      el("p", { class: "small", text: "Tap a tile to open it." }),
      hintLine(game.hint)
    ];
    if (levelInfo().answers && !game.revealed) {
      revealChoices().forEach(function (choice) {
        side.push(el("button", { type: "button", "data-answer": choice.id, text: choice.name, onclick: function () { answerReveal(choice.id); } }));
      });
    }
    if (!levelInfo().answers && !game.revealed) {
      side.push(el("button", { type: "button", text: "Show answer", onclick: function () { game.revealed = true; game.hint = ""; render(); } }));
    }
    if (game.revealed) {
      side.push(el("button", { class: "primary", type: "button", text: game.index === game.order.length - 1 ? "Finish" : "Next picture", onclick: nextReveal }));
    }
    side.push(el("div", { class: "spacer" }));
    side.push(homeButton());
    app.replaceChildren(el("main", { class: "screen" }, [
      banner(levelTitle("Picture reveal"), "Picture " + (game.index + 1) + " of " + game.order.length),
      howto(levelInfo().answers ? "Open the tiles, then tap the name of the picture." : "Open the tiles. Pauline can tap Show answer."),
      el("div", { class: "main game-reveal" }, [
        el("div", { class: "stage" }, [frame]),
        el("div", { class: "panel side" }, side)
      ])
    ]));
  }
  function openTile(index) {
    if (game.revealed || game.open.indexOf(index) >= 0) return;
    game.open.push(index);
    render();
  }
  function answerReveal(id) {
    if (game.revealed) return;
    if (id !== revealPic().id) {
      game.hint = "Try another one";
      render();
      return;
    }
    game.revealed = true;
    game.hint = "";
    render();
  }
  function nextReveal() {
    if (game.index >= game.order.length - 1) { game.done = true; render(); return; }
    game.index += 1;
    game.open = [];
    game.revealed = false;
    game.hint = "";
    game.choices = null;
    render();
  }

  function startThen() {
    var count = levelInfo().pairs;
    var left = freshPick(THEN[0].map(function (pair) { return pair.id; }), count, "nye-then-0-left-" + chosenLevel);
    var order = freshOrder(left.map(function (id) {
      return THEN[0].filter(function (pair) { return pair.id === id; })[0].now;
    }), "nye-then-0-right-" + chosenLevel);
    game = { kind: "then", level: chosenLevel, round: 0, matched: [], selected: null, left: left, order: order, done: false, hint: "", need: count };
    show("then");
  }
  function thenPairs() {
    var source = THEN[game.round];
    return game.left.map(function (id) {
      return source.filter(function (pair) { return pair.id === id; })[0];
    });
  }
  function renderThen() {
    if (game.done) return renderPraise("Happy New Year 2027!", startThen, true);
    var pairs = thenPairs();
    var board = el("div", { class: "tn", id: "then-board" });
    var left = el("div", { class: "col n" + pairs.length }, [el("div", { class: "hd", text: "Then" })]);
    var right = el("div", { class: "col n" + pairs.length }, [el("div", { class: "hd", text: "Now" })]);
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
      banner(levelTitle("Then and Now"), "Round " + (game.round + 1) + " of 2"),
      howto("Tap an old thing, then tap the new thing that does the same job."),
      el("div", { class: "main game-then" }, [
        board,
        el("div", { class: "panel side" }, [
          el("h2", { text: LEVELS[game.level].label }),
          el("p", { class: "small", text: "Match each old thing with the new one." }),
          hintLine(game.hint),
          el("div", { class: "spacer" }),
          homeButton()
        ])
      ])
    ]));
    requestAnimationFrame(drawThenLines);
  }
  function drawThenLines() {
    var board = document.getElementById("then-board");
    if (!board || !game || game.kind !== "then") return;
    var svg = board.querySelector(".lines");
    var box = board.getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
    var html = "";
    game.matched.forEach(function (id) {
      var pair = THEN[game.round].filter(function (item) { return item.id === id; })[0];
      var a = board.querySelector('[data-old="' + id + '"]');
      var b = board.querySelector('[data-now="' + pair.now + '"]');
      if (!a || !b) return;
      var ar = a.getBoundingClientRect();
      var br = b.getBoundingClientRect();
      var x1 = ar.right - box.left;
      var y1 = ar.top + ar.height / 2 - box.top;
      var x2 = br.left - box.left;
      var y2 = br.top + br.height / 2 - box.top;
      html += '<path d="M' + x1 + " " + y1 + " C" + (x1 + 40) + " " + y1 + " " + (x2 - 40) + " " + y2 + " " + x2 + " " + y2 + '" fill="none" stroke="#1a2c4e" stroke-width="8" stroke-linecap="round"/>';
    });
    svg.innerHTML = html;
  }
  function pickOld(id) {
    if (game.matched.indexOf(id) >= 0) return;
    game.selected = id;
    game.hint = "";
    render();
  }
  function pickNow(nowId) {
    if (!game.selected) return;
    var pair = THEN[game.round].filter(function (item) { return item.id === game.selected; })[0];
    if (pair.now === nowId) {
      game.matched.push(pair.id);
      game.selected = null;
      game.hint = "";
      if (game.matched.length === game.need) {
        if (game.round === 0) {
          game.round = 1;
          game.matched = [];
          game.left = freshPick(THEN[1].map(function (item) { return item.id; }), game.need, "nye-then-1-left-" + chosenLevel);
          game.order = freshOrder(game.left.map(function (id) {
            return THEN[1].filter(function (item) { return item.id === id; })[0].now;
          }), "nye-then-1-right-" + chosenLevel);
        } else game.done = true;
      }
      render();
      return;
    }
    game.selected = null;
    game.hint = "Try another one";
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
      banner("Chair exercise warm-up", "Video " + (game.index + 1) + " of " + WARMUP.length),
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
    else if (screen === "level") renderLevel();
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
      state: function () { return { screen: screen, game: game, level: chosenLevel, spots: SPOTS, sounds: SOUNDS, then: THEN, reveal: REVEAL }; },
      show: show
    };
  }
  render();
})();

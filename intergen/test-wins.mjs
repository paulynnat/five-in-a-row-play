// Win detection and house rules for the living-room board.
// Run: node intergen/test-wins.mjs
import fs from "fs";
import vm from "vm";
import path from "path";
import { fileURLToPath } from "url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(dir, "index.html");
const html = fs.readFileSync(htmlPath, "utf8");
const match = html.match(/<script id="fir-pure">([\s\S]*?)<\/script>/);
if (!match) {
  console.error("Could not find the rules script in index.html");
  process.exit(1);
}

const context = {};
vm.runInNewContext(match[1], context);
const FIR = context.FIR;
if (!FIR) {
  console.error("FIR was not created");
  process.exit(1);
}

let passed = 0;
let failed = 0;

function assert(cond, message) {
  if (cond) {
    passed += 1;
  } else {
    failed += 1;
    console.error("FAIL: " + message);
  }
}

function boardOf(entries) {
  const board = FIR.emptyBoard();
  for (const entry of entries) {
    const pos = FIR.parseMove(entry.sq);
    if (!pos) throw new Error("bad square " + entry.sq);
    board[pos.r][pos.c] = entry.team;
  }
  return board;
}

function uniqueCells(win) {
  const set = new Set(win.cells.map((cell) => cell[0] + "," + cell[1]));
  return set.size;
}

function names(run) {
  return run.cells.map((cell) => FIR.squareName(cell[0], cell[1])).join(" ");
}

// Empty and short lines are not wins.
assert(FIR.winner(FIR.emptyBoard()) === null, "empty board has no winner");
assert(FIR.winner(boardOf([
  { sq: "A1", team: 0 }, { sq: "B1", team: 0 }, { sq: "C1", team: 0 }, { sq: "D1", team: 0 }
])) === null, "horizontal four is not a win");

// Horizontal, including exactly five, six, and a full row.
const horizontal = FIR.winner(boardOf([
  { sq: "A1", team: 0 }, { sq: "B1", team: 0 }, { sq: "C1", team: 0 },
  { sq: "D1", team: 0 }, { sq: "E1", team: 0 }
]));
assert(horizontal && horizontal.team === 0 && uniqueCells(horizontal) === 5, "horizontal five wins for team 0");

const six = FIR.winner(boardOf(["A2", "B2", "C2", "D2", "E2", "F2"].map((sq) => ({ sq, team: 1 }))));
assert(six && six.team === 1 && uniqueCells(six) === 6, "horizontal six wins for team 1");

const fullRow = FIR.winner(boardOf("ABCDEFGHIJK".split("").map((col) => ({ sq: col + "6", team: 0 }))));
assert(fullRow && fullRow.team === 0 && uniqueCells(fullRow) === 11, "a full row of 11 wins");

// Vertical, including the right-hand edge and the bottom edge.
const vertical = FIR.winner(boardOf(["C1", "C2", "C3", "C4", "C5"].map((sq) => ({ sq, team: 1 }))));
assert(vertical && vertical.team === 1 && uniqueCells(vertical) === 5, "vertical five wins");

const rightEdge = FIR.winner(boardOf(["K7", "K8", "K9", "K10", "K11"].map((sq) => ({ sq, team: 0 }))));
assert(rightEdge && rightEdge.team === 0, "vertical five on column K wins");

const bottom = FIR.winner(boardOf(["A11", "B11", "C11", "D11", "E11"].map((sq) => ({ sq, team: 1 }))));
assert(bottom && bottom.team === 1, "horizontal five on row 11 wins");

// Both diagonals, in the corner and in the middle.
const mainDiagonal = FIR.winner(boardOf(["A1", "B2", "C3", "D4", "E5"].map((sq) => ({ sq, team: 0 }))));
assert(mainDiagonal && mainDiagonal.team === 0 && uniqueCells(mainDiagonal) === 5, "diagonal down-right from A1 wins");

const antiCorner = FIR.winner(boardOf(["K1", "J2", "I3", "H4", "G5"].map((sq) => ({ sq, team: 1 }))));
assert(antiCorner && antiCorner.team === 1 && uniqueCells(antiCorner) === 5, "diagonal down-left from K1 wins");

const mainMiddle = FIR.winner(boardOf(["C3", "D4", "E5", "F6", "G7"].map((sq) => ({ sq, team: 0 }))));
assert(mainMiddle && mainMiddle.team === 0, "middle diagonal down-right wins");

const antiMiddle = FIR.winner(boardOf(["C7", "D6", "E5", "F4", "G3"].map((sq) => ({ sq, team: 1 }))));
assert(antiMiddle && antiMiddle.team === 1, "middle diagonal down-left wins");

const farCorner = FIR.winner(boardOf(["G7", "H8", "I9", "J10", "K11"].map((sq) => ({ sq, team: 0 }))));
assert(farCorner && farCorner.team === 0, "diagonal into K11 wins");

// Broken lines, blockers, and the other colour do not count.
assert(FIR.winner(boardOf([
  { sq: "A3", team: 0 }, { sq: "B3", team: 0 }, { sq: "C3", team: 0 },
  { sq: "E3", team: 0 }, { sq: "F3", team: 0 }
])) === null, "a gap stops a horizontal line");

assert(FIR.winner(boardOf([
  { sq: "A4", team: 0 }, { sq: "B4", team: 0 }, { sq: "C4", team: 0 },
  { sq: "D4", team: 1 },
  { sq: "E4", team: 0 }, { sq: "F4", team: 0 }
])) === null, "an opponent stone breaks the line");

assert(FIR.winner(boardOf([
  { sq: "A5", team: 0 }, { sq: "B6", team: 0 }, { sq: "C7", team: 0 }, { sq: "D8", team: 0 }
])) === null, "diagonal four is not a win");

assert(FIR.winner(boardOf([
  { sq: "B1", team: 0 }, { sq: "B2", team: 1 }, { sq: "B3", team: 0 },
  { sq: "B4", team: 1 }, { sq: "B5", team: 0 }
])) === null, "alternating stones are not a win");

// Five still wins when both ends are blocked.
const blockedFive = FIR.winner(boardOf([
  { sq: "A8", team: 1 },
  { sq: "B8", team: 0 }, { sq: "C8", team: 0 }, { sq: "D8", team: 0 },
  { sq: "E8", team: 0 }, { sq: "F8", team: 0 },
  { sq: "G8", team: 1 }
]));
assert(blockedFive && blockedFive.team === 0, "five wins even when both ends are blocked");

// Open fours: both ends, one end, edges, both diagonals, vertical. Not closed, not a gap, not a win.
function fours(entries) {
  return FIR.openFours(boardOf(entries));
}

const bothEnds = fours(["C5", "D5", "E5", "F5"].map((sq) => ({ sq, team: 0 })));
assert(bothEnds.length === 1 && bothEnds[0].team === 0 && bothEnds[0].openEnds === 2, "open four with both ends free");

const oneEnd = fours([
  { sq: "B5", team: 1 },
  { sq: "C5", team: 0 }, { sq: "D5", team: 0 }, { sq: "E5", team: 0 }, { sq: "F5", team: 0 }
]);
assert(oneEnd.length === 1 && oneEnd[0].openEnds === 1, "open four with one end blocked by the opponent");

const edgeOpen = fours(["A1", "B1", "C1", "D1"].map((sq) => ({ sq, team: 0 })));
assert(edgeOpen.length === 1 && edgeOpen[0].openEnds === 1, "four on the left edge is open at E1");

const edgeClosed = fours([
  { sq: "A1", team: 0 }, { sq: "B1", team: 0 }, { sq: "C1", team: 0 }, { sq: "D1", team: 0 },
  { sq: "E1", team: 1 }
]);
assert(edgeClosed.length === 0, "four jammed against the edge and an opponent is not open");

const closed = fours([
  { sq: "B6", team: 1 },
  { sq: "C6", team: 0 }, { sq: "D6", team: 0 }, { sq: "E6", team: 0 }, { sq: "F6", team: 0 },
  { sq: "G6", team: 1 }
]);
assert(closed.length === 0, "closed four is not reported");

const verticalFour = fours(["H2", "H3", "H4", "H5"].map((sq) => ({ sq, team: 1 })));
assert(verticalFour.length === 1 && verticalFour[0].team === 1, "vertical open four");

const diagFour = fours(["C3", "D4", "E5", "F6"].map((sq) => ({ sq, team: 0 })));
assert(diagFour.length === 1 && diagFour[0].team === 0, "diagonal down-right open four");

const antiFour = fours(["C8", "D7", "E6", "F5"].map((sq) => ({ sq, team: 1 })));
assert(antiFour.length === 1 && antiFour[0].team === 1, "diagonal down-left open four");

const gapped = fours(["A9", "B9", "C9", "E9"].map((sq) => ({ sq, team: 0 })));
assert(gapped.length === 0, "a gap is not four in a row");

const winningNotFour = fours(["A10", "B10", "C10", "D10", "E10"].map((sq) => ({ sq, team: 0 })));
assert(winningNotFour.length === 0, "a winning five is not also an open four");
assert(FIR.winner(boardOf(["A10", "B10", "C10", "D10", "E10"].map((sq) => ({ sq, team: 0 })))) !== null, "that five still wins");

const twoTeams = fours([
  { sq: "A2", team: 0 }, { sq: "B2", team: 0 }, { sq: "C2", team: 0 }, { sq: "D2", team: 0 },
  { sq: "A7", team: 1 }, { sq: "B7", team: 1 }, { sq: "C7", team: 1 }, { sq: "D7", team: 1 }
]);
assert(twoTeams.length === 2 && new Set(twoTeams.map((run) => run.team)).size === 2, "both teams can have an open four");

// Coordinates.
for (let r = 0; r < 11; r++) {
  for (let c = 0; c < 11; c++) {
    const name = FIR.squareName(r, c);
    const parsed = FIR.parseMove(name);
    const lower = FIR.parseMove(name.toLowerCase());
    const spaced = FIR.parseMove(name.charAt(0) + " " + name.slice(1));
    assert(parsed && parsed.r === r && parsed.c === c, "parse " + name);
    assert(lower && lower.r === r && lower.c === c, "parse lower " + name);
    assert(spaced && spaced.r === r && spaced.c === c, "parse spaced " + name);
  }
}
["", " ", "A0", "A12", "A00", "L1", "C", "4", "AA1", "A1B", "C4C", "11A", "A-1", "K12"].forEach((bad) => {
  assert(FIR.parseMove(bad) === null, "reject " + JSON.stringify(bad));
});
assert(FIR.parseMove(null) === null, "reject null");
assert(FIR.parseMove("K11") && FIR.parseMove("K11").r === 10 && FIR.parseMove("K11").c === 10, "K11 is the last square");
assert(FIR.parseMove("A1") && FIR.parseMove("A1").r === 0 && FIR.parseMove("A1").c === 0, "A1 is the first square");

// Queue: teams alternate, numbers run 1..n, then the order wraps.
assert(FIR.queuePlayer(0, 30).team === 0 && FIR.queuePlayer(0, 30).number === 1, "first player is team 0 number 1");
assert(FIR.queuePlayer(1, 30).team === 1 && FIR.queuePlayer(1, 30).number === 1, "second player is team 1 number 1");
assert(FIR.queuePlayer(2, 30).team === 0 && FIR.queuePlayer(2, 30).number === 2, "third player is team 0 number 2");
assert(FIR.queuePlayer(59, 30).team === 1 && FIR.queuePlayer(59, 30).number === 30, "last player of a round of 30");
assert(FIR.queuePlayer(60, 30).team === 0 && FIR.queuePlayer(60, 30).number === 1, "the queue wraps to number 1");
assert(FIR.queuePlayer(8, 10).team === 0 && FIR.queuePlayer(8, 10).number === 5, "size 10, index 8 is team 0 number 5");

// The page itself stays self-contained.
assert(!html.includes("\u2014") && !html.includes("\u2013"), "no em or en dashes in the page");
assert(html.includes("Five in a Row"), "the wordmark is present");
assert(html.includes("Choose a game"), "the game picker is present");
assert(!new RegExp(["rummi", "kub"].join(""), "i").test(html), "the page never uses the commercial tile-game name");
const urls = html.match(/https?:\/\/[^"'\\\s)]+/g) || [];
urls.forEach((url) => {
  const allowed = url.startsWith("https://www.youtube-nocookie.com/embed/") || url.startsWith("http://www.w3.org/2000/svg");
  assert(allowed, "unexpected url " + url);
});
assert(urls.some((url) => url.startsWith("https://www.youtube-nocookie.com/embed/")), "youtube embed is present");
["googleapis", "google-analytics", "googletagmanager", "cdn.jsdelivr", "unpkg.com", "fontshare", "document.cookie"].forEach((needle) => {
  assert(!html.toLowerCase().includes(needle), "page does not mention " + needle);
});
assert((html.match(/localStorage\.(get|set)Item/g) || []).length === 2, "localStorage is only read and written once");
assert(html.includes('var STORE_KEY = "intergen.gamesPlayed"'), "games counter uses one namespaced key");
const songIds = ["S-s5u9lqTww", "uFR13Pml2N8", "lMo23OQzGOg", "q8dHcUd0RFs", "LXdBzOYKp1Y", "fApee9FyoUk", "uCgPtfNF8i8", "HEhfEyAgPv0"];
let cursor = 0;
songIds.forEach((id) => {
  const at = html.indexOf(id, cursor);
  assert(at > cursor, "song " + id + " is in order");
  cursor = at + id.length;
});
["Next song", "Start practice", "Point to ", "Pick your car!", "Start the game", "Print number sheet", "Vroom!", "Had a turn"].forEach((copy) => {
  assert(html.includes(copy), "copy includes " + copy);
});

if (names(bothEnds[0] || { cells: [] }) === "") {
  assert(false, "open four cells should be nameable");
}

console.log(passed + " passed, " + failed + " failed");
if (failed > 0) process.exit(1);

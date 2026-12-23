// Win checks for Tic-tac-toe and Rummy Tiles.
// Run: node intergen/test-games.mjs
import fs from "fs";
import vm from "vm";
import path from "path";
import { fileURLToPath } from "url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(dir, "index.html");
const html = fs.readFileSync(htmlPath, "utf8");

function loadPure(id, globalName) {
  const match = html.match(new RegExp('<script id="' + id + '">([\\s\\S]*?)<\\/script>'));
  if (!match) {
    console.error("Could not find " + id + " in index.html");
    process.exit(1);
  }
  const context = {};
  vm.runInNewContext(match[1], context);
  if (!context[globalName]) {
    console.error(globalName + " was not created");
    process.exit(1);
  }
  return context[globalName];
}

const TTT = loadPure("ttt-pure", "TTT");
const RUMMY = loadPure("rummy-pure", "RUMMY");

let passed = 0;
let failed = 0;

function assert(cond, message) {
  if (cond) passed += 1;
  else {
    failed += 1;
    console.error("FAIL: " + message);
  }
}

function tttBoard(rows) {
  const board = TTT.emptyBoard();
  rows.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (cell === "X") board[r][c] = 0;
      else if (cell === "O") board[r][c] = 1;
    });
  });
  return board;
}

function tile(colour, number, copy = 0) {
  return { id: colour + "-" + number + "-" + copy, colour, number, copy };
}

// Tic-tac-toe lines.
assert(TTT.winner(TTT.emptyBoard()) === null, "empty tic-tac-toe board has no winner");
assert(TTT.isDraw(TTT.emptyBoard()) === false, "empty board is not a draw");

const top = TTT.winner(tttBoard([
  ["X", "X", "X"],
  ["O", "O", ""],
  ["", "", ""]
]));
assert(top && top.team === 0 && top.name === "across the top", "X wins across the top");

const middle = TTT.winner(tttBoard([
  ["X", "", "O"],
  ["O", "O", "O"],
  ["X", "", "X"]
]));
assert(middle && middle.team === 1 && middle.name === "across the middle", "O wins across the middle");

const bottom = TTT.winner(tttBoard([
  ["O", "X", ""],
  ["O", "", "X"],
  ["X", "X", "X"]
]));
assert(bottom && bottom.team === 0 && bottom.name === "across the bottom", "X wins across the bottom");

const left = TTT.winner(tttBoard([
  ["O", "X", "X"],
  ["O", "", ""],
  ["O", "X", ""]
]));
assert(left && left.team === 1 && left.name === "down the left", "O wins down the left");

const downMid = TTT.winner(tttBoard([
  ["X", "O", ""],
  ["X", "O", ""],
  ["", "O", "X"]
]));
assert(downMid && downMid.team === 1 && downMid.name === "down the middle", "O wins down the middle");

const right = TTT.winner(tttBoard([
  ["O", "", "X"],
  ["O", "", "X"],
  ["", "", "X"]
]));
assert(right && right.team === 0 && right.name === "down the right", "X wins down the right");

const diag = TTT.winner(tttBoard([
  ["X", "O", ""],
  ["O", "X", ""],
  ["", "", "X"]
]));
assert(diag && diag.team === 0 && diag.name === "corner to corner", "X wins corner to corner");
assert(diag.cells.length === 3, "a winning line has three cells");

const anti = TTT.winner(tttBoard([
  ["O", "", "X"],
  ["", "X", "O"],
  ["X", "", "O"]
]));
assert(anti && anti.team === 0 && anti.name === "corner to corner", "X wins the other diagonal");

assert(TTT.winner(tttBoard([
  ["X", "O", "X"],
  ["X", "O", "O"],
  ["O", "X", "X"]
])) === null, "a full mixed board is not a line win");

assert(TTT.isDraw(tttBoard([
  ["X", "O", "X"],
  ["X", "O", "O"],
  ["O", "X", "X"]
])) === true, "a full board with no line is a draw");

assert(TTT.isDraw(tttBoard([
  ["X", "X", "X"],
  ["O", "O", "X"],
  ["O", "X", "O"]
])) === false, "a full board with a line is not a draw");

assert(TTT.winner(tttBoard([
  ["X", "X", ""],
  ["O", "O", ""],
  ["", "", ""]
])) === null, "two in a row is not a win");

assert(TTT.matchWinner([2, 2]) === null, "2-2 is not yet a match win");
assert(TTT.matchWinner([3, 1]) === 0, "first to 3 wins the match for team 0");
assert(TTT.matchWinner([2, 3]) === 1, "first to 3 wins the match for team 1");

// Deck and deal.
const deck = RUMMY.makeDeck();
assert(deck.length === 104, "the deck has 104 tiles");
assert(new Set(deck.map((item) => item.id)).size === 104, "every tile id is unique");
assert(deck.every((item) => item.number >= 1 && item.number <= 13), "tiles run from 1 to 13");
assert(new Set(deck.map((item) => item.colour)).size === 4, "there are 4 colours");
assert(RUMMY.COLOURS.map((c) => c.shape).join(",") === "circle,square,triangle,diamond", "each colour has its own shape");

const dealt = RUMMY.deal(deck);
assert(dealt.racks[0].length === 14 && dealt.racks[1].length === 14, "each team is dealt 14 tiles");
assert(dealt.bag.length === 76, "76 tiles remain in the bag");
assert(dealt.table.length === 0, "the table starts empty");

// Runs and groups.
assert(RUMMY.isRun([tile(2, 4), tile(2, 5), tile(2, 6)]) === true, "4 5 6 teal is a run");
assert(RUMMY.isRun([tile(0, 11), tile(0, 12), tile(0, 13), tile(0, 10)]) === true, "a four-tile run can be unsorted");
assert(RUMMY.isRun([tile(2, 4), tile(2, 5)]) === false, "two tiles are not a run");
assert(RUMMY.isRun([tile(2, 4), tile(2, 6), tile(2, 7)]) === false, "a gap is not a run");
assert(RUMMY.isRun([tile(2, 4), tile(1, 5), tile(2, 6)]) === false, "mixed colours are not a run");
assert(RUMMY.isRun([tile(2, 4), tile(2, 4, 1), tile(2, 5)]) === false, "a repeated number is not a run");
assert(RUMMY.isRun([tile(2, 12), tile(2, 13), tile(2, 1)]) === false, "runs do not wrap from 13 to 1");

assert(RUMMY.isGroup([tile(0, 9), tile(1, 9), tile(2, 9)]) === true, "three 9s of different colours make a group");
assert(RUMMY.isGroup([tile(0, 12), tile(1, 12), tile(2, 12), tile(3, 12)]) === true, "four 12s of different colours make a group");
assert(RUMMY.isGroup([tile(0, 9), tile(1, 9)]) === false, "two tiles are not a group");
assert(RUMMY.isGroup([tile(0, 9), tile(1, 9), tile(2, 8)]) === false, "mixed numbers are not a group");
assert(RUMMY.isGroup([tile(0, 9), tile(0, 9, 1), tile(1, 9)]) === false, "two tiles of the same colour are not a group");
assert(RUMMY.isGroup([tile(0, 9), tile(1, 9), tile(2, 9), tile(3, 9), tile(0, 9, 1)]) === false, "a group cannot have five tiles");

assert(RUMMY.isMeld([tile(2, 4), tile(2, 5), tile(2, 6)]) === true, "a run is a meld");
assert(RUMMY.isMeld([tile(0, 7), tile(1, 7), tile(3, 7)]) === true, "a group is a meld");
assert(RUMMY.isMeld([tile(0, 7), tile(1, 8), tile(3, 9)]) === false, "unrelated tiles are not a meld");
assert(RUMMY.tableIsValid([
  [tile(0, 3), tile(0, 4), tile(0, 5)],
  [tile(0, 12), tile(2, 12), tile(3, 12)]
]) === true, "a table of valid melds is accepted");
assert(RUMMY.tableIsValid([
  [tile(0, 3), tile(0, 4)]
]) === false, "an incomplete set is not a valid table");

// Add to meld.
const tealRun = [tile(2, 4), tile(2, 5), tile(2, 6)];
assert(RUMMY.canAdd(tealRun, tile(2, 7)) === true, "7 teal can join 4 5 6 teal");
assert(RUMMY.canAdd(tealRun, tile(2, 3)) === true, "3 teal can join 4 5 6 teal");
assert(RUMMY.canAdd(tealRun, tile(2, 8)) === false, "8 teal cannot skip onto 4 5 6 teal");
assert(RUMMY.canAdd(tealRun, tile(1, 7)) === false, "another colour cannot join a teal run");
const grown = RUMMY.addTile(tealRun, tile(2, 3));
assert(grown && grown.map((item) => item.number).join(",") === "3,4,5,6", "adding to a run keeps it in order");

const nines = [tile(0, 9), tile(1, 9), tile(2, 9)];
assert(RUMMY.canAdd(nines, tile(3, 9)) === true, "the fourth colour can join a group of three");
assert(RUMMY.canAdd(nines, tile(0, 9, 1)) === false, "a repeated colour cannot join a group");
assert(RUMMY.canAdd(nines, tile(3, 8)) === false, "a different number cannot join a group");
const four = RUMMY.addTile(nines, tile(3, 9));
assert(four && four.length === 4, "a group can grow to four");
assert(RUMMY.canAdd(four, tile(0, 9, 1)) === false, "a group of four cannot take another tile");

// Hints and rack totals.
const hintRack = [tile(2, 4), tile(2, 5), tile(2, 6), tile(0, 1), tile(1, 13)];
const hint = RUMMY.findHint(hintRack, []);
assert(hint && hint.kind === "run" && hint.text === "Hint: 4, 5, 6 teal make a run.", "hint names a run on the rack");

const groupHint = RUMMY.findHint([tile(0, 8), tile(1, 8), tile(3, 8), tile(2, 2)], []);
assert(groupHint && groupHint.kind === "group", "hint can name a group on the rack");

const addHint = RUMMY.findHint([tile(2, 7), tile(0, 1)], [tealRun]);
assert(addHint && addHint.kind === "add" && addHint.meldIndex === 0, "hint can name a tile that joins the table");

assert(RUMMY.findHint([tile(0, 1), tile(1, 4), tile(2, 8)], []) === null, "no hint when the rack has no play");
assert(RUMMY.rackTotal([tile(0, 4), tile(1, 5), tile(2, 6)]) === 15, "rack total adds the tile numbers");
assert(RUMMY.rackTotal([]) === 0, "an empty rack totals 0");

// End of game.
assert(RUMMY.endByEmptyRack([[], [tile(0, 1)]]).winner === 0, "empty Black rack wins");
assert(RUMMY.endByEmptyRack([[tile(0, 1)], []]).winner === 1, "empty White rack wins");
assert(RUMMY.endByEmptyRack([[tile(0, 1)], [tile(1, 2)]]) === null, "game continues while both racks have tiles");

const bagWin = RUMMY.endByBag([[tile(0, 2), tile(1, 3)], [tile(2, 9)]], []);
assert(bagWin && bagWin.winner === 0 && bagWin.reason === "bag", "when the bag is empty the lower rack total wins");
const bagLose = RUMMY.endByBag([[tile(0, 12)], [tile(1, 1), tile(2, 2)]], []);
assert(bagLose && bagLose.winner === 1, "White wins on the lower total");
const bagDraw = RUMMY.endByBag([[tile(0, 5)], [tile(1, 5)]], []);
assert(bagDraw && bagDraw.winner === null, "equal rack totals are a draw when the bag is empty");
assert(RUMMY.endByBag([[tile(0, 1)], [tile(1, 2)]], [tile(3, 3)]) === null, "a bag with tiles left does not end the game");

assert(!new RegExp(["rummi", "kub"].join(""), "i").test(html), "the page never uses the commercial tile-game name");
assert(html.includes("Show a hint"), "the hint button copy is present");
assert(html.includes("Best of 5"), "tic-tac-toe match copy is present");
assert(html.includes("How to play"), "rummy how to play copy is present");
assert(html.includes("You have not played a tile"), "done without a play shows a clear message");
assert(html.includes("same colour, in order"), "rummy rules still use colour wording");
assert(!html.includes('id: "theme-festive"') && !html.includes("theme-festive\", label"), "regular play has no colour theme picker");
assert(html.includes("then Red and Green"), "Christmas Commons still uses Red and Green");

console.log(passed + " passed, " + failed + " failed");
if (failed > 0) process.exit(1);

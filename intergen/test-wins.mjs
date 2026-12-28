// Rule checks for New Year's Eve Games Day.
// Run: node intergen/test-wins.mjs
import fs from "fs";
import vm from "vm";
import path from "path";
import { fileURLToPath } from "url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const rules = fs.readFileSync(path.join(dir, "rules.js"), "utf8");
const context = { globalThis: {} };
vm.runInNewContext(rules, context);
const RULES = context.globalThis.GAMESDAY_RULES;
if (!RULES) {
  console.error("RULES rules were not created");
  process.exit(1);
}

let passed = 0;
let failed = 0;
function assert(cond, message) {
  if (cond) passed += 1;
  else {
    failed += 1;
    console.error("FAIL: " + message);
  }
}

const rowWin = ["red", "red", "red", "", "", "", "", "", ""];
assert(RULES.tttWinner(rowWin).team === "red", "tic-tac-toe row win");
const diag = ["green", "", "", "", "green", "", "", "", "green"];
assert(RULES.tttWinner(diag).team === "green", "tic-tac-toe diagonal win");
assert(RULES.tttWinner(["red", "green", "red", "green", "red", "green", "green", "red", "green"]) === null, "tic-tac-toe full board with no line is not a win");
assert(RULES.tttDraw(["red", "green", "red", "green", "red", "green", "green", "red", "green"]), "tic-tac-toe draw");
assert(!RULES.tttDraw(rowWin), "a win is not a draw");

function empty() {
  return Array.from({ length: 6 }, () => Array(7).fill(""));
}
const horiz = empty();
horiz[5] = ["red", "red", "red", "red", "", "", ""];
assert(RULES.connectWinner(horiz).team === "red", "connect four horizontal win");
const vert = empty();
for (let r = 2; r < 6; r++) vert[r][3] = "green";
assert(RULES.connectWinner(vert).team === "green", "connect four vertical win");
const diagUp = empty();
diagUp[5][0] = "red";
diagUp[4][1] = "red";
diagUp[3][2] = "red";
diagUp[2][3] = "red";
assert(RULES.connectWinner(diagUp).team === "red", "connect four diagonal win");
assert(RULES.connectWinner(empty()) === null, "empty connect four board has no winner");
assert(RULES.connectDropRow(empty(), 0) === 5, "first disc lands on the bottom row");
const stacked = empty();
stacked[5][2] = "red";
assert(RULES.connectDropRow(stacked, 2) === 4, "next disc stacks above");

assert(RULES.matchOver({ red: 2, green: 0 }, 2) === "red", "best of three ends at two wins");
assert(RULES.matchOver({ red: 1, green: 1 }, 2) === null, "best of three continues at one each");
assert(RULES.higherScore({ red: 4, green: 2 }) === "red", "higher score wins");
assert(RULES.higherScore({ red: 3, green: 3 }) === "draw", "equal scores draw");

console.log(passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);

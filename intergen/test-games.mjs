// Page checks for Christmas Commons Games Day.
// Run: node intergen/test-games.mjs
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const js = fs.readFileSync(path.join(dir, "games.js"), "utf8");
const css = fs.readFileSync(path.join(dir, "games.css"), "utf8");
const credits = fs.readFileSync(path.join(dir, "CREDITS.md"), "utf8");

let passed = 0;
let failed = 0;
function assert(cond, message) {
  if (cond) passed += 1;
  else {
    failed += 1;
    console.error("FAIL: " + message);
  }
}

assert(html.includes("games.js") && html.includes("games.css") && html.includes("rules.js"), "the page loads the Games Day scripts");
assert(html.includes('lang="en-GB"'), "the page is British English");
assert(!/Five in a Row|Rummy Tiles|Regular play|Christmas Commons Five/.test(html + js), "old games and modes are not in the live page");
assert(!/theme-festive|colour picker|color picker/i.test(html + js), "there is no theme or colour picker");

const order = ["Tic-tac-toe", "Memory match", "Spot the difference", "Guess the sound", "Connect Four", "Picture reveal", "Then and Now"];
let last = -1;
order.forEach((name) => {
  const at = js.indexOf('"' + name + '"');
  assert(at > last, name + " is on the menu in order");
  last = at;
});
assert(js.includes("Christmas Commons ") && js.includes("Games Day") && js.includes("31 December 2026"), "the menu title and date are present");
assert(js.includes("team's turn") && js.includes('teamName(game.turn)'), "turn banners name the team");
assert(js.includes("How to play:"), "each game has a How to play strip");
assert(js.includes("Red team wins") || js.includes('teamName(result) + " team wins"'), "the winner screen names the team");
assert(js.includes("It's a draw") && js.includes("Play again"), "draw and Play again are present");
assert(js.includes("Show all"), "spot the difference has Show all");
assert(js.includes("Undo"), "tic-tac-toe and Connect Four have Undo");
assert(css.includes("#f5efe3") && css.includes("#1f4a33") && css.includes("#9e2330") && css.includes("#b08d4a"), "the Games Day colours are present");
assert(css.includes("Lora") && css.includes("Merriweather Sans"), "the approved fonts are used");
assert(css.includes("font-size: 28px") && css.includes("font-size: 42px"), "banner and body sizes match the brief");

const images = [
  "bangkit", "hdbtree", "tingkat", "trishaw", "starlantern", "kopi", "kopipull2", "rooster", "zincroof",
  "bell", "churchbell", "shophouse-xmas", "shophouse-xmas-b", "orchard", "hawker", "kampung",
  "rediffusion", "rotary", "mobile", "smartphone", "lamp", "led", "abacus", "calculator",
  "lunchbox", "taxi", "typewriter", "laptop", "handfan", "electricfan", "train", "bird", "clock"
];
images.forEach((name) => {
  const file = path.join(dir, "img", name + ".jpg");
  assert(fs.existsSync(file), name + ".jpg exists");
  if (fs.existsSync(file)) assert(fs.statSync(file).size <= 250000, name + ".jpg is under 250 KB");
});

["kopi", "rooster", "rain", "church", "bell", "train", "bird", "clock"].forEach((name) => {
  const file = path.join(dir, "sounds", name + ".mp3");
  assert(fs.existsSync(file), name + ".mp3 exists");
  if (fs.existsSync(file)) assert(fs.statSync(file).size <= 150000, name + ".mp3 is under 150 KB");
  assert(credits.includes(name + ".mp3"), name + " is listed in CREDITS.md");
});

assert(fs.existsSync(path.join(dir, "fonts", "Lora.ttf")), "Lora is bundled");
assert(fs.existsSync(path.join(dir, "fonts", "MerriweatherSans.ttf")), "Merriweather Sans is bundled");
assert(!fs.existsSync(path.join(dir, "design")), "the design folder is not shipped in the app");

console.log(passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);

// Page checks for New Year's Eve Games Day.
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
assert(html.includes("New Year's Eve Games Day"), "the page title is New Year's Eve Games Day");
assert(!/Five in a Row|Rummy Tiles|Regular play|Christmas Commons Five/.test(html + js), "old games and modes are not in the live page");
assert(!/theme-festive|colour picker|color picker/i.test(html + js), "there is no theme or colour picker");
assert(!/christmas|xmas|holly|snow|jingle|santa/i.test(html + js + css), "Christmas wording and motifs are gone from the live page");
assert(!fs.existsSync(path.join(dir, "sw.js")) && !fs.existsSync(path.join(dir, "manifest.json")) && !html.includes("serviceWorker"), "there is no service worker or manifest");

const menuBlock = js.slice(js.indexOf("function renderMenu"), js.indexOf("function warmIcon"));
const order = ["Chair exercise warm-up", "Tic-tac-toe", "Connect Four", "Memory match", "Then and Now", "Spot the difference", "Guess the sound", "Picture reveal"];
let last = -1;
order.forEach((name) => {
  const at = menuBlock.indexOf('"' + name + '"');
  assert(at > last, name + " is on the menu in order");
  last = at;
});
assert(menuBlock.includes("Group warm-up"), "tic-tac-toe and Connect Four are labelled as group warm-up games");
assert(js.includes("New Year's Eve Games Day") && js.includes("Welcoming 2027 together") && js.includes("31 December 2026"), "the menu title, subtitle and date are present");
assert(js.includes("Well played!") && js.includes("Happy New Year 2027"), "the end screen gives warm praise and the New Year send-off");
assert(!js.includes("team's turn") && !js.includes("Red team") && !js.includes("Green team") && !js.includes("scorePanel"), "team turns and team scores are gone");
assert(js.includes("How to play:"), "each game has a How to play strip");
assert(js.includes("Try another one") && !js.includes("ch.wrong"), "a wrong answer gets a gentle try again, with no red cross");
assert(js.includes('"Easy"') && js.includes('"Medium"') && js.includes('"Difficult"') && js.includes('chosenLevel = "easy"'), "the five games offer Easy, Medium and Difficult, with Easy preselected");
assert(js.includes('function levelTitle') && js.includes('name + " (" + LEVELS[game.level].label + ")"'), "a game in play shows its level in brackets after the name");
assert(js.includes('banner(titles[kind], "Choose a level")'), "the level picker keeps the plain game name");
assert(js.includes("Next player") && js.includes("Play again"), "Next player and Play again are present");
assert(js.includes("Show all"), "spot the difference has Show all");
assert(js.includes("Show answer"), "difficult picture reveal has Show answer");
assert(js.includes("Undo"), "tic-tac-toe and Connect Four have Undo");
assert(js.includes("Next song") && js.includes("needs Wi-Fi") && js.includes("of \" + whole + \" minutes"), "the warm-up has Next song, a running total, and an offline message");
assert(css.includes("#f6f1e6") && css.includes("#1a2c4e") && css.includes("#b08d4a") && css.includes("#9e2330"), "the New Year colours and team red are present");
assert(css.includes("Lora") && css.includes("Merriweather Sans"), "the approved fonts are used");
assert(css.includes("font-size: 28px") && css.includes("font-size: 42px"), "banner and body sizes match the brief");

const images = [
  "bangkit", "ondeh", "pineapple", "tingkat", "trishaw", "kopi", "kopipull2", "rooster", "zincroof",
  "bell", "churchbell", "shophouse", "shophouse-b", "marinabay", "voiddeck", "hawker", "kampung",
  "rediffusion", "rotary", "mobile", "smartphone", "lamp", "led", "abacus", "calculator",
  "lunchbox", "taxi", "typewriter", "laptop", "handfan", "electricfan", "train", "bird", "clock"
];
images.forEach((name) => {
  const file = path.join(dir, "img", name + ".jpg");
  assert(fs.existsSync(file), name + ".jpg exists");
  if (fs.existsSync(file)) assert(fs.statSync(file).size <= 250000, name + ".jpg is under 250 KB");
});
["hdbtree", "starlantern", "orchard", "shophouse-xmas", "shophouse-xmas-b"].forEach((name) => {
  assert(!fs.existsSync(path.join(dir, "img", name + ".jpg")), name + " is no longer shipped");
  assert(!js.includes(name), name + " is not referenced by the games");
});

const soundPics = [...js.matchAll(/pic: "([^"]+)"/g)].map((match) => match[1]);
assert(soundPics.length === 8, "each of the 8 sounds names its picture");
soundPics.forEach((pic) => {
  assert(images.includes(pic), pic + " is a shipped Guess the sound picture");
  assert(fs.existsSync(path.join(dir, "img", pic + ".jpg")), pic + ".jpg exists for a sound choice");
});
assert(js.includes("choices: 2") && js.includes("choices: 4") && js.includes("tiles: 8") && js.includes("pairs: 4"), "levels change the number of pairs, choices, differences and tiles");

["kopi", "rooster", "rain", "church", "bell", "train", "bird", "clock"].forEach((name) => {
  const file = path.join(dir, "sounds", name + ".mp3");
  assert(fs.existsSync(file), name + ".mp3 exists");
  if (fs.existsSync(file)) assert(fs.statSync(file).size <= 150000, name + ".mp3 is under 150 KB");
  assert(credits.includes(name + ".mp3"), name + " is listed in CREDITS.md");
});

["StPgOXnUhUg", "9DwKlVmHSZQ", "UIrhrdQL1wM", "GRmBXODw2xU", "HpPtnDbGBVg"].forEach((id) => {
  assert(js.includes(id), id + " is in the warm-up list");
  assert(credits.includes(id), id + " is listed in CREDITS.md");
});

assert(fs.existsSync(path.join(dir, "fonts", "Lora.ttf")), "Lora is bundled");
assert(fs.existsSync(path.join(dir, "fonts", "MerriweatherSans.ttf")), "Merriweather Sans is bundled");
assert(!fs.existsSync(path.join(dir, "design")), "the design folder is not shipped in the app");
assert(js.includes("function freshOrder") && js.includes("sessionStorage"), "Play again remembers the last set and reshuffles");
assert(js.includes("nye-memory-") && js.includes("nye-sound-") && js.includes("nye-reveal-") && js.includes("nye-spot"), "memory, sound, reveal and spot remember the previous round");
assert(js.includes("nye-then-0-left-") && js.includes("nye-then-1-right-"), "Then and Now remembers each round separately");
assert(css.includes("100dvh") && css.includes("@media (max-width: 700px)"), "boards size from the viewport and phones can scroll");

console.log(passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);

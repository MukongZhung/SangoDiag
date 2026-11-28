// The app must parse on Chrome 61+ (older Android phones). Newer syntax makes the whole
// module fail to load, so the app would "load forever". See README > If the app keeps loading.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const files = ["../sw.js", ...readdirSync(new URL("../js/", import.meta.url)).filter((f) => f.endsWith(".js") && f !== "data.js").map((f) => `../js/${f}`)];
const RULES = [
  [/\?\?/, "?? (Chrome 80)"],
  [/\?\.[A-Za-z_$[(]/, "?. optional chaining (Chrome 80)"],
  [/\|\|=|&&=/, "||= or &&= (Chrome 85)"],
  [/catch\s*\{/, "catch without (e) (Chrome 66)"],
  [/\.replaceAll\(/, "replaceAll (Chrome 85)"],
  [/\.flat(Map)?\(/, "flat/flatMap (Chrome 69)"],
  [/Object\.fromEntries/, "Object.fromEntries (Chrome 73)"],
];

test("no syntax newer than Chrome 61 in the app files", () => {
  for (const f of files) {
    // strip line comments and strings, so prose like "a ?? b" in a comment does not count
    const src = readFileSync(new URL(f, import.meta.url), "utf8")
      .replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, '""');
    for (const [re, what] of RULES) assert.ok(!re.test(src), `${f} uses ${what}`);
  }
});

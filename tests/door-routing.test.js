const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync("index.html", "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length, 1, "Door has one inline script");
const inline = scripts[0][1];

function element() {
  return {
    children: [], dataset: {}, classList: { add() {} },
    appendChild(child) { this.children.push(child); return child; },
    append(...children) { this.children.push(...children); },
    replaceChildren() { this.children = []; },
    addEventListener() {}, hasAttribute() { return false; },
    textContent: "", value: "", innerHTML: "", className: ""
  };
}
const elements = new Map();
const document = {
  scripts: [{ hasAttribute() { return false; }, textContent: inline }],
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, element());
    return elements.get(id);
  },
  createElement() { return element(); },
  createTextNode(text) { return { textContent: text }; },
  querySelectorAll() { return []; }
};
const context = { document };
vm.runInNewContext(inline + "\nglobalThis.__test = { LANES, exactRecord, renderLookup };", context, { timeout: 1000 });
const { LANES, exactRecord, renderLookup } = context.__test;

function only(term, expected) {
  const result = exactRecord(term);
  assert.ok(result, term + " must resolve");
  assert.equal(result.name, expected, term);
}
only("cloud classification", "tru-cloud");
only("cirrus", "tru-cloud");
only("square lashing", "tru-lashing");
only("diagonal lashing", "tru-lashing");
only("seed storage", "tru-seed");
only("seed viability", "tru-seed");

assert.equal(LANES.length, 6, "three new lanes are added to the existing fixed directory");
assert.equal(new Set(LANES.map(lane => lane.name)).size, LANES.length, "lane names remain unique");

const gaps = [
  "cloud forecast",
  "storm prediction",
  "lashing load rating",
  "square lashing certification",
  "seed planting",
  "seed growing",
  "seed germination",
  "guaranteed viability",
  "unpacked subject",
  "cloud forecast tomorrow"
];
for (const term of gaps) {
  assert.equal(exactRecord(term), null, term + " must not fuzzy-match a lane");
  document.getElementById("query").value = term;
  renderLookup();
  const gap = document.getElementById("lookup-result").children[0];
  assert.equal(gap.textContent, "not packed", term + " must render the GAP response");
}
document.getElementById("query").value = "";
renderLookup();
assert.equal(document.getElementById("lookup-status").textContent, "Enter a lookup term.");
console.log("PASS: 6 exact positive routes, 10 GAP routes render not packed, unique directory, empty lookup behavior");

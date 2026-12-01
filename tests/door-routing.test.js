const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync("index.html", "utf8");
const scripts = [...html.matchAll(/<script>([\\s\\S]*?)<\\/script>/g)];
assert.ok(scripts.length, "Door page script exists");
const elements = new Map();
const document = {
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, { innerHTML: "", value: "", onclick: null, onkeydown: null });
    return elements.get(id);
  }
};
const context = { document };
vm.runInNewContext(scripts[scripts.length - 1][1], context, { timeout: 1000 });

function names(query) {
  return Array.from(context.hits(query), item => item.n);
}
function only(query, expected) {
  assert.deepEqual(names(query), [expected], query);
}
only("cirrus", "Cloud");
only("cloud classification", "Cloud");
only("square lashing", "Lashing");
only("diagonal lashing", "Lashing");
only("seed viability", "Seed");
only("seed storage conditions", "Seed");

for (const query of [
  "cloud forecast",
  "cumulonimbus storm prediction",
  "lashing load rating",
  "square lashing engineered rigging",
  "round lashing certification",
  "seed planting advice",
  "seed growing advice",
  "seed guaranteed germination",
  "seed germination",
  "unpacked subject"
]) {
  assert.deepEqual(names(query), [], query + " must remain GAP");
}

assert.ok(elements.get("out").innerHTML.includes("Not packed") === false,
  "initial empty query still shows the existing directory, not a GAP");
console.log("PASS: 6 positive routes, 10 excluded/unknown GAP cases, empty-query behavior");

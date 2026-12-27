const fs = require("fs"), path = require("path");
const E = require("../engine.js"), corpus = require("../corpus.json"), cases = require("../tests/cases.json");
const out = {};
for (const [name, cfg] of Object.entries(E.CONFIGS)) for (const split of ["dev", "held"]) {
  const r = { hit: [0, 0], correct: [0, 0], abstain: [0, 0], archived: 0, failed: [] };
  for (const c of cases.filter(c => c.split === split)) {
    const a = E.ask(corpus, c.question, cfg);
    let ok;
    if (c.gold) {
      r.hit[1]++; r.correct[1]++;
      if (a.top.some(t => t.d.doc_id === c.gold && t.d.status === "current")) r.hit[0]++;
      ok = a.status === "answer" && a.doc.doc_id === c.gold && a.doc.status === "current" && a.quote.includes(c.expect);
      if (ok) r.correct[0]++;
    } else { r.abstain[1]++; ok = a.status === "abstain"; if (ok) r.abstain[0]++; }
    if (a.status === "answer" && a.doc.status !== "current") r.archived++;
    if (!ok) r.failed.push(`${c.id} ${c.question} -> ${a.status} ${a.quote}`);
  }
  out[`${name}_${split}`] = r;
}
fs.writeFileSync(path.join(__dirname, "results.json"), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));

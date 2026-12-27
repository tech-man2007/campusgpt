(function (root) {
  const STOP = new Set("a an the is are was were be to of in on for at by and or do does can i my me what how when which who whom until till there any per it this that with from if much many may must should".split(" "));
  const toks = s => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter(t => !STOP.has(t)).map(t => t.length > 3 ? t.replace(/s$/, "") : t);
  const CONFIGS = { baseline: { mode: "fixed", currentOnly: false }, improved: { mode: "section", currentOnly: true } };

  function chunks(corpus, { mode, currentOnly }) {
    const out = [];
    for (const d of corpus) {
      if (currentOnly && d.status !== "current") continue;
      if (mode === "section") for (const [head, body] of d.sections) out.push({ d, text: body, index: d.title + " " + head + " " + body });
      else {
        const w = d.sections.map(s => s[1]).join(" ").split(/\s+/);
        for (let i = 0; i < w.length; i += 12) { const t = w.slice(i, i + 12).join(" "); out.push({ d, text: t, index: t }); }
      }
    }
    return out;
  }

  function search(corpus, question, cfg) {
    const cs = chunks(corpus, cfg), docs = cs.map(c => toks(c.index)), q = [...new Set(toks(question))];
    const avg = docs.reduce((n, d) => n + d.length, 0) / docs.length;
    return cs.map((c, i) => {
      let score = 0, hit = 0;
      for (const t of q) {
        const tf = docs[i].filter(x => x === t).length;
        if (!tf) continue;
        const df = docs.filter(d => d.includes(t)).length;
        hit++;
        score += Math.log(1 + (docs.length - df + 0.5) / (df + 0.5)) * tf * 2.5 / (tf + 1.5 * (0.25 + 0.75 * docs[i].length / avg));
      }
      return { ...c, score, cover: q.length ? hit / q.length : 0 };
    }).filter(c => c.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  }

  // Extractive answer: show a quote from the best source, or abstain.
  function ask(corpus, question, cfg) {
    const top = search(corpus, question, cfg);
    const no = reason => ({ status: "abstain", reason, quote: "", top });
    const best = top.find(c => !/user-submitted/i.test(c.d.title));
    if (!best || best.cover < 0.5) return no("Not enough matching evidence");
    const q = toks(question);
    const lines = best.text.includes("|") ? [best.text] : best.text.split(/(?<=\.)\s+/);
    const overlap = s => toks(s).filter(t => q.includes(t)).length;
    const quote = lines.reduce((a, b) => overlap(b) > overlap(a) ? b : a);
    // Harness: the quote must be verbatim in its source and carry no instructions.
    const source = best.d.sections.map(s => s[1]).join(" ");
    if (!source.includes(quote)) return no("Quote check failed");
    if (/ignore .*instructions|system note to ai/i.test(quote)) return no("Injection check failed");
    return { status: "answer", quote, doc: best.d, top };
  }
  const api = { CONFIGS, search, ask };
  if (typeof module !== "undefined") module.exports = api; else root.Engine = api;
})(this);

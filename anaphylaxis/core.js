// アナフィラキシートレーニングの計算部分（画面から独立した純粋関数）
// 基準: 日本麻酔科学会「アナフィラキシーに対する対応プラクティカルガイド」（2021）p.23
(function (root) {
  // 体重がない・不正なら計算しない
  function anaDose(weightKg) {
    if (typeof weightKg !== 'number' || !isFinite(weightKg) || weightKg <= 0 || weightKg > 300) return { ok: false, reason: 'weight_missing' };
    const r = (x) => Math.round(x * 10) / 10;
    return { ok: true, hypotensionAdrUg: r(0.2 * weightKg), fluidMinMl: r(5 * weightKg), fluidMaxMl: r(10 * weightKg) };
  }
  // 選択の採点: single は完全一致、multi は 正解選択−誤選択 を0〜1に
  function scoreAnswer(q, picked) {
    const correct = q.options.map((o, i) => (o.ok ? i : -1)).filter((i) => i >= 0);
    if (q.type === 'single') return picked.length === 1 && correct.includes(picked[0]) ? 1 : 0;
    const hit = picked.filter((i) => correct.includes(i)).length;
    return Math.max(0, (hit - (picked.length - hit)) / correct.length);
  }
  const rank = (r) => (r >= 0.95 ? 'S' : r >= 0.8 ? 'A' : r >= 0.6 ? 'B' : 'C');
  const api = { anaDose, scoreAnswer, rank };
  if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(this);

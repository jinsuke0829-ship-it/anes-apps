// 局所麻酔薬中毒トレーニングの計算部分（画面から独立した純粋関数）
// 基準: 日本麻酔科学会「局所麻酔薬中毒への対応プラクティカルガイド」2017年6月（p.6 IV-C, p.11）
(function (root) {
  const LIPID = {
    source: '日本麻酔科学会 局所麻酔薬中毒への対応プラクティカルガイド 2017',
    bolusPerKg: 1.5,          // 1.5 mL/kg を約1分かけて
    infusionPerKgMin: 0.25,   // 0.25 mL/kg/分で持続開始
    escalatedPerKgMin: 0.5,   // 5分後に改善なければ2倍
    maxBoluses: 3,            // ボーラスは3回が限度
    continueAfterStableMin: 10, // 循環安定後もさらに10分継続
    upperLimitPerKg: 12       // 最大投与量の目安 12 mL/kg
  };

  // 体重がない・不正なら計算しない（通さず止める）
  function lipidDose(weightKg) {
    if (typeof weightKg !== 'number' || !isFinite(weightKg) || weightKg <= 0 || weightKg > 300) {
      return { ok: false, reason: 'weight_missing' };
    }
    const r = (x) => Math.round(x * 10) / 10;
    return {
      ok: true,
      bolusMl: r(LIPID.bolusPerKg * weightKg),
      infusionMlPerMin: r(LIPID.infusionPerKgMin * weightKg),
      escalatedMlPerMin: r(LIPID.escalatedPerKgMin * weightKg),
      upperLimitMl: r(LIPID.upperLimitPerKg * weightKg)
    };
  }

  // 選択の採点: single は完全一致、multi は 正解選択−誤選択 を0〜1に
  function scoreAnswer(q, picked) {
    const correct = q.options.map((o, i) => (o.ok ? i : -1)).filter((i) => i >= 0);
    if (q.type === 'single') return picked.length === 1 && correct.includes(picked[0]) ? 1 : 0;
    const hit = picked.filter((i) => correct.includes(i)).length;
    const miss = picked.length - hit;
    return Math.max(0, (hit - miss) / correct.length);
  }

  function rank(ratio) {
    return ratio >= 0.95 ? 'S' : ratio >= 0.8 ? 'A' : ratio >= 0.6 ? 'B' : 'C';
  }

  const api = { LIPID, lipidDose, scoreAnswer, rank };
  if (typeof module !== 'undefined') module.exports = api; else root.LASTCore = api;
})(this);

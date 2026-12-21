// 悪性高熱症トレーニングの計算部分（画面から独立した純粋関数）
// 基準: 日本麻酔科学会「悪性高熱症管理ガイドライン 2025」（p.6 MHに実施すべき事項, p.7 図2）
(function (root) {
  const DANT = {
    source: '日本麻酔科学会 悪性高熱症管理ガイドライン 2025',
    mgPerVial: 20,            // 1瓶 20 mg
    waterPerVialMl: 60,       // 注射用蒸留水 60 mL で溶解
    initialMinPerKg: 1.0,     // 少なくとも 1.0 mg/kg（実体重）を10分程度で
    initialPerKg: 2.0,        // できれば 2.0 mg/kg を10分程度で
    reassessMin: 10,          // 10分おきに評価し、初回と同量を追加
    maxPerKg: 7.0,            // 添付文書の最大量 7.0 mg/kg
    salineMinPerKg: 50,       // 冷却生理食塩水 最大 50〜60 mL/kg
    salineMaxPerKg: 60,
    urinePerKgH: 1.0,         // 尿量 1.0 mL/kg/時を目安
    stopCoolingC: 38          // 38℃以下で全身冷却を中止
  };

  // 体重がない・不正なら計算しない（通さず止める）
  function mhDose(weightKg) {
    if (typeof weightKg !== 'number' || !isFinite(weightKg) || weightKg <= 0 || weightKg > 300) {
      return { ok: false, reason: 'weight_missing' };
    }
    const r = (x) => Math.round(x * 10) / 10;
    const vials = (mg) => Math.ceil(mg / DANT.mgPerVial - 1e-9);
    const initialMg = r(DANT.initialPerKg * weightKg);
    const minMg = r(DANT.initialMinPerKg * weightKg);
    const maxMg = r(DANT.maxPerKg * weightKg);
    return {
      ok: true,
      initialMg, initialVials: vials(initialMg), initialWaterMl: vials(initialMg) * DANT.waterPerVialMl,
      minMg, minVials: vials(minMg),
      maxMg, maxVials: vials(maxMg),
      salineMinMl: r(DANT.salineMinPerKg * weightKg), salineMaxMl: r(DANT.salineMaxPerKg * weightKg),
      urineMlPerH: r(DANT.urinePerKgH * weightKg)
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

  const api = { DANT, mhDose, scoreAnswer, rank };
  if (typeof module !== 'undefined') module.exports = api; else root.MHCore = api;
})(this);

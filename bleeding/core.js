// 危機的出血トレーニングの計算部分（画面から独立した純粋関数）
// 基準: 日本麻酔科学会・日本輸血・細胞治療学会「危機的出血への対応ガイドライン」（2025年4月改訂）p.4、
//       同「対応フローチャート」の《緊急時の適合血の選択》
(function (root) {
  const CB = {
    source: '危機的出血への対応ガイドライン（2025年4月改訂）',
    fibInitialMgPerKg: 50,       // 乾燥人フィブリノゲン製剤 初回投与の目安 50 mg/kg 程度（p.4）
    cryoMinMlPerKg: 3,           // クリオプレシピテート 3〜5バッグ（3〜4 mL/kg）程度から開始（p.4）
    cryoMaxMlPerKg: 4,
    pltKeepPerUL: 50000          // 血小板数 5万/µL 以上を維持（p.3）
  };
  // 《緊急時の適合血の選択》（フローチャート）。左ほど優先
  const COMPAT = {
    A:  { rbc: ['A', 'O'],           ffpPc: ['A', 'AB', 'B'] },
    B:  { rbc: ['B', 'O'],           ffpPc: ['B', 'AB', 'A'] },
    AB: { rbc: ['AB', 'A=B', 'O'],   ffpPc: ['AB', 'A=B'] },
    O:  { rbc: ['O'],                ffpPc: ['全型適合'] },
    不明: { rbc: ['O'],              ffpPc: ['AB'] }
  };
  const num = (x, lo, hi) => typeof x === 'number' && isFinite(x) && x > lo && x <= hi;

  // 体重から量を出す。体重がない・不正なら計算しない
  function fibDose(weightKg) {
    if (!num(weightKg, 0, 300)) return { ok: false, reason: 'weight_missing' };
    const r = (x) => Math.round(x * 10) / 10;
    return {
      ok: true,
      fibG: r(CB.fibInitialMgPerKg * weightKg / 1000),
      cryoMinMl: r(CB.cryoMinMlPerKg * weightKg),
      cryoMaxMl: r(CB.cryoMaxMlPerKg * weightKg)
    };
  }
  // 患者の血液型から、使える製剤の型を優先順に返す。表にない型は止める
  function compatible(type) {
    const c = COMPAT[type];
    return c ? { ok: true, rbc: c.rbc.slice(), ffpPc: c.ffpPc.slice() } : { ok: false, reason: 'unknown_type' };
  }
  // SI（ショックインデックス）＝心拍数÷収縮期血圧（モニター表示用）
  function shockIndex(hr, sbp) {
    if (!num(hr, 0, 300) || !num(sbp, 0, 300)) return { ok: false, reason: 'vitals_missing' };
    return { ok: true, si: Math.round(hr / sbp * 10) / 10 };
  }

  function scoreAnswer(q, picked) {
    const correct = q.options.map((o, i) => (o.ok ? i : -1)).filter((i) => i >= 0);
    if (q.type === 'single') return picked.length === 1 && correct.includes(picked[0]) ? 1 : 0;
    const hit = picked.filter((i) => correct.includes(i)).length;
    const miss = picked.length - hit;
    return Math.max(0, (hit - miss) / correct.length);
  }
  function rank(ratio) { return ratio >= 0.95 ? 'S' : ratio >= 0.8 ? 'A' : ratio >= 0.6 ? 'B' : 'C'; }

  const api = { CB, COMPAT, fibDose, compatible, shockIndex, scoreAnswer, rank };
  if (typeof module !== 'undefined') module.exports = api; else root.CBCore = api;
})(this);

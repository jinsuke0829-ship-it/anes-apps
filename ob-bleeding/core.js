// 産科危機的出血トレーニングの計算部分（画面から独立した純粋関数）
// 基準: 「産科危機的出血への対応指針 2022」（2022年1月改訂）p.1 フローチャート, p.2 本文
(function (root) {
  const OB = {
    source: '産科危機的出血への対応指針 2022',
    siPph: 1.0,             // SI 1以上：分娩後異常出血として対応（p.1）
    siCritical: 1.5,        // SI 1.5以上：産科危機的出血の宣言基準（p.1, p.2）
    dicScoreCritical: 8,    // 産科DICスコア8点以上（p.1, p.2, p.3）
    fibCritical: 150,       // フィブリノゲン150 mg/dL未満（p.1, p.2）
    tranexamicG: 1,         // トラネキサム酸 1 g ボーラス（体重によらない固定量, p.2）
    siBloodLoss: [[1, 1.5], [1.5, 2.5]] // 妊婦の SI 1 ≒ 約1.5 L、SI 1.5 ≒ 約2.5 L（p.1）。間は補間しない
  };
  const num = (x, lo, hi) => typeof x === 'number' && isFinite(x) && x > lo && x <= hi;

  // SI（ショックインデックス）＝心拍数÷収縮期血圧。値がない・不正なら計算しない
  function shockIndex(hr, sbp) {
    if (!num(hr, 0, 300) || !num(sbp, 0, 300)) return { ok: false, reason: 'vitals_missing' };
    const raw = hr / sbp;
    return { ok: true, raw, si: Math.round(raw * 10) / 10 };
  }

  // 段階：'critical'（宣言基準を満たす）/'pph'（分娩後異常出血）/'normal'
  // 判定は丸める前の SI で行う。fib（mg/dL）と dic（点）は分かるときだけ渡す
  function obStage(hr, sbp, fib, dic) {
    const s = shockIndex(hr, sbp);
    if (!s.ok) return { ok: false, reason: s.reason };
    const reasons = [];
    if (s.raw >= OB.siCritical) reasons.push('SI 1.5以上');
    if (num(dic, -1, 100) && dic >= OB.dicScoreCritical) reasons.push('産科DICスコア8点以上');
    if (num(fib, 0, 2000) && fib < OB.fibCritical) reasons.push('フィブリノゲン150 mg/dL未満');
    const stage = reasons.length ? 'critical' : s.raw >= OB.siPph ? 'pph' : 'normal';
    return { ok: true, si: s.si, stage, reasons };
  }

  function scoreAnswer(q, picked) {
    const correct = q.options.map((o, i) => (o.ok ? i : -1)).filter((i) => i >= 0);
    if (q.type === 'single') return picked.length === 1 && correct.includes(picked[0]) ? 1 : 0;
    const hit = picked.filter((i) => correct.includes(i)).length;
    const miss = picked.length - hit;
    return Math.max(0, (hit - miss) / correct.length);
  }
  function rank(ratio) { return ratio >= 0.95 ? 'S' : ratio >= 0.8 ? 'A' : ratio >= 0.6 ? 'B' : 'C'; }

  const api = { OB, shockIndex, obStage, scoreAnswer, rank };
  if (typeof module !== 'undefined') module.exports = api; else root.OBCore = api;
})(this);

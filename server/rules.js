// Transparent rules. No external AI model is used.
export const SOLO_FEE = 40; // illustrative fee for ordering alone
export const TRIP_FEE = 60; // illustrative fee for one shared trip

export const feeFor = (participants) => Math.min(SOLO_FEE, Math.ceil(TRIP_FEE / Math.max(participants, 1)));

export const minutesLeft = (pool) => Math.round((new Date(pool.closesAt) - Date.now()) / 60000);

export function fillPrediction(pool) {
  const ratio = pool.joined / pool.max;
  const left = minutesLeft(pool);
  if (ratio >= 0.6) return { level: 'High', reason: `${pool.joined} of ${pool.max} places are taken` };
  if (ratio >= 0.3 && left >= 30) return { level: 'Medium', reason: `Some interest and ${left} minutes left` };
  return { level: 'Low', reason: `${pool.joined} joined with ${Math.max(left, 0)} minutes left` };
}

// Score: same gate 40, delivery time closeness up to 30, fill ratio up to 30.
export function rankPools(pools, { gate, time }) {
  return pools
    .filter((p) => p.open && !p.mine)
    .map((p) => {
      const reasons = [];
      let score = Math.round((p.joined / p.max) * 30);
      if (gate && p.gate === gate) {
        score += 40;
        reasons.push('Same hostel gate');
      }
      if (time) {
        const [h, m] = time.split(':').map(Number);
        const start = new Date(p.windowStart).toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
        const [ph, pm] = start.split(':').map(Number);
        const raw = Math.abs(h * 60 + m - (ph * 60 + pm));
        const gap = Math.min(raw, 1440 - raw);
        score += Math.max(0, 30 - Math.floor(gap / 4));
        if (gap <= 30) reasons.push('Close to your preferred time');
      }
      reasons.push(`${p.joined} students already in`);
      return { ...p, score, reasons };
    })
    .sort((a, b) => b.score - a.score);
}

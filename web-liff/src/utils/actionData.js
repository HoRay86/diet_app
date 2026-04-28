// number
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
export const fmtKg = (n, digits=1) => `${Number(n).toFixed(digits)} kg`;
export const fmtDeltaKg = (n, digits=1) => {
  const num = Number(n);
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(digits)} kg`;
};

// water
export const calcRecommendedWaterMl = (weightKg) => {
    if (!weightKg || weightKg <= 0) return 2000;
    return Math.round(weightKg * 35); // 公式：kg * 35 ml
  };
  
  export const resolveWaterGoalMl = (userGoalMl, weightKg) => {
    const byUser = Number(userGoalMl);
    if (byUser && byUser >= 1000) return byUser;
    return calcRecommendedWaterMl(weightKg);
  };
  
  export const getWaterProgress = (waterMl, goalMl) => {
    const pct = goalMl ? clamp((waterMl / goalMl) * 100, 0, 100) : 0;
    return { pct, label: `${waterMl || 0} / ${goalMl || 0} ml` };
  };

//   poop
export const computeNoPoopStreak = (wellnessHistory=[]) => {
    // wellnessHistory 需依日期遞增或遞減都可，這裡從最近往回查
    const arr = [...wellnessHistory].sort((a,b)=>a.date>b.date?-1:1);
    const dates = [];
    for (const it of arr) {
      if (it.poop) break;
      dates.push(it.date);
    }
    return { days: dates.length, dates: dates.reverse() };
  };
  
  export const needPoopWarning = (days) => days > 3;
  
//   reaction
export const emojiSet = ["🙂","🔥","👍","😱","🍗","💩"]; // 第一個為「線條微笑」
// 長按可換，短按直接設 🙂
export const validateSingleChoice = (currentType, nextType) => {
    if (currentType === nextType) return null; // 代表取消？此專案不支援取消 → 回傳 next
    return nextType || "🙂";
  };
  
  export const mergeMyReaction = (list=[], myOld, myNew) => {
    // 調整 count 與 reactedByMe
    const map = new Map(list.map(r => [r.type, {...r}]));
    const dec = (t) => { if (!t) return;
      const r = map.get(t); if (r) { r.count = Math.max(0,(r.count||0)-1); r.reactedByMe=false; map.set(t,r); }
    };
    const inc = (t) => { if (!t) return;
      const r = map.get(t) || { type:t, count:0, reactedByMe:false };
      r.count = (r.count||0)+1; r.reactedByMe=true; map.set(t,r);
    };
    if (myOld && myOld!==myNew) dec(myOld);
    if (myNew) inc(myNew);
    return Array.from(map.values());
  };
  
// 時間一律用使用者本地 +08:00 顯示；資料交換用 ISO8601/日期字串
export const toDate = (s) => new Date(s);

export const formatDate = (yyyyMmDd) => {
  const d = toDate(yyyyMmDd);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}/${dd}`;
};

export const formatTimestamp = (iso) => {
  const d = toDate(iso);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${mi}`;
};

export const ymd = (d=new Date()) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth()+1).padStart(2,'0');
  const dd = String(d.getDate()).padStart(2,'0');
  return `${yyyy}-${mm}-${dd}`;
};

export const isFutureDate = (yyyyMmDd) => {
  const today = ymd();
  return yyyyMmDd > today;
};

// 當月整個月＋ 上月末 3 天
export const getSelectableRange = (todayYmd = ymd()) => {
  const today = toDate(todayYmd);
  
  // 當月第一天
  const monthStart = new Date(today);
  monthStart.setDate(1);
  
  // 當月最後一天
  const monthEnd = new Date(today);
  monthEnd.setMonth(today.getMonth() + 1);
  monthEnd.setDate(0); // 當月最後一天

  // 上月末三天
  const prevEnd = new Date(today);
  prevEnd.setDate(0); // 上月最後一天
  const prevStart = new Date(prevEnd);
  prevStart.setDate(prevEnd.getDate() - 2); // 上月末三天

  const startStr = ymd(prevStart);
  const endStr = ymd(monthEnd); // 當月最後一天，不只是今天
  return { start: startStr, end: endStr };
};

export const clampToSelectable = (dateStr, todayYmd = ymd()) => {
  const {start, end} = getSelectableRange(todayYmd);
  if (dateStr < start) return start;
  if (dateStr > end) return end;
  return dateStr;
};

// 取得該日期所在週的週五（給排名用）
export const getFridayOf = (yyyyMmDd) => {
  const d = toDate(yyyyMmDd);
  const friday = new Date(d);
  // getDay() 返回 0(週日) 到 6(週六)
  // 週五 = 5
  // 如果今天是週五(5)，應該不變（往前0天）
  // 如果今天是週六(6)，應該回到週五（往前1天）
  // 如果今天是週日(0)，應該回到上週五（往前2天）
  // 如果今天是週一(1)，應該回到上週五（往前3天）
  // 如果今天是週二(2)，應該回到上週五（往前4天）
  // 如果今天是週三(3)，應該回到上週五（往前5天）
  // 如果今天是週四(4)，應該回到上週五（往前6天）
  const dayOfWeek = d.getDay();
  // 計算距離週五的天數：週五(5) - 當前星期
  // 如果結果是負數，表示已經過了週五，需要加上7天回到上週五
  let daysToFriday = 5 - dayOfWeek;
  if (daysToFriday < 0) {
    daysToFriday += 7;
  }
  friday.setDate(d.getDate() - daysToFriday);
  return ymd(friday);
};

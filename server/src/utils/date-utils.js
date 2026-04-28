/**
 * 日期工具函數（後端使用）
 */

/**
 * 格式化日期為 YYYY-MM-DD
 */
export function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 取得該日期所在週的週五
 * @param {string|Date} dateStr - 日期字串 (YYYY-MM-DD) 或 Date 對象
 * @returns {string} 週五日期 (YYYY-MM-DD)
 */
export function getFridayOf(dateStr) {
  const d = dateStr instanceof Date ? dateStr : new Date(dateStr);
  const friday = new Date(d);
  
  // getDay() 返回 0(週日) 到 6(週六)
  // 週五 = 5
  const dayOfWeek = d.getDay();
  
  // 計算距離週五的天數：週五(5) - 當前星期
  // 如果結果是負數，表示已經過了週五，需要加上7天回到上週五
  let daysToFriday = 5 - dayOfWeek;
  if (daysToFriday < 0) {
    daysToFriday += 7;
  }
  
  friday.setDate(d.getDate() - daysToFriday);
  return formatDate(friday);
}

/**
 * 取得上週五的日期
 * @param {string} fridayDate - 週五日期 (YYYY-MM-DD)
 * @returns {string} 上週五日期 (YYYY-MM-DD)
 */
export function getLastFriday(fridayDate) {
  const date = new Date(fridayDate);
  date.setDate(date.getDate() - 7);
  return formatDate(date);
}

/**
 * 取得本月第一天
 * @param {string|Date} dateStr - 日期字串或 Date 對象
 * @returns {string} 本月第一天 (YYYY-MM-DD)
 */
export function getMonthStart(dateStr) {
  const d = dateStr instanceof Date ? dateStr : new Date(dateStr);
  const monthStart = new Date(d.getFullYear(), d.getMonth(), 1);
  return formatDate(monthStart);
}

/**
 * 取得最近 N 天的日期範圍
 * @param {number} days - 天數
 * @returns {Object} { start: string, end: string }
 */
export function getRecentDaysRange(days) {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  return {
    start: formatDate(start),
    end: formatDate(end),
  };
}

/**
 * 判斷是否已經進入新的排名週期
 * 邏輯：週五 00:00 或 05:00 之後，就進入新週期
 * @param {string|Date} fridayDate - 週五日期 (YYYY-MM-DD)
 * @param {number} cutoffHour - 切換時間（小時），預設 5（早上 5:00）
 * @returns {boolean} 是否已經進入新週期
 */
export function isNewRankingCycle(fridayDate, cutoffHour = 5) {
  const today = new Date();
  const currentFriday = getFridayOf(today);
  const friday = new Date(fridayDate);
  
  // 如果查詢的週五早於當前週五，表示已經進入新週期
  if (formatDate(friday) < currentFriday) {
    return true;
  }
  
  // 如果查詢的週五晚於當前週五，表示還沒到
  if (formatDate(friday) > currentFriday) {
    return false;
  }
  
  // 如果是當前週五，檢查是否已經過了切換時間
  const cutoffTime = new Date(friday);
  cutoffTime.setHours(cutoffHour, 0, 0, 0);
  
  return today >= cutoffTime;
}

/**
 * 獲取週五之後的替代日期（用於遲到記錄）
 * 根據當前日期決定可以接受哪些記錄：
 * - 週五：只接受週五的記錄
 * - 週六：接受週五、週六的記錄
 * - 週日：接受週五、週六、週日的記錄
 * @param {string} fridayDate - 週五日期 (YYYY-MM-DD)
 * @param {Date} today - 當前日期（可選，預設為今天）
 * @returns {Array<string>} 可接受的日期列表
 */
export function getAcceptableDates(fridayDate, today = new Date()) {
  const friday = new Date(fridayDate);
  const dayOfWeek = today.getDay(); // 0=週日, 1=週一, ..., 5=週五, 6=週六
  
  const dates = [fridayDate]; // 週五總是包含
  
  // 根據當前星期決定可以接受哪些記錄
  if (dayOfWeek === 6) {
    // 週六：可以接受週五、週六
    const saturday = new Date(friday);
    saturday.setDate(saturday.getDate() + 1);
    dates.push(formatDate(saturday));
  } else if (dayOfWeek === 0) {
    // 週日：可以接受週五、週六、週日
    const saturday = new Date(friday);
    saturday.setDate(saturday.getDate() + 1);
    dates.push(formatDate(saturday));
    
    const sunday = new Date(friday);
    sunday.setDate(sunday.getDate() + 2);
    dates.push(formatDate(sunday));
  }
  // 週五或其他日子：只接受週五（dates 已經包含週五）
  
  return dates;
}


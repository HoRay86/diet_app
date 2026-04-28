/**
 * 活動等級常量和映射
 */
export const ACTIVITY_LEVELS = {
  SEDENTARY: 'sedentary',
  LIGHT: 'light',
  MODERATE: 'moderate',
  HIGH: 'high',
  VERY_HIGH: 'very_high',
};

export const ACTIVITY_LEVEL_LABELS = {
  [ACTIVITY_LEVELS.SEDENTARY]: '久坐（幾乎不運動）',
  [ACTIVITY_LEVELS.LIGHT]: '輕量活動（每週運動1~3天）',
  [ACTIVITY_LEVELS.MODERATE]: '中等活動（每週運動3~5天）',
  [ACTIVITY_LEVELS.HIGH]: '高強度活動（每週運動5~7天）',
  [ACTIVITY_LEVELS.VERY_HIGH]: '非常高強度活動（每日均有大量長時間運動）',
};

export const ACTIVITY_LEVEL_OPTIONS = [
  { value: ACTIVITY_LEVELS.SEDENTARY, label: ACTIVITY_LEVEL_LABELS[ACTIVITY_LEVELS.SEDENTARY] },
  { value: ACTIVITY_LEVELS.LIGHT, label: ACTIVITY_LEVEL_LABELS[ACTIVITY_LEVELS.LIGHT] },
  { value: ACTIVITY_LEVELS.MODERATE, label: ACTIVITY_LEVEL_LABELS[ACTIVITY_LEVELS.MODERATE] },
  { value: ACTIVITY_LEVELS.HIGH, label: ACTIVITY_LEVEL_LABELS[ACTIVITY_LEVELS.HIGH] },
  { value: ACTIVITY_LEVELS.VERY_HIGH, label: ACTIVITY_LEVEL_LABELS[ACTIVITY_LEVELS.VERY_HIGH] },
];

/**
 * TDEE 計算係數映射
 */
export const TDEE_MULTIPLIERS = {
  [ACTIVITY_LEVELS.SEDENTARY]: 1.2,
  [ACTIVITY_LEVELS.LIGHT]: 1.375,
  [ACTIVITY_LEVELS.MODERATE]: 1.55,
  [ACTIVITY_LEVELS.HIGH]: 1.725,
  [ACTIVITY_LEVELS.VERY_HIGH]: 1.9,
};


/**
 * 目標類型常量和映射
 */
export const GOAL_TYPES = {
  LOSS: 'loss',
  GAIN: 'gain',
};

export const GOAL_TYPE_LABELS = {
  [GOAL_TYPES.LOSS]: '減重派',
  [GOAL_TYPES.GAIN]: '增重派',
};

export const GOAL_TYPE_DISPLAY_NAMES = {
  [GOAL_TYPES.LOSS]: '我要變瘦',
  [GOAL_TYPES.GAIN]: '我要變胖',
};

/**
 * 根據目標體重和現在體重自動判斷目標類型
 * @param {number} goalWeight - 目標體重
 * @param {number} currentWeight - 現在體重
 * @returns {string} 'loss' 或 'gain'
 */
export function inferGoalType(goalWeight, currentWeight) {
  if (!goalWeight || !currentWeight) return null;
  return goalWeight < currentWeight ? GOAL_TYPES.LOSS : GOAL_TYPES.GAIN;
}

/**
 * 檢查目標類型是否與體重一致
 * @param {string} goalType - 目標類型 ('loss' 或 'gain')
 * @param {number} goalWeight - 目標體重
 * @param {number} currentWeight - 現在體重
 * @returns {Object} { isValid: boolean, message: string }
 */
export function validateGoalType(goalType, goalWeight, currentWeight) {
  if (!goalWeight || !currentWeight || !goalType) {
    return { isValid: true, message: '' }; // 未填完整，不驗證
  }
  
  // 減重：目標體重應該 < 現在體重
  if (goalType === GOAL_TYPES.LOSS && goalWeight >= currentWeight) {
    return {
      isValid: false,
      message: `您選擇的是「減重」，但目標體重（${goalWeight}kg）應該要小於現在體重（${currentWeight}kg）喔！`,
    };
  }
  
  // 增重：目標體重應該 > 現在體重
  if (goalType === GOAL_TYPES.GAIN && goalWeight <= currentWeight) {
    return {
      isValid: false,
      message: `您選擇的是「增重」，但目標體重（${goalWeight}kg）應該要大於現在體重（${currentWeight}kg）喔！`,
    };
  }
  
  return { isValid: true, message: '' };
}


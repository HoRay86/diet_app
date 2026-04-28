/**
 * BMR/TDEE 計算工具
 * 使用 Mifflin-St Jeor Equation（最準確的 BMR 計算公式）
 */

/**
 * 活動係數映射
 */
const ACTIVITY_MULTIPLIERS = {
  'sedentary': 1.2,      // 久坐（很少或沒有運動）
  'light': 1.375,        // 輕度活動（每週 1-3 天輕度運動）
  'moderate': 1.55,      // 中度活動（每週 3-5 天中度運動）
  'high': 1.725,         // 高度活動（每週 6-7 天高強度運動）
  'very_high': 1.9,      // 極高活動（體力勞動或每天高強度運動）
};

/**
 * 計算年齡（從生日）
 * @param {string|Date} birthDate - 生日（YYYY-MM-DD 格式或 Date 對象）
 * @returns {number|null} 年齡，如果無法計算則返回 null
 */
function calculateAge(birthDate) {
  if (!birthDate) return null;
  
  try {
    const birth = new Date(birthDate);
    const today = new Date();
    
    if (isNaN(birth.getTime())) {
      return null;
    }
    
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  } catch (error) {
    console.error('計算年齡錯誤:', error);
    return null;
  }
}

/**
 * 計算 BMR (Basal Metabolic Rate) - 基礎代謝率
 * 使用 Mifflin-St Jeor Equation
 * 
 * @param {number} weightKg - 體重（公斤）
 * @param {number} heightCm - 身高（公分）
 * @param {number} age - 年齡（歲）
 * @param {string} gender - 性別（'male' | 'female' | 'other'）
 * @returns {number|null} BMR（卡路里），如果資料不足則返回 null
 */
function calculateBMR(weightKg, heightCm, age, gender) {
  // 驗證必填資料
  if (!weightKg || !heightCm || !age || !gender) {
    return null;
  }
  
  // 基本計算（Mifflin-St Jeor Equation）
  let bmr = 10 * weightKg + 6.25 * heightCm - 5 * age;
  
  // 根據性別調整
  if (gender === 'male') {
    bmr += 5;
  } else if (gender === 'female') {
    bmr -= 161;
  } else {
    // 'other' 使用平均值（男性 + 女性）/ 2 = (5 + (-161)) / 2 = -78
    bmr -= 78;
  }
  
  // 確保 BMR 為正數
  return Math.max(0, Math.round(bmr));
}

/**
 * 計算 TDEE (Total Daily Energy Expenditure) - 每日總消耗
 * TDEE = BMR × 活動係數
 * 
 * @param {number} bmr - BMR（卡路里）
 * @param {string} activityLevel - 活動等級（'sedentary' | 'light' | 'moderate' | 'high' | 'very_high'）
 * @returns {number|null} TDEE（卡路里），如果資料不足則返回 null
 */
function calculateTDEE(bmr, activityLevel) {
  if (!bmr || !activityLevel) {
    return null;
  }
  
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  if (!multiplier) {
    console.warn(`未知的活動等級: ${activityLevel}，使用預設值 moderate`);
    return Math.round(bmr * ACTIVITY_MULTIPLIERS.moderate);
  }
  
  return Math.round(bmr * multiplier);
}

/**
 * 計算 BMR 和 TDEE（完整計算）
 * 
 * @param {Object} userData - 用戶資料
 * @param {number} userData.weightKg - 體重（公斤），優先使用 current_weight_kg，否則使用 initial_weight_kg
 * @param {number} userData.heightCm - 身高（公分）
 * @param {string|Date} userData.birthDate - 生日（YYYY-MM-DD 格式或 Date 對象）
 * @param {string} userData.gender - 性別（'male' | 'female' | 'other'）
 * @param {string} userData.activityLevel - 活動等級
 * @param {number} [userData.currentWeightKg] - 當前體重（優先使用）
 * @param {number} [userData.initialWeightKg] - 初始體重（備用）
 * @returns {Object} { bmr: number|null, tdee: number|null }
 */
export function calculateBMRAndTDEE(userData) {
  const {
    currentWeightKg,
    initialWeightKg,
    heightCm,
    birthDate,
    gender,
    activityLevel,
  } = userData;
  
  // 優先使用當前體重，否則使用初始體重
  const weightKg = currentWeightKg || initialWeightKg;
  
  // 計算年齡
  const age = calculateAge(birthDate);
  
  // 計算 BMR
  const bmr = calculateBMR(weightKg, heightCm, age, gender);
  
  // 計算 TDEE
  const tdee = calculateTDEE(bmr, activityLevel);
  
  return {
    bmr,
    tdee,
  };
}

/**
 * 檢查是否有足夠資料計算 BMR/TDEE
 * 
 * @param {Object} userData - 用戶資料
 * @returns {boolean} 是否有足夠資料
 */
export function hasEnoughDataForBMR(userData) {
  const {
    currentWeightKg,
    initialWeightKg,
    heightCm,
    birthDate,
    gender,
    activityLevel,
  } = userData;
  
  const weightKg = currentWeightKg || initialWeightKg;
  
  return !!(
    weightKg &&
    heightCm &&
    birthDate &&
    gender &&
    activityLevel
  );
}



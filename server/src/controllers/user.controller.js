import { supabase } from '../config/db.js';
import { calculateBMRAndTDEE } from '../utils/bmr-calculator.js';
import { getFridayOf, getLastFriday, getMonthStart, getRecentDaysRange } from '../utils/date-utils.js';

/**
 * 同步 LINE 用戶資料到資料庫
 * POST /api/users/sync
 * 
 * Body: {
 *   userId: string,        // LINE userId
 *   displayName: string,   // LINE 顯示名稱
 *   pictureUrl?: string,   // LINE 大頭貼 URL
 *   statusMessage?: string // LINE 狀態訊息
 * }
 */
export async function syncUser(req, res) {
  try {
    const { userId, displayName, pictureUrl, statusMessage } = req.body;

    // 驗證必填欄位
    if (!userId || !displayName) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'userId and displayName are required',
      });
    }

    // 檢查用戶是否已存在
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('line_user_id', userId)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
      // PGRST116 是 "not found" 錯誤，這是正常的
      console.error('查詢用戶錯誤:', fetchError);
      return res.status(500).json({ error: 'Database query error' });
    }

    let user;
    if (existingUser) {
      // 更新現有用戶
      const { data, error } = await supabase
        .from('users')
        .update({
          display_name: displayName,  // 修正：使用 display_name 而不是 name
          picture_url: pictureUrl || null,
          // 注意：users 表中沒有 status_message 欄位，暫時不保存
          updated_at: new Date().toISOString(),
        })
        .eq('line_user_id', userId)
        .select()
        .single();

      if (error) {
        console.error('更新用戶錯誤:', error);
        console.error('錯誤詳情:', JSON.stringify(error, null, 2));
        return res.status(500).json({ 
          error: 'Failed to update user',
          details: error.message,
          code: error.code,
          hint: error.hint
        });
      }

      user = data;
    } else {
      // 創建新用戶
      const { data, error } = await supabase
        .from('users')
        .insert({
          line_user_id: userId,
          display_name: displayName,  // 修正：使用 display_name 而不是 name
          picture_url: pictureUrl || null,
          // 注意：users 表中沒有 status_message 欄位，暫時不保存
        })
        .select()
        .single();

      if (error) {
        console.error('創建用戶錯誤:', error);
        console.error('錯誤詳情:', JSON.stringify(error, null, 2));
        return res.status(500).json({ 
          error: 'Failed to create user',
          details: error.message,
          code: error.code,
          hint: error.hint
        });
      }

      user = data;
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        lineUserId: user.line_user_id,
        name: user.display_name,  // 修正：使用 display_name
        pictureUrl: user.picture_url,
      },
    });
  } catch (error) {
    console.error('syncUser 錯誤:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * 獲取用戶資料
 * GET /api/users/:userId
 */
export async function getUser(req, res) {
  try {
    const { userId } = req.params;

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('line_user_id', userId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'User not found' });
      }
      console.error('查詢用戶錯誤:', error);
      return res.status(500).json({ error: 'Database query error' });
    }

    // 將資料庫值轉換為前端使用的格式
    const goalTypeForFrontend = data.goal === '減重' ? 'loss' : data.goal === '增重' ? 'gain' : null;
    
    // 從資料庫讀取 BMR 和 TDEE（如果沒有，嘗試計算）
    let bmr = data.bmr;
    let tdee = data.tdee;
    
    // 如果資料庫中沒有 BMR/TDEE，但有足夠資料，則計算並更新
    if ((!bmr || !tdee) && data.height_cm && data.birth_date && data.gender && data.activity_level) {
      const weightForCalculation = data.current_weight_kg || data.initial_weight_kg;
      const calculated = calculateBMRAndTDEE({
        currentWeightKg: weightForCalculation,
        initialWeightKg: weightForCalculation,
        heightCm: data.height_cm,
        birthDate: data.birth_date,
        gender: data.gender,
        activityLevel: data.activity_level,
      });
      
      // 如果計算成功，更新資料庫（異步，不阻塞響應）
      if (calculated.bmr && calculated.tdee) {
        bmr = calculated.bmr;
        tdee = calculated.tdee;
        
        // 異步更新資料庫（不等待完成）
        supabase
          .from('users')
          .update({ bmr: calculated.bmr, tdee: calculated.tdee })
          .eq('line_user_id', userId)
          .then(() => {
            console.log(`✅ 已更新用戶 ${userId} 的 BMR/TDEE`);
          })
          .catch((err) => {
            console.error(`⚠️ 更新用戶 ${userId} 的 BMR/TDEE 失敗:`, err);
          });
      }
    }
    
    // 判斷是否已完成初始設定（已填寫目標體重和初始體重）
    const hasCompletedSetup = !!(data.goal_weight_kg && data.initial_weight_kg);
    
    res.json({
      success: true,
      user: {
        id: data.id,
        lineUserId: data.line_user_id,
        name: data.display_name,
        pictureUrl: data.picture_url,
        goal: data.goal, // 資料庫格式（'減重'/'增重'）
        goalType: goalTypeForFrontend, // API 格式（'loss'/'gain'）
        goalWeightKg: data.goal_weight_kg,
        initialWeightKg: data.initial_weight_kg,
        currentWeightKg: data.current_weight_kg,
        initialWeightSetAt: data.initial_weight_set_at || data.created_at, // 初始體重設置時間（如果沒有專門欄位，使用 created_at）
        goalWeightSetAt: data.goal_weight_set_at || data.created_at, // 目標體重設置時間（如果沒有專門欄位，使用 created_at）
        heightCm: data.height_cm,
        birthDate: data.birth_date,
        gender: data.gender,
        activityLevel: data.activity_level,
        bmr, // 從資料庫讀取或計算的 BMR
        tdee, // 從資料庫讀取或計算的 TDEE
        hasCompletedSetup, // 是否已完成初始設定（已填寫目標體重和初始體重）
        createdAt: data.created_at,
      },
    });
  } catch (error) {
    console.error('getUser 錯誤:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * 目標類型映射（英文 → 資料庫中文）
 */
const GOAL_TYPE_MAP = {
  'loss': '減重',
  'gain': '增重',
  // 兼容舊格式
  '減重派': '減重',
  '增重派': '增重',
};

/**
 * 活動等級映射（英文 → 資料庫存儲值）
 * 資料庫中存儲英文值，便於未來擴展和計算
 */
const ACTIVITY_LEVEL_MAP = {
  'sedentary': 'sedentary',
  'light': 'light',
  'moderate': 'moderate',
  'high': 'high',
  'very_high': 'very_high',
  // 兼容舊格式（中文）
  '久坐': 'sedentary',
  '中等': 'moderate',
  '高': 'high',
};

/**
 * 更新用戶設定（目標、個人資料等）
 * PUT /api/users/:userId/settings
 * 
 * Body: {
 *   goalType?: string,          // 'loss' 或 'gain' (英文)
 *   goalWeight?: number,        // 目標體重（kg）
 *   baselineWeight?: number,    // 初始體重（kg）
 *   height?: number,            // 身高（cm）
 *   birthDate?: string,         // 生日（YYYY-MM-DD）
 *   gender?: string,            // 'male', 'female', 'other'
 *   activityLevel?: string      // 活動等級（英文：'sedentary', 'light', 'moderate', 'high', 'very_high'）
 * }
 */
export async function updateUserSettings(req, res) {
  try {
    const { userId } = req.params;
    const { goalType, goalWeight, baselineWeight, height, birthDate, gender, activityLevel } = req.body;

    // 查找用戶
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('line_user_id', userId)
      .single();

    if (fetchError || !existingUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    // 計算年齡（如果提供了生日）
    let age = null;
    if (birthDate) {
      const today = new Date();
      const birth = new Date(birthDate);
      age = today.getFullYear() - birth.getFullYear();
      const monthDiff = today.getMonth() - birth.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
    }

    // 準備更新資料
    const updateData = {};
    
    if (goalType !== undefined) {
      // 將前端傳來的英文值（'loss'/'gain'）轉換為資料庫的 '減重'/'增重'
      updateData.goal = GOAL_TYPE_MAP[goalType] || null;
    }
    if (goalWeight !== undefined) updateData.goal_weight_kg = goalWeight;
    if (baselineWeight !== undefined) updateData.initial_weight_kg = baselineWeight;
    if (height !== undefined) updateData.height_cm = height;
    if (birthDate !== undefined) updateData.birth_date = birthDate || null;
    if (gender !== undefined) updateData.gender = gender || null;
    if (activityLevel !== undefined) {
      // 將活動等級轉換為英文值存儲
      updateData.activity_level = ACTIVITY_LEVEL_MAP[activityLevel] || activityLevel || null;
    }
    
    // 計算 BMR 和 TDEE（只在更新相關資料時重新計算）
    // 只有在更新身高、生日、性別、活動等級或初始體重時才重新計算
    // 注意：每天輸入體重不會觸發 BMR/TDEE 重新計算（因為體重變化對 BMR 影響較小）
    const shouldRecalculateBMR = 
      height !== undefined || 
      birthDate !== undefined || 
      gender !== undefined || 
      activityLevel !== undefined || 
      baselineWeight !== undefined; // 初始體重改變時重新計算
    
    if (shouldRecalculateBMR) {
      // 合併現有資料和更新資料來計算
      const weightForCalculation = baselineWeight !== undefined 
        ? baselineWeight 
        : (existingUser.current_weight_kg || existingUser.initial_weight_kg);
      const heightForCalculation = height !== undefined ? height : existingUser.height_cm;
      const birthDateForCalculation = birthDate !== undefined ? birthDate : existingUser.birth_date;
      const genderForCalculation = gender !== undefined ? gender : existingUser.gender;
      const activityLevelForCalculation = activityLevel !== undefined 
        ? (ACTIVITY_LEVEL_MAP[activityLevel] || activityLevel) 
        : existingUser.activity_level;
      
      const calculatedBMR = calculateBMRAndTDEE({
        currentWeightKg: weightForCalculation,
        initialWeightKg: weightForCalculation,
        heightCm: heightForCalculation,
        birthDate: birthDateForCalculation,
        gender: genderForCalculation,
        activityLevel: activityLevelForCalculation,
      });
      
      // 如果有計算結果，存儲到資料庫
      if (calculatedBMR.bmr !== null) {
        updateData.bmr = calculatedBMR.bmr;
      }
      if (calculatedBMR.tdee !== null) {
        updateData.tdee = calculatedBMR.tdee;
      }
    }
    
    updateData.updated_at = new Date().toISOString();

    // 更新用戶資料
    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('line_user_id', userId)
      .select()
      .single();

    if (error) {
      console.error('更新用戶設定錯誤:', error);
      return res.status(500).json({ error: 'Failed to update user settings' });
    }

    // 將資料庫值轉換為前端使用的格式
    const goalTypeForFrontend = data.goal === '減重' ? 'loss' : data.goal === '增重' ? 'gain' : null;
    
    // 從資料庫讀取 BMR 和 TDEE（已在更新時計算並存儲）
    const bmrValue = data.bmr;
    const tdeeValue = data.tdee;
    
    // 判斷是否已完成初始設定
    const hasCompletedSetup = !!(data.goal_weight_kg && data.initial_weight_kg);
    
    res.json({
      success: true,
      user: {
        id: data.id,
        lineUserId: data.line_user_id,
        name: data.display_name,
        goal: data.goal, // 資料庫格式（'減重'/'增重'）
        goalType: goalTypeForFrontend, // API 格式（'loss'/'gain'）
        goalWeightKg: data.goal_weight_kg,
        initialWeightKg: data.initial_weight_kg,
        currentWeightKg: data.current_weight_kg,
        heightCm: data.height_cm,
        birthDate: data.birth_date,
        age: age, // 計算後的年齡
        gender: data.gender,
        activityLevel: data.activity_level, // 英文值（'sedentary', 'light', 等）
        bmr: bmrValue, // 從資料庫讀取的 BMR
        tdee: tdeeValue, // 從資料庫讀取的 TDEE
        hasCompletedSetup, // 是否已完成初始設定
      },
    });
  } catch (error) {
    console.error('updateUserSettings 錯誤:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * 獲取用戶完整資料（用於 MePage）
 * GET /api/users/:userId/me
 */
export async function getUserMe(req, res) {
  try {
    const { userId } = req.params;

    // 1. 獲取用戶基本資料
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('line_user_id', userId)
      .single();

    if (userError) {
      if (userError.code === 'PGRST116') {
        return res.status(404).json({ error: 'User not found' });
      }
      console.error('查詢用戶錯誤:', userError);
      return res.status(500).json({ error: 'Database query error' });
    }

    // 2. 計算當前週五和上週五的日期
    const today = new Date();
    const currentFriday = getFridayOf(today);
    const lastFriday = getLastFriday(currentFriday);

    // 3. 獲取本週五和上週五的體重記錄
    const { data: currentWeekRecord } = await supabase
      .from('weight_records')
      .select('current_weight, change_amount, body_fat_pct, friday_date')
      .eq('user_id', userData.id)
      .eq('friday_date', currentFriday)
      .single();

    const { data: lastWeekRecord } = await supabase
      .from('weight_records')
      .select('current_weight, friday_date')
      .eq('user_id', userData.id)
      .eq('friday_date', lastFriday)
      .single();

    // 計算上週五體重和本週變化量
    const lastWeekWeightKg = lastWeekRecord?.current_weight || null;
    const lastWeekDate = lastWeekRecord?.friday_date || null;
    const weekFloatKg = currentWeekRecord?.change_amount || null;

    // 4. 計算本月變化
    const monthStart = getMonthStart(today);
    const { data: monthStartWeight } = await supabase
      .from('daily_weight_records')
      .select('weight_kg')
      .eq('user_id', userData.id)
      .eq('recorded_at', monthStart)
      .single();

    const currentWeight = userData.current_weight_kg || userData.initial_weight_kg;
    const monthStartWeightValue = monthStartWeight?.weight_kg || userData.initial_weight_kg;
    const monthChangeKg = currentWeight && monthStartWeightValue 
      ? parseFloat(currentWeight) - parseFloat(monthStartWeightValue)
      : null;

    // 5. 計算趨勢文字（最近7天）
    const { start: sevenDaysAgo, end: todayStr } = getRecentDaysRange(7);
    const { data: recentWeights } = await supabase
      .from('daily_weight_records')
      .select('weight_kg, recorded_at')
      .eq('user_id', userData.id)
      .gte('recorded_at', sevenDaysAgo)
      .lte('recorded_at', todayStr)
      .order('recorded_at', { ascending: true });

    let trendText = null;
    if (recentWeights && recentWeights.length >= 2) {
      const firstWeight = parseFloat(recentWeights[0].weight_kg);
      const lastWeight = parseFloat(recentWeights[recentWeights.length - 1].weight_kg);
      const trend = lastWeight - firstWeight;
      
      if (trend < -0.5) {
        trendText = '最近 7 天往下走，很不錯 💪';
      } else if (trend > 0.5) {
        trendText = '最近 7 天往上走，要注意飲食 🍽️';
      } else {
        trendText = '最近 7 天體重穩定 📊';
      }
    }

    // 6. 計算排便提醒
    const { data: recentPoopRecords } = await supabase
      .from('daily_records')
      .select('record_date, poop')
      .eq('user_id', userData.id)
      .order('record_date', { ascending: false })
      .limit(10);

    let poopWarning = null;
    if (recentPoopRecords && recentPoopRecords.length > 0) {
      let daysNoPoop = 0;
      const noPoopDates = [];
      const todayDate = new Date();
      
      for (let i = 0; i < 7; i++) {
        const checkDate = new Date(todayDate);
        checkDate.setDate(checkDate.getDate() - i);
        const dateStr = checkDate.toISOString().split('T')[0];
        
        const record = recentPoopRecords.find(r => r.record_date === dateStr);
        if (!record || !record.poop) {
          daysNoPoop++;
          noPoopDates.push(dateStr);
        } else {
          break; // 找到有排便的記錄，停止計算
        }
      }
      
      if (daysNoPoop >= 3) {
        poopWarning = {
          needWarn: true,
          daysNoPoop,
          dates: noPoopDates.reverse(),
          message: `你已經 ${daysNoPoop} 天沒有順暢了 😰 記得多喝水、多走動...`
        };
      }
    }

    // 7. 獲取體重歷史記錄（最近30筆）
    const { data: weightHistory } = await supabase
      .from('daily_weight_records')
      .select('weight_kg, body_fat_pct, recorded_at')
      .eq('user_id', userData.id)
      .order('recorded_at', { ascending: false })
      .limit(30);

    const formattedWeightHistory = weightHistory?.map(record => ({
      date: record.recorded_at,
      weightKg: parseFloat(record.weight_kg),
      bodyFatPct: record.body_fat_pct ? parseFloat(record.body_fat_pct) : null,
    })).reverse() || []; // 反轉為時間順序（從舊到新）

    // 8. 獲取生活習慣記錄（最近30天）
    const { start: thirtyDaysAgo } = getRecentDaysRange(30);
    const { data: dailyRecords } = await supabase
      .from('daily_records')
      .select('record_date, water_ml, water_goal_ml, poop')
      .eq('user_id', userData.id)
      .gte('record_date', thirtyDaysAgo)
      .order('record_date', { ascending: false })
      .limit(30);

    const { data: sleepRecords } = await supabase
      .from('sleep_records')
      .select('recorded_at, sleep_hours')
      .eq('user_id', userData.id)
      .gte('recorded_at', thirtyDaysAgo)
      .order('recorded_at', { ascending: false })
      .limit(30);

    const { data: exerciseRecords } = await supabase
      .from('exercise_records')
      .select('recorded_at, did_exercise, activity, duration_min')
      .eq('user_id', userData.id)
      .gte('recorded_at', thirtyDaysAgo)
      .order('recorded_at', { ascending: false })
      .limit(30);

    // 格式化生活習慣記錄
    const wellnessHistory = [];
    const dateSet = new Set();
    
    // 合併所有記錄的日期
    dailyRecords?.forEach(r => dateSet.add(r.record_date));
    sleepRecords?.forEach(r => dateSet.add(r.recorded_at));
    exerciseRecords?.forEach(r => dateSet.add(r.recorded_at));
    
    // 建立日期到記錄的映射
    const dailyMap = new Map();
    dailyRecords?.forEach(r => dailyMap.set(r.record_date, r));
    
    const sleepMap = new Map();
    sleepRecords?.forEach(r => sleepMap.set(r.recorded_at, r));
    
    const exerciseMap = new Map();
    exerciseRecords?.forEach(r => exerciseMap.set(r.recorded_at, r));
    
    // 合併為 wellnessHistory
    Array.from(dateSet).sort().reverse().forEach(date => {
      const daily = dailyMap.get(date);
      const sleep = sleepMap.get(date);
      const exercise = exerciseMap.get(date);
      
      wellnessHistory.push({
        date,
        waterMl: daily?.water_ml || null,
        waterGoalMl: daily?.water_goal_ml || userData.water_goal_ml || 2000,
        sleepHours: sleep?.sleep_hours ? parseFloat(sleep.sleep_hours) : null,
        exercise: exercise ? {
          didExercise: exercise.did_exercise,
          activity: exercise.activity || null,
          durationMin: exercise.duration_min || null,
        } : null,
        poop: daily?.poop || false,
      });
    });

    // 將資料庫值轉換為前端使用的格式
    const goalTypeForFrontend = userData.goal === '減重' ? 'loss' : userData.goal === '增重' ? 'gain' : null;

    // 從資料庫讀取 BMR 和 TDEE（如果沒有，嘗試計算）
    let bmr = userData.bmr;
    let tdee = userData.tdee;
    
    // 如果資料庫中沒有 BMR/TDEE，但有足夠資料，則計算
    if ((!bmr || !tdee) && userData.height_cm && userData.birth_date && userData.gender && userData.activity_level) {
      const weightForCalculation = userData.current_weight_kg || userData.initial_weight_kg;
      const calculated = calculateBMRAndTDEE({
        currentWeightKg: weightForCalculation,
        initialWeightKg: weightForCalculation,
        heightCm: userData.height_cm,
        birthDate: userData.birth_date,
        gender: userData.gender,
        activityLevel: userData.activity_level,
      });
      
      if (calculated.bmr && calculated.tdee) {
        bmr = calculated.bmr;
        tdee = calculated.tdee;
        
        // 異步更新資料庫
        supabase
          .from('users')
          .update({ bmr: calculated.bmr, tdee: calculated.tdee })
          .eq('line_user_id', userId)
          .then(() => {
            console.log(`✅ 已更新用戶 ${userId} 的 BMR/TDEE`);
          })
          .catch((err) => {
            console.error(`⚠️ 更新用戶 ${userId} 的 BMR/TDEE 失敗:`, err);
          });
      }
    }

    // 判斷是否已完成初始設定
    const hasCompletedSetup = !!(userData.goal_weight_kg && userData.initial_weight_kg);

    // 計算目標進度（用於 Me Page 顯示）
    let goalProgress = null;
    if (hasCompletedSetup && goalTypeForFrontend) {
      const goalWeight = parseFloat(userData.goal_weight_kg) || 0;
      const initialWeight = parseFloat(userData.initial_weight_kg) || 0;
      const currentWeight = parseFloat(userData.current_weight_kg) || initialWeight;
      
      let progressPct = 0;
      let remainKg = 0;
      let remainText = '';
      
      if (goalTypeForFrontend === 'loss') {
        // 減重：目標是從 initialWeight 減到 goalWeight
        const totalNeedToLose = initialWeight - goalWeight;
        const currentLost = initialWeight - currentWeight;
        progressPct = totalNeedToLose > 0 
          ? Math.min(100, Math.max(0, Math.round((currentLost / totalNeedToLose) * 100)))
          : 0;
        remainKg = Math.max(0, totalNeedToLose - currentLost);
        remainText = remainKg > 0 ? `還差 ${remainKg.toFixed(1)}kg` : '已達成目標！🎉';
      } else {
        // 增重：目標是從 initialWeight 增到 goalWeight
        const totalNeedToGain = goalWeight - initialWeight;
        const currentGained = currentWeight - initialWeight;
        progressPct = totalNeedToGain > 0
          ? Math.min(100, Math.max(0, Math.round((currentGained / totalNeedToGain) * 100)))
          : 0;
        remainKg = Math.max(0, totalNeedToGain - currentGained);
        remainText = remainKg > 0 ? `還差 ${remainKg.toFixed(1)}kg` : '已達成目標！🎉';
      }
      
      goalProgress = {
        progressPct,
        remainKg,
        remainText,
      };
    }

    // 返回 MePage 需要的完整資料
    res.json({
      success: true,
      user: {
        userId: userData.line_user_id,
        displayName: userData.display_name,
        profile: {
          birthDate: userData.birth_date,
          heightCm: userData.height_cm,
          gender: userData.gender,
          activityLevel: userData.activity_level,
          waterGoalMl: userData.water_goal_ml || 2000,
        },
        goalTypeCode: goalTypeForFrontend,
        goalTypeText: userData.goal === '減重' ? '減重派' : userData.goal === '增重' ? '增重派' : null,
        goalWeightKg: userData.goal_weight_kg,
        initialWeightKg: userData.initial_weight_kg,
        currentWeightKg: userData.current_weight_kg || userData.initial_weight_kg,
        lastWeekWeightKg: lastWeekWeightKg,
        lastWeekDate: lastWeekDate,
        weekFloatKg: weekFloatKg,
        monthChangeKg: monthChangeKg,
        trendText: trendText,
        bmr: bmr,
        tdee: tdee,
        shouldRefreshBaseline: false,
        profileIncomplete: !(userData.height_cm && userData.birth_date && userData.gender && userData.activity_level),
        goalProgress, // 目標進度
      },
      poopWarning: poopWarning,
      weightHistory: formattedWeightHistory,
      wellnessHistory: wellnessHistory.reverse(), // 反轉為時間順序（從舊到新）
    });

  } catch (error) {
    console.error('getUserMe 錯誤:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * 提交週五體重記錄（用於 Ranking 頁面的快速補記錄）
 * POST /api/users/:userId/weight
 * 
 * Body: {
 *   fridayDate: string,      // 週五日期 (YYYY-MM-DD)
 *   weightKg: number,        // 體重（公斤）
 *   bodyFatPct?: number      // 體脂率（可選）
 * }
 */
export async function submitFridayWeight(req, res) {
  try {
    const { userId } = req.params;
    const { fridayDate, weightKg, bodyFatPct } = req.body;

    // 驗證參數
    if (!fridayDate || weightKg === undefined || weightKg === null) {
      return res.status(400).json({ error: 'fridayDate 和 weightKg 參數必填' });
    }

    // 1. 獲取用戶資料
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, initial_weight_kg, current_weight_kg')
      .eq('line_user_id', userId)
      .single();

    if (userError) {
      if (userError.code === 'PGRST116') {
        return res.status(404).json({ error: 'User not found' });
      }
      console.error('查詢用戶錯誤:', userError);
      return res.status(500).json({ error: 'Database query error' });
    }

    // 2. 獲取上週五的體重記錄（用於計算變化量）
    const lastFriday = getLastFriday(fridayDate);
    const { data: lastWeekRecord } = await supabase
      .from('weight_records')
      .select('current_weight')
      .eq('user_id', userData.id)
      .eq('friday_date', lastFriday)
      .single();

    const lastWeekWeight = lastWeekRecord?.current_weight || userData.current_weight_kg || userData.initial_weight_kg;
    const changeAmount = parseFloat(weightKg) - parseFloat(lastWeekWeight);

    // 3. 計算週數（從用戶開始日期或第一筆記錄開始計算）
    // 簡化：使用 friday_date 作為週數計算基準
    const { data: firstRecord } = await supabase
      .from('weight_records')
      .select('friday_date')
      .eq('user_id', userData.id)
      .order('friday_date', { ascending: true })
      .limit(1)
      .single();

    let weekNumber = 1;
    if (firstRecord) {
      const firstFriday = new Date(firstRecord.friday_date);
      const currentFriday = new Date(fridayDate);
      const weeksDiff = Math.floor((currentFriday - firstFriday) / (1000 * 60 * 60 * 24 * 7));
      weekNumber = weeksDiff + 1;
    }

    // 4. 插入或更新週體重記錄
    const { data: weightRecord, error: weightError } = await supabase
      .from('weight_records')
      .upsert({
        user_id: userData.id,
        week_number: weekNumber,
        friday_date: fridayDate,
        change_amount: changeAmount,
        current_weight: parseFloat(weightKg),
        body_fat_pct: bodyFatPct ? parseFloat(bodyFatPct) : null,
      }, {
        onConflict: 'user_id,friday_date',
      })
      .select()
      .single();

    if (weightError) {
      console.error('插入週體重記錄錯誤:', weightError);
      return res.status(500).json({ error: 'Failed to save weight record' });
    }

    // 5. 同時更新 daily_weight_records（用於 Me 頁面的體重歷史）
    const { error: dailyWeightError } = await supabase
      .from('daily_weight_records')
      .upsert({
        user_id: userData.id,
        recorded_at: fridayDate,
        weight_kg: parseFloat(weightKg),
        body_fat_pct: bodyFatPct ? parseFloat(bodyFatPct) : null,
      }, {
        onConflict: 'user_id,recorded_at',
      });

    if (dailyWeightError) {
      console.error('插入每日體重記錄錯誤:', dailyWeightError);
      // 不影響主要流程，只記錄錯誤
    }

    // 6. 更新 users 表的 current_weight_kg
    const { error: updateUserError } = await supabase
      .from('users')
      .update({
        current_weight_kg: parseFloat(weightKg),
        updated_at: new Date().toISOString(),
      })
      .eq('id', userData.id);

    if (updateUserError) {
      console.error('更新用戶體重錯誤:', updateUserError);
      // 不影響主要流程，只記錄錯誤
    }

    res.json({
      success: true,
      weightRecord: {
        fridayDate: weightRecord.friday_date,
        weightKg: weightRecord.current_weight,
        changeAmount: weightRecord.change_amount,
        bodyFatPct: weightRecord.body_fat_pct,
      },
    });
  } catch (error) {
    console.error('submitFridayWeight 錯誤:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}


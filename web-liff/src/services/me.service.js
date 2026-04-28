import { get, put, post } from './http.js';
// import { mockMeResponse } from '../mockData'; // 已改用真實 API

/**
 * 獲取用戶資料（用於 MePage）
 * GET /api/users/:userId/me
 */
export async function getMyData({ userId }) {
  try {
    const response = await get(`/api/users/${userId}/me`);
    
    if (response.success) {
      // 後端已經返回完整的 MePage 格式，直接返回
      return response;
    }
    
    // 如果用戶不存在，返回新會員狀態
    return {
      user: {
        displayName: null,
        goalTypeCode: null,
        goalTypeText: null,
        currentWeightKg: null,
        goalWeightKg: null,
        isNewMember: true,
      },
      weightHistory: [],
      wellnessHistory: [],
    };
  } catch (error) {
    console.error('獲取用戶資料失敗:', error);
    // 如果是 404，表示新會員
    if (error.message.includes('404') || error.message.includes('not found')) {
      return {
        user: {
          isNewMember: true,
        },
        weightHistory: [],
        wellnessHistory: [],
      };
    }
    throw error;
  }
}

/**
 * 保存用戶設定（目標和基本資料）
 * PUT /api/users/:userId/settings
 */
export async function saveSettings({ userId, payload }) {
  const { goalType, goalWeight, baselineWeight, height, birthDate, gender, activityLevel } = payload;
  
  const response = await put(`/api/users/${userId}/settings`, {
    goalType,
    goalWeight,
    baselineWeight,
    height,
    birthDate,
    gender,
    activityLevel,
  });
  
  if (!response.success) {
    throw new Error(response.error || '保存設定失敗');
  }
  
  return response;
}

/**
 * 提交新體重記錄
 * POST /api/users/:userId/weight
 */
export async function submitNewWeight({ userId, date, weightKg, bodyFatPct }) {
  // TODO: 實現體重提交 API
  return Promise.resolve();
}

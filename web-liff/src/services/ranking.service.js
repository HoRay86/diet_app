import { get, post } from './http.js';

/**
 * 獲取週排名資料
 * GET /api/ranking/weekly?fridayDate=2025-01-17&groupId=C1234567890
 */
export async function getWeeklyRanking({ fridayDate, groupId }) {
  if (!fridayDate || !groupId) {
    throw new Error('fridayDate 和 groupId 參數必填');
  }

  const response = await get(`/api/ranking/weekly?fridayDate=${fridayDate}&groupId=${groupId}`);
  return response;
}

/**
 * 提交週五體重（用於快速補記錄）
 * POST /api/users/:userId/weight
 */
export async function inlineSubmitFridayWeight({ userId, fridayDate, weightKg, bodyFatPct }) {
  if (!userId || !fridayDate || weightKg === undefined || weightKg === null) {
    throw new Error('userId, fridayDate 和 weightKg 參數必填');
  }

  const response = await post(`/api/users/${userId}/weight`, {
    fridayDate,
    weightKg: parseFloat(weightKg),
    bodyFatPct: bodyFatPct ? parseFloat(bodyFatPct) : null,
  });
  return response;
}

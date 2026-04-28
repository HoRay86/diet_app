import { get, post, put, del } from './http.js';
import { mockFeedResponse } from '@/mockData';

/**
 * 獲取某一天的 Feed 數據
 * @param {Object} params
 * @param {string} params.date - 日期 (YYYY-MM-DD)
 * @param {string} params.userId - LINE userId
 * @param {string} params.groupId - LINE groupId
 */
export async function getDailyFeed({ date, userId, groupId }) {
  // TODO: 當後端 API 準備好後，取消註解下面這行，並移除 mock 代碼
  // return get(`/api/feed/daily?date=${date}&userId=${userId}&groupId=${groupId}`);
  
  // 暫時使用 mock 數據
  return Promise.resolve({ ...mockFeedResponse, date });
}

/**
 * 創建新的每日記錄
 * @param {Object} payload
 * @param {string} payload.userId - LINE userId
 * @param {string} payload.groupId - LINE groupId
 * @param {string} payload.date - 日期 (YYYY-MM-DD)
 * @param {Object} payload.meals - 餐飲 {breakfast, lunch, dinner}
 * @param {Object} payload.cheat - 放縱區記錄 {lateNight, snack, drink, alcohol, other}
 * @param {number} payload.waterMl - 飲水量
 * @param {boolean} payload.poop - 是否排便
 * @param {Object} payload.wellness - 健康狀態 {sleepHours, exercise: {did, activity, durationMin}}
 * @param {Object} payload.body - 身體數據 {weightKg, bodyFatPct}
 * @param {string[]} payload.photoUrls - 照片 URL 陣列
 * @param {string} payload.note - 備註
 */
export async function createRecord(payload) {
  // TODO: 當照片上傳功能完成後，需要先上傳照片獲取 URL
  // 目前先使用 photoUrls（如果有的話）
  
  return post('/api/feed/records', payload);
}

export async function updateRecord({ recordId, patch }) {
  return Promise.resolve();
}

export async function deleteRecord({ recordId }) {
  return Promise.resolve();
}

export async function reactToRecord({ recordId, userId, reactionType }) {
  return Promise.resolve();
}

export async function commentOnRecord({ recordId, userId, content }) {
  return Promise.resolve();
}

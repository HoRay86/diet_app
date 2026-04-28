import { post, get } from './http.js';

/**
 * 同步 LINE 用戶資料到後端
 * @param {Object} profile - LINE Profile 物件
 * @returns {Promise<Object>} 同步後的用戶資料
 */
export async function syncUser(profile) {
  const { userId, displayName, pictureUrl, statusMessage } = profile;
  
  return post('/api/users/sync', {
    userId,
    displayName,
    pictureUrl,
    statusMessage,
  });
}

/**
 * 獲取用戶資料
 * @param {string} userId - LINE userId
 * @returns {Promise<Object>} 用戶資料
 */
export async function getUser(userId) {
  return get(`/api/users/${userId}`);
}


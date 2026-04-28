import { Router } from 'express';
import { syncUser, getUser, getUserMe, updateUserSettings, submitFridayWeight } from '../controllers/user.controller.js';

const router = Router();

// 同步 LINE 用戶資料
router.post('/sync', syncUser);

// 獲取用戶完整資料（用於 MePage）
router.get('/:userId/me', getUserMe);

// 獲取用戶資料
router.get('/:userId', getUser);

// 更新用戶設定
router.put('/:userId/settings', updateUserSettings);

// 提交週五體重記錄（用於 Ranking 頁面的快速補記錄）
router.post('/:userId/weight', submitFridayWeight);

export default router;


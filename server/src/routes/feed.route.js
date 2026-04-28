import { Router } from 'express';
import { getDailyFeed, createRecord } from '../controllers/feed.controller.js';

const router = Router();

// GET /api/feed/daily?date=2025-01-15&userId=U123&groupId=C456
router.get('/daily', getDailyFeed);

// POST /api/feed/records - 創建/更新記錄
router.post('/records', createRecord);

// TODO: 之後會添加其他路由
// router.put('/records/:recordId', updateRecord);
// router.delete('/records/:recordId', deleteRecord);
// router.post('/reactions', reactToRecord);
// router.post('/comments', commentOnRecord);

export default router;


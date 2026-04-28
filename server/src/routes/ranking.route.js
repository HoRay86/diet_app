import { Router } from 'express';
import { getWeeklyRanking } from '../controllers/ranking.controller.js';

const router = Router();

// GET /api/ranking/weekly?fridayDate=2025-01-17&groupId=C1234567890
router.get('/weekly', getWeeklyRanking);

export default router;


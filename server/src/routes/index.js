import { Router } from 'express';
import webhookRoute from "./webhook.route.js";
import usersRoute from "./users.route.js";
import feedRoute from "./feed.route.js";
import rankingRoute from "./ranking.route.js";

const router = Router();

// 健康檢查 / 開發測試
router.get("/", (req, res) => {
  res.json({ ok: true, message: "Hello Diet Tracker API" });
});

// LINE 會打這支 Webhook
router.use("/webhook", webhookRoute);

// API 路由
router.use("/api/users", usersRoute);
router.use("/api/feed", feedRoute);
router.use("/api/ranking", rankingRoute);

export default router;
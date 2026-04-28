import { Router } from 'express';
import crypto from 'crypto';
import { handleEvent } from "../services/line-service.js";

const router = Router();

function validateLineSignature(req, res, next) {
    const channelSecret = process.env.LINE_CHANNEL_SECRET;
    
    if (!channelSecret) {
        console.error("❌ LINE_CHANNEL_SECRET not found in environment variables");
        return res.status(500).send('Server configuration error');
    }
    
    const body = JSON.stringify(req.body);
    const signature = crypto
      .createHmac("sha256", channelSecret)
      .update(body)
      .digest("base64");
    const headerSignature = req.get("x-line-signature");

    if (signature !== headerSignature) {
        console.error("❌ LINE signature mismatch");
        return res.status(401).send('Unauthorized');
    }
    next();
}

router.post("/", validateLineSignature, async (req, res) => {
    try {
        const events = req.body.events || [];
        console.log("Received webhook with", events.length, "events");
        
        // LINE 要求 webhook 盡快回 200，處理事件可以 async
        // 但必須確保不會因為錯誤而影響回應
        Promise.all(events.map(ev => handleEvent(ev))).catch(err => {
          console.error("handleEvent error:", err);
          // 不阻止回應，只記錄錯誤
        });
        
        // 立即回應 200，讓 LINE 知道我們收到了
        res.status(200).send("ok");
    } catch (error) {
        console.error("Webhook processing error:", error);
        // 即使出錯也要回應 200，否則 LINE 會認為 webhook 失敗
        res.status(200).send("ok");
    }
  });
  
export default router;
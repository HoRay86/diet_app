import express from "express";
import routes from "./routes/index.js";
import "dotenv/config";
import "./config/env.js";

const app = express();

// CORS 設定 - 允許前端請求
app.use((req, res, next) => {
  const origin = req.headers.origin;
  
  // 允許的來源列表
  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000',
  ];
  
  // 檢查是否為允許的來源，或包含 ngrok/liff
  const isAllowed = origin && (
    allowedOrigins.includes(origin) ||
    origin.includes('ngrok') ||
    origin.includes('ngrok-free.dev') ||
    origin.includes('ngrok-free.app') ||
    origin.includes('liff.line.me')
  );
  
  if (isAllowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else if (origin) {
    // 開發模式：如果沒有設定 origin，也允許（可能是直接訪問 API）
    console.warn('⚠️ 未允許的來源:', origin);
  }
  
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  
  // 處理 preflight 請求
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
});

// 1) 這段先處理 /webhook，用 express.raw 讓我們能拿到原始字串
app.use("/webhook", express.raw({ type: "*/*" }));

// 2) 其他路徑才走一般 JSON parser
app.use(express.json());

// 把 express.raw 產生的 Buffer 轉回 JSON 給 webhook.route 用
app.use("/webhook", (req, res, next) => {
  if (Buffer.isBuffer(req.body)) {
    try {
      req.body = JSON.parse(req.body.toString("utf8"));
    } catch (e) {
      console.error("webhook JSON parse error", e);
      return res.status(400).send("bad request");
    }
  }
  next();
});

// 掛 routes
app.use("/", routes);

export default app;

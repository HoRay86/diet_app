# 🔧 配置詳情與 Q&A

> **快速導航**: [README.md](./README.md) | [QUICK_START.md](./QUICK_START.md) | [SETUP_GUIDE.md](./SETUP_GUIDE.md)

## 📚 目錄

1. [ngrok 配置](#ngrok-配置)
2. [LIFF 連接配置](#liff-連接配置)
3. [環境變數設置](#環境變數設置)
4. [LINE 設定](#line-設定)
5. [資料庫配置](#資料庫配置)
6. [常見問題 Q&A](#常見問題-qa)
7. [部署配置](#部署配置)

---

## ngrok 配置

### 什麼是 ngrok？

**ngrok** 是一個**內網穿透工具**，用於開發時讓外部服務（如 LINE）可以訪問你的本地服務器。

### 為什麼需要 ngrok？

1. **LINE Webhook 需要公網 URL**
   - LINE 服務器無法直接訪問你的 `localhost:3000`
   - ngrok 提供一個臨時的 HTTPS URL
   - LINE 可以通過這個 URL 訪問你的本地服務器

2. **LIFF 應用需要公網 URL**
   - LINE 需要在公網上訪問你的前端應用
   - ngrok 可以將本地 `localhost:5173` 暴露到公網

### 多隧道配置（推薦）

**創建配置文件** `~/.ngrok2/ngrok.yml`:

```yaml
version: "2"
authtoken: YOUR_NGROK_AUTH_TOKEN  # 從 https://dashboard.ngrok.com/get-started/your-authtoken 獲取

tunnels:
  backend:
    addr: 3000
    proto: http
    bind_tls: true
    
  frontend:
    addr: 5173
    proto: http
    bind_tls: true
```

**啟動所有隧道**:
```bash
ngrok start --all
```

**優點**:
- ✅ 可以同時運行多個隧道
- ✅ URL 更穩定（每次重啟會保持相同）
- ✅ 配置更清晰

**獲取 authtoken**:
1. 前往 [ngrok Dashboard](https://dashboard.ngrok.com/get-started/your-authtoken)
2. 登入你的帳號
3. 複製 authtoken
4. 執行：`ngrok config add-authtoken YOUR_TOKEN`

### 分別啟動（簡單方式）

**終端 1 - 後端**:
```bash
ngrok http 3000
```

**終端 2 - 前端**:
```bash
ngrok http 5173
```

---

## LIFF 連接配置

### LIFF 是什麼？

**LIFF (LINE Front-end Framework)** 讓你在 LINE 內建瀏覽器中運行網頁應用。

### 設置步驟

#### 1. 啟動前端服務器

```bash
cd web-liff
npm run dev
```

預期運行在 `http://localhost:5173`

#### 2. 啟動前端 ngrok

```bash
ngrok start frontend
# 或
ngrok http 5173
```

複製 HTTPS URL（例如：`https://yyyy-frontend.ngrok-free.app`）

#### 3. 設定 LINE LIFF Endpoint

1. 前往 [LINE Developers Console](https://developers.line.biz/console/)
2. 選擇你的 Channel
3. 進入 **LIFF** 設定頁面
4. 找到你的 LIFF 應用（ID: `2008389957-d4p6mBDn`）
5. 點擊 **Edit**
6. 設定 **Endpoint URL**: `https://yyyy-frontend.ngrok-free.app`
7. 設定 **Scope**:
   - ✅ `profile` - 取得用戶基本資料
   - ✅ `openid` - 使用 OpenID Connect
8. 設定 **Bot Link feature**: ✅ 啟用
9. 點擊 **Update** 儲存

#### 4. 測試 LIFF

1. 在 LINE 中打開你的 Bot
2. 發送 `熊仔` 或 `熊控仔`
3. 點擊主選單按鈕
4. 應該會打開 LIFF 應用

---

## 環境變數設置

### 前端環境變數

**文件**: `web-liff/.env`

```env
VITE_LIFF_ID=2008389957-d4p6mBDn
VITE_API_URL=http://localhost:3000
```

**注意**: Vite 要求環境變數前綴為 `VITE_` 才能在客戶端使用

### 後端環境變數

**文件**: `server/src/config/env.js`（已設置默認值，用於本地開發）

```javascript
// 環境變數默認值（僅用於本地開發）
PORT=3000
LINE_CHANNEL_SECRET=你的LINE_CHANNEL_SECRET
LINE_CHANNEL_ACCESS_TOKEN=你的LINE_CHANNEL_ACCESS_TOKEN
LIFF_ID=2008389957-d4p6mBDn
SUPABASE_URL=你的Supabase_URL
SUPABASE_ANON_KEY=你的Supabase_Key
```

**生產環境**: 應該使用 `.env` 文件或平台環境變數設定

---

## LINE 設定

### 1. Webhook URL 設定

**位置**: LINE Developers Console → Messaging API → Webhook URL

**設定步驟**:
1. 啟動後端 ngrok，複製 HTTPS URL
2. 填入: `https://xxxx-backend.ngrok-free.app/webhook`
3. 點擊 **Verify** 測試連接
4. 啟用 **Use webhook**

**注意**: 每次重啟 ngrok 後，如果 URL 改變，需要更新此設定

### 2. LIFF Endpoint URL 設定

**位置**: LINE Developers Console → LIFF → 你的 LIFF App

**設定步驟**:
1. 啟動前端 ngrok，複製 HTTPS URL
2. 填入: `https://yyyy-frontend.ngrok-free.app`
3. 確認 Scope 設定正確
4. 儲存設定

### 3. 獲取 LINE 憑證

1. 前往 [LINE Developers Console](https://developers.line.biz/console/)
2. 建立或選擇一個 Provider
3. 建立 Messaging API Channel
4. 複製 Channel Secret 和 Channel Access Token
5. 建立 LIFF App，複製 LIFF ID

---

## 資料庫配置

### Supabase 設置

1. **建立 Supabase 專案**
   - 前往 https://supabase.com/
   - 註冊/登入帳號
   - 建立新專案

2. **獲取憑證**
   - 在 Supabase Dashboard → Settings → API
   - 複製 Project URL（`SUPABASE_URL`）
   - 複製 anon public key（`SUPABASE_ANON_KEY`）

3. **執行 SQL Schema**
   - 在 Supabase Dashboard → SQL Editor
   - 複製 `server/src/config/database-schema.sql` 的內容
   - 執行建立資料表

4. **驗證資料表**
   - 在 Supabase Dashboard → Table Editor
   - 確認所有表都已建立（應該有 15 個表）

### 資料庫連接測試

**檢查連接**:
```bash
# 啟動後端服務器
npm run dev
```

**預期輸出**:
```
🚀 Server is running on port 3000
📊 Testing Supabase connection...
✅ Supabase 連接成功
```

如果連接失敗，檢查：
- `SUPABASE_URL` 和 `SUPABASE_ANON_KEY` 是否正確
- 資料表是否已建立
- RLS (Row Level Security) 政策是否正確

---

## 常見問題 Q&A

### ngrok 相關

**Q: ngrok URL 每次都不一樣？**  
A: 免費版 ngrok 每次啟動 URL 都會改變。解決方案：
- 使用配置文件 `ngrok.yml`，URL 會更穩定
- 每次重啟後更新 LINE 設定
- 或升級到付費版（固定域名）

**Q: 無法同時運行兩個 ngrok？**  
A: 使用配置文件同時啟動多個隧道：
```bash
ngrok start --all
```

**Q: `ERR_NGROK_8012 - connection refused`**  
A: 後端服務器沒有運行。確認 `npm run dev` 已啟動。

**Q: `502 Bad Gateway`**  
A: 檢查：
- 後端服務器是否運行
- 端口是否被占用：`lsof -i :3000`

---

### LIFF 相關

**Q: LIFF 無法打開或顯示錯誤？**  
A: 檢查：
1. LIFF Endpoint URL 設定是否正確
2. ngrok URL 是否改變但未更新
3. web-liff 服務器是否運行
4. 瀏覽器控制台錯誤訊息

**Q: LIFF 初始化失敗？**  
A: 檢查：
1. `VITE_LIFF_ID` 環境變數是否設定
2. LIFF ID 是否正確
3. 重啟 web-liff 開發服務器（環境變數變更需要重啟）

**Q: 無法獲取用戶資料？**  
A: 檢查：
1. LIFF Scope 是否啟用 `profile`
2. 用戶是否已授權
3. 檢查瀏覽器控制台的錯誤訊息

---

### 資料庫相關

**Q: Supabase 連接失敗？**  
A: 檢查：
1. `SUPABASE_URL` 和 `SUPABASE_ANON_KEY` 是否正確
2. 資料表是否已建立
3. RLS 政策是否正確設定
4. 檢查後端終端的錯誤訊息

**Q: 資料庫查詢錯誤？**  
A: 檢查：
1. 資料表是否存在
2. RLS 政策是否允許操作
3. 資料格式是否正確

**Q: 用戶同步失敗？**  
A: 檢查：
1. 後端服務器是否運行
2. `VITE_API_URL` 是否正確
3. CORS 設定是否正確
4. 資料庫連接是否正常

---

### API 相關

**Q: API 請求失敗，顯示 CORS 錯誤？**  
A: 已在後端添加 CORS 中間件。如果仍有問題，檢查：
- 後端 `app.js` 中的 CORS 設定
- 請求的 Origin 是否被允許

**Q: API 請求返回 404？**  
A: 檢查：
- API 路由是否正確實現
- 請求路徑是否正確
- 後端服務器是否運行

**Q: API 請求返回 500？**  
A: 檢查：
- 後端終端的錯誤日誌
- 資料庫連接是否正常
- 資料格式是否正確

---

### 開發環境相關

**Q: 端口被占用？**  
A: 
```bash
# 檢查端口占用
lsof -i :3000
lsof -i :5173

# 終止占用進程
kill -9 <PID>
```

**Q: 環境變數未生效？**  
A: 
- 前端：重啟開發服務器（Vite 需要重啟）
- 後端：重啟服務器
- 檢查環境變數文件位置和格式

---

## 部署配置

### Render（後端）部署

**配置文件**: `render.yaml`

**環境變數**:
```
PORT=3000
NODE_ENV=production
LINE_CHANNEL_SECRET=你的值
LINE_CHANNEL_ACCESS_TOKEN=你的值
LIFF_ID=你的值
SUPABASE_URL=你的Supabase_URL
SUPABASE_ANON_KEY=你的Supabase_Key
```

**部署檢查清單**: 參考 [DEPLOY_CHECKLIST.md](./DEPLOY_CHECKLIST.md)

### Vercel（前端）部署

**配置文件**: `web-liff/vercel.json`

**環境變數**:
```
VITE_LIFF_ID=你的LIFF_ID
VITE_API_URL=https://你的render-url.onrender.com
```

**詳細步驟**: 參考 [DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md)

---

## 📚 相關文檔

- [快速啟動](./QUICK_START.md) - 日常開發啟動步驟
- [完整設置指南](./SETUP_GUIDE.md) - 第一次設置的詳細步驟
- [部署指南](./DEPLOY_GUIDE.md) - 正式環境部署步驟
- [API 文檔](./API_DEVELOPMENT.md) - API 開發指南


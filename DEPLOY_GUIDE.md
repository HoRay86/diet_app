# 🚀 部署步驟指南

> **快速導航**: [README.md](./README.md) | [SETUP_GUIDE.md](./SETUP_GUIDE.md) | [CONFIG_AND_QA.md](./CONFIG_AND_QA.md)

## 📋 部署前檢查清單

### 代碼準備
- [x] ✅ Supabase 客戶端已安裝 (`@supabase/supabase-js`)
- [x] ✅ 數據庫連接配置已建立 (`server/src/config/db.js`)
- [x] ✅ 數據表結構 SQL 已準備 (`server/src/config/database-schema.sql`)
- [x] ✅ 環境變數配置已更新
- [x] ✅ Render 配置文件已建立 (`render.yaml`)
- [x] ✅ Vercel 配置文件已建立 (`web-liff/vercel.json`)
- [x] ✅ .gitignore 已設定

### Supabase 設置
- [x] ✅ 建立 Supabase 專案
- [x] ✅ 執行 SQL Schema（`server/src/config/database-schema.sql`）
- [x] ✅ 獲取 `SUPABASE_URL` 和 `SUPABASE_ANON_KEY`
- [x] ✅ 驗證數據表已建立（15 個表）

### GitHub Repository
- [ ] ⏳ 代碼已推送到 GitHub（準備部署時執行）
- [ ] ⏳ Repository 是 public 或已連接 Render/Vercel（準備部署時執行）

### 部署準備
- [ ] ⏳ 後端 API 基本功能已完成
- [ ] ⏳ 前端代碼已完成
- [ ] ⏳ 環境變數已準備（生產環境）

---

## 第一步：設置 Supabase 數據庫

### 1.1 建立 Supabase 專案

1. 前往 https://supabase.com/
2. 註冊/登入帳號
3. 點擊 "New Project"
4. 填寫專案資訊：
   - **Name**: `diet-tracker`（或你喜歡的名稱）
   - **Database Password**: 設定一個強密碼（記下來！）
   - **Region**: 選擇離你最近的區域（例如：Taiwan, Singapore）
5. 點擊 "Create new project"
6. 等待專案建立完成（約 1-2 分鐘）

### 1.2 獲取 Supabase 憑證

1. 在 Supabase Dashboard，點擊左側選單的 **Settings** → **API**
2. 記下以下資訊：
   - **Project URL**（例如：`https://xxxxx.supabase.co`）
     - 這就是 `SUPABASE_URL`
   - **anon public key**（長字串）
     - 這就是 `SUPABASE_ANON_KEY`

### 1.3 執行 SQL Schema

1. 在 Supabase Dashboard，點擊左側選單的 **SQL Editor**
2. 點擊 "New query"
3. 複製 `server/src/config/database-schema.sql` 的全部內容
4. 貼上到 SQL Editor
5. 點擊 "Run" 執行
6. 確認所有表都建立成功（應該會看到 "Success" 訊息）

### 1.4 驗證數據表

1. 在 Supabase Dashboard，點擊左側選單的 **Table Editor**
2. 確認以下表都已建立：
   - ✅ `users`
   - ✅ `weight_records`
   - ✅ `meal_records`
   - ✅ `water_records`
   - ✅ `poop_records`
   - ✅ `other_records`
   - ✅ `groups`
   - ✅ `group_members`

---

## 第二步：部署後端到 Render

### 2.1 準備 GitHub Repository

1. 確保代碼已推送到 GitHub：
   ```bash
   git add .
   git commit -m "feat: 準備部署"
   git push origin main
   ```

### 2.2 在 Render 建立服務

1. 前往 https://render.com/
2. 註冊/登入（可以使用 GitHub 帳號）
3. 點擊 "New" → "Web Service"
4. 連接你的 GitHub repository (`diet-tracker`)
5. 設定服務：
   - **Name**: `diet-tracker-api`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server/src/server.js`
   - **Root Directory**: `/`（根目錄）

### 2.3 設定環境變數

在 Render Dashboard 的服務頁面，點擊 "Environment" 標籤，添加以下環境變數：

```
PORT=3000
NODE_ENV=production
LINE_CHANNEL_SECRET=你的LINE_CHANNEL_SECRET
LINE_CHANNEL_ACCESS_TOKEN=你的LINE_CHANNEL_ACCESS_TOKEN
LIFF_ID=你的LIFF_ID
SUPABASE_URL=你的Supabase_Project_URL
SUPABASE_ANON_KEY=你的Supabase_Anon_Key
```

### 2.4 部署

1. 點擊 "Create Web Service"
2. Render 會自動開始建置和部署
3. 等待部署完成（約 2-5 分鐘）
4. 記下 Render 提供的 URL（例如：`https://diet-tracker-api.onrender.com`）

### 2.5 部署後檢查

- [ ] ⏳ 服務器成功啟動
- [ ] ⏳ 可以訪問根路徑：`https://你的url.onrender.com/`
- [ ] ⏳ 數據庫連接測試成功（查看日誌）
- [ ] ⏳ 記下 Render URL：`________________`

### 2.6 測試後端

```bash
curl https://你的render-url.onrender.com/
# 應該返回：{"ok":true,"message":"Hello Diet Tracker API"}
```

---

## 第三步：部署前端到 Vercel

### 3.1 在 Vercel 建立專案

1. 前往 https://vercel.com/
2. 註冊/登入（可以使用 GitHub 帳號）
3. 點擊 "Add New" → "Project"
4. 導入你的 GitHub repository (`diet-tracker`)
5. 設定專案：
   - **Framework Preset**: `Vite`
   - **Root Directory**: `web-liff`
   - **Build Command**: `npm run build`（自動偵測）
   - **Output Directory**: `dist`（自動偵測）

### 3.2 設定環境變數

在 Vercel 專案設定中，添加環境變數：

```
VITE_LIFF_ID=你的LIFF_ID
VITE_API_URL=https://你的render-url.onrender.com
```

**注意**：Vercel 需要重新部署才會載入新的環境變數

### 3.3 部署

1. 點擊 "Deploy"
2. 等待建置完成（約 1-2 分鐘）
3. 記下 Vercel 提供的 URL（例如：`https://diet-tracker.vercel.app`）

### 3.4 部署後檢查

- [ ] ⏳ 建置成功
- [ ] ⏳ 可以訪問：`https://你的url.vercel.app`
- [ ] ⏳ LIFF App 可以正常載入
- [ ] ⏳ 記下 Vercel URL：`________________`

### 3.5 更新前端 API 配置

如果前端需要連接到後端 API，更新 `web-liff/src/lib/apiClient.js`（如果有的話）

---

## 第四步：更新 LINE 設定

### 4.1 更新 Webhook URL

1. 前往 https://developers.line.biz/console/
2. 選擇你的 Channel
3. 進入 **Messaging API** 頁面
4. 找到 **Webhook URL**
5. 更新為：`https://你的render-url.onrender.com/webhook`
6. 點擊 "Verify" 測試連接
7. 啟用 **Use webhook**

### 4.2 更新 LIFF App Endpoint URL

1. 在 LINE Developers Console，進入 **LIFF** 頁面
2. 選擇你的 LIFF App
3. 更新 **Endpoint URL** 為：`https://你的vercel-url.vercel.app`
4. 儲存設定

### 4.3 LINE 設定檢查清單

**Webhook URL**:
- [ ] ⏳ 更新 LINE Developers Console 的 Webhook URL
- [ ] ⏳ 新 URL：`https://你的render-url.onrender.com/webhook`
- [ ] ⏳ 點擊 "Verify" 測試成功
- [ ] ⏳ 啟用 "Use webhook"

**LIFF App**:
- [ ] ⏳ 更新 LIFF App 的 Endpoint URL
- [ ] ⏳ 新 URL：`https://你的vercel-url.vercel.app`
- [ ] ⏳ 儲存設定

---

## 第五步：測試完整流程

### 5.1 測試 LINE Bot

1. 在 LINE 中輸入 `熊仔` 或 `熊控仔`
2. 應該看到 Flex Message 主選單
3. 點擊「體重排名」按鈕
4. 應該看到排名列表（目前是假數據）

### 5.2 測試 Webhook

檢查 Render 的日誌，確認：
- ✅ Webhook 請求已接收
- ✅ 沒有錯誤訊息

---

## 🔧 疑難排解與常見問題

### Render 部署失敗

1. **檢查日誌**：在 Render Dashboard 查看 Build Logs
2. **常見問題**：
   - 環境變數未設定 → 檢查 Environment 標籤
   - 依賴安裝失敗 → 檢查 `package.json`
   - 啟動命令錯誤 → 確認 Start Command 是 `node server/src/server.js`

### Vercel 部署失敗

1. **檢查建置日誌**：在 Vercel Dashboard 查看
2. **常見問題**：
   - 找不到 `web-liff` 目錄 → 確認 Root Directory 設定為 `web-liff`
   - 環境變數未載入 → 需要重新部署

### Supabase 連接失敗

1. **檢查環境變數**：確認 `SUPABASE_URL` 和 `SUPABASE_ANON_KEY` 正確
2. **檢查 RLS 政策**：確認 Row Level Security 政策正確設定
3. **測試連接**：使用 Supabase Dashboard 的 SQL Editor 測試查詢

### LINE Webhook 無法接收

1. **檢查 URL**：確認 Webhook URL 正確
2. **檢查簽名驗證**：確認 `LINE_CHANNEL_SECRET` 正確
3. **測試本地**：使用 ngrok 本地測試

### 常見問題 Q&A

**Q: Render 免費方案會休眠怎麼辦？**

**A**: 
- 第一次請求會需要等待 30-60 秒喚醒服務器
- 可以使用 cron job 每 10 分鐘 ping 一次保持活躍
- 或升級到付費方案（$7/月）

**Q: 前端可以部署在 GitHub Pages 嗎？**

**A**: 
- 可以，但 Vercel 更簡單
- GitHub Pages 需要額外配置 SPA routing
- Vercel 免費且功能更強大

**Q: 需要購買域名嗎？**

**A**: 
- 不需要！Render 和 Vercel 都提供免費的子域名
- 如果要自定義域名，需要購買（約 $10-15/年）

**Q: Firebase vs Supabase？**

**A**: 
- **Supabase 推薦**：PostgreSQL，適合關聯式數據，查詢功能強大
- **Firebase**：NoSQL，適合簡單結構，但查詢限制較多

---

## 📊 成本估算

### 免費方案（適合初期開發）

- **後端（Render）**: 免費（但會休眠，15分鐘無活動後）
  - 或 $7/月（always on）
- **前端（Vercel）**: 完全免費
- **數據庫（Supabase）**: 免費（500MB 存儲）

**總計**: $0-7/月

### 付費方案（生產環境推薦）

- **後端（Render）**: $7/月（always on，512MB RAM）
- **前端（Vercel）**: 免費
- **數據庫（Supabase Pro）**: $25/月（如果需要更多存儲）

**總計**: $32/月起

---

## 🏗️ 項目架構說明

### 📁 目錄結構

```
diet-tracker/
├── node_modules/          # 後端依賴（Express, dotenv, node-fetch 等）
├── package.json           # 後端 package.json
├── server/                # 後端代碼
│   └── src/
│       ├── app.js         # Express 應用
│       ├── server.js      # 啟動服務器
│       └── ...
└── web-liff/              # 前端 LIFF 應用（獨立項目）
    ├── node_modules/      # 前端依賴（React, Vite, @line/liff 等）
    ├── package.json       # 前端 package.json
    └── src/
        └── ...
```

### ✅ node_modules 結構

1. **後端和前端是兩個獨立的項目**
   - 根目錄的 `node_modules`：後端依賴（Express, node-fetch）
   - `web-liff/node_modules`：前端依賴（React, Vite, @line/liff）

2. **這是標準的 monorepo 結構**
   - 兩個項目有各自的 `package.json`
   - 各自管理自己的依賴
   - 互不干擾

3. **優點**：
   - ✅ 版本管理清晰
   - ✅ 不會有依賴衝突
   - ✅ 部署時可以分別打包

---

## 📝 部署資訊記錄

```
Render URL:     https://________________.onrender.com
Vercel URL:     https://________________.vercel.app
Supabase URL:   https://________________.supabase.co
LIFF ID:        ________________
```

---

## 🧪 功能測試檢查清單

### LINE Bot 測試
- [ ] ⏳ 輸入 `熊仔` → 顯示主選單
- [ ] ⏳ 點擊「體重排名」→ 顯示排名
- [ ] ⏳ 輸入 `體重紀錄` → 顯示排名
- [ ] ⏳ 輸入 `教學` → 顯示教學訊息
- [ ] ⏳ 輸入 `午餐:牛肉麵` → 記錄成功

### 後端 API 測試
- [ ] ⏳ `GET /` → 返回 `{"ok":true}`
- [ ] ⏳ `POST /webhook` → 正確處理 LINE webhook
- [ ] ⏳ `GET /api/users/:userId` → 返回用戶資料
- [ ] ⏳ `POST /api/users/sync` → 同步用戶成功

### 前端測試
- [ ] ⏳ LIFF App 可以正常載入
- [ ] ⏳ 可以獲取用戶資料
- [ ] ⏳ 介面正常顯示
- [ ] ⏳ 所有頁面功能正常

---

## 📝 後續優化

1. **數據庫連接測試**：在應用啟動時測試 Supabase 連接
2. **錯誤處理**：添加完整的錯誤處理和日誌
3. **數據驗證**：添加輸入驗證
4. **API 文檔**：為 API endpoints 建立文檔
5. **監控**：設置應用監控（例如：Sentry）

---

## 🎉 完成！

部署完成後，你的應用就可以：
- ✅ 24/7 運行（Render 免費方案會休眠，付費方案 always on）
- ✅ 自動部署（GitHub push 後自動部署）
- ✅ 數據持久化（Supabase 數據庫）
- ✅ 前端全球 CDN（Vercel）

現在可以開始開發實際功能了！



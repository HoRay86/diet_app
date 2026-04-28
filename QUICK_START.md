# ⚡ 快速啟動指南

> **快速導航**: [README.md](./README.md) | [SETUP_GUIDE.md](./SETUP_GUIDE.md) | [CONFIG_AND_QA.md](./CONFIG_AND_QA.md)  
> **第一次設置？** 請先參考 [SETUP_GUIDE.md](./SETUP_GUIDE.md)  
> **遇到問題？** 查看 [CONFIG_AND_QA.md](./CONFIG_AND_QA.md)

## 🚀 日常開發啟動步驟

### 1. 啟動後端服務器

```bash
npm run dev
```

**預期輸出**:
```
🚀 Server is running on port 3000
📊 Testing Supabase connection...
✅ Supabase 連接成功
```

---

### 2. 啟動前端服務器

**終端 2**:
```bash
cd web-liff
npm run dev
```

**預期輸出**:
```
➜  Local:   http://localhost:5173/
```

---

### 3. 啟動 ngrok 隧道（⚠️ 必須分別啟動兩個）

**⚠️ 重要**：ngrok 免費版同時啟動多個隧道會共用同一個域名，必須分別啟動！

**終端 3 - 後端隧道**:
```bash
ngrok http 3000
```
或使用腳本：
```bash
./start-ngrok-backend.sh
```

**預期輸出**:
```
Forwarding    https://xxxx-backend.ngrok-free.app -> http://localhost:3000
```

**終端 4 - 前端隧道**:
```bash
ngrok http 5173
```
或使用腳本：
```bash
./start-ngrok-frontend.sh
```

**預期輸出**:
```
Forwarding    https://yyyy-frontend.ngrok-free.app -> http://localhost:5173
```

**重要**: 
- ✅ 兩個 URL 的域名部分**必須不同**（`xxxx-backend` ≠ `yyyy-frontend`）
- ✅ 後端 URL → 更新到 LINE Developers Console → Messaging API → Webhook URL
- ✅ 前端 URL → 更新到 LINE Developers Console → LIFF → Endpoint URL

**❌ 不要使用**：
- `ngrok start backend frontend`（會共用同一個域名）
- `ngrok start --all`（會共用同一個域名）

**詳細說明**: 請參考 [NGROK_SETUP.md](./NGROK_SETUP.md)

---

## 📋 啟動檢查清單

### 服務狀態
- [ ] 後端服務器運行在 `localhost:3000`
- [ ] 後端 ngrok 運行並轉發到 `localhost:3000`
- [ ] 前端服務器運行在 `localhost:5173`
- [ ] 前端 ngrok 運行並轉發到 `localhost:5173`

### LINE 設定
- [ ] LINE Webhook URL 已更新（使用後端 ngrok URL）
- [ ] LIFF Endpoint URL 已更新（使用前端 ngrok URL）
- [ ] Webhook 驗證成功（在 LINE Developers Console 點擊 Verify）

### 測試功能
- [ ] 在 LINE 發送 `熊仔` → 應該收到 Flex Message 主選單
- [ ] 點擊主選單按鈕 → 應該打開 LIFF 應用
- [ ] LIFF 應用正常顯示，Header 顯示用戶名稱

---

## 🔧 快速測試

### 測試後端 API

```bash
# 健康檢查
curl http://localhost:3000/

# 測試用戶同步（替換為實際的 LINE userId）
curl -X POST http://localhost:3000/api/users/sync \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "U1234567890",
    "displayName": "測試用戶",
    "pictureUrl": "https://example.com/photo.jpg"
  }'
```

### 測試前端

- 打開瀏覽器訪問: `http://localhost:5173`
- 或通過 ngrok URL 訪問: `https://yyyy-frontend.ngrok-free.app`

---

## ⚠️ 常見問題快速解決

### 問題：後端無法連接 Supabase

**解決**:
1. 檢查 `server/src/config/env.js` 中的 Supabase 配置
2. 確認環境變數已正確設置
3. 重啟服務器

### 問題：ngrok URL 改變

**解決**:
1. 更新 LINE Developers Console 中的 Webhook URL
2. 更新 LIFF Endpoint URL

### 問題：LIFF 無法打開

**解決**:
1. 確認前端服務器運行中
2. 確認 ngrok 前端隧道運行中
3. 確認 LIFF Endpoint URL 正確

**更多問題**: 查看 [CONFIG_AND_QA.md](./CONFIG_AND_QA.md)

---

## 📚 相關文檔

- [完整設置指南](./SETUP_GUIDE.md) - 第一次設置時的詳細步驟
- [配置和 Q&A](./CONFIG_AND_QA.md) - 詳細配置說明和問題排查
- [開發進度](./NEXT_STEPS.md) - 當前開發狀態和待辦事項
- [API 文檔](./API_DEVELOPMENT.md) - API 開發指南

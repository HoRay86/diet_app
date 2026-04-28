# 🚀 Diet Tracker 完整設置指南

> **快速導航**: [README.md](./README.md) | [QUICK_START.md](./QUICK_START.md) | [CONFIG_AND_QA.md](./CONFIG_AND_QA.md)

## 📋 目錄

1. [項目概述](#項目概述)
2. [快速開始（已完成）](#快速開始已完成)
3. [開發環境設置](#開發環境設置)
4. [部署流程](#部署流程)
5. [相關文檔索引](#相關文檔索引)

---

## 項目概述

### 架構說明

```
┌─────────────────────────────────────────────────────┐
│  LINE Bot & LIFF 前端應用                           │
│  - LINE Bot: 聊天機器人功能                         │
│  - LIFF App: 網頁應用（在 LINE 中打開）             │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│  後端服務器 (Express API)                           │
│  - 接收 LINE Webhook                                │
│  - 處理業務邏輯                                     │
│  - 連接 Supabase 資料庫                             │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│  Supabase (PostgreSQL 資料庫)                       │
│  - 用戶資料                                         │
│  - 飲食記錄                                         │
│  - 體重記錄                                         │
│  - 群組資料                                         │
└─────────────────────────────────────────────────────┘
```

### 技術棧

- **後端**: Node.js + Express
- **前端**: React + Vite (LIFF)
- **資料庫**: Supabase (PostgreSQL)
- **部署**: Render (後端) + Vercel (前端)

---

## 快速開始（已完成）✅

### 📊 當前完成狀態

| 項目 | 狀態 | 說明 |
|------|------|------|
| 資料庫設置 | ✅ 完成 | Supabase 專案已建立，15 個表已建立 |
| 後端服務器 | ✅ 完成 | 運行在 `localhost:3000` |
| ngrok 配置 | ✅ 完成 | 配置文件已建立，支援多隧道 |
| LINE Webhook | ✅ 完成 | 已連接並測試成功 |
| LIFF 前端 | ✅ 完成 | 運行在 `localhost:5173`，已連接 |
| 後端 API | ⏳ 開發中 | 需要實作 API endpoints |
| 前端 API 連接 | ⏳ 待完成 | 需要連接後端 API |
| 正式部署 | ⏳ 待完成 | 等 API 開發完成後 |

### ✅ 已完成步驟詳解

#### 1. 資料庫設置 ✅

**完成項目**:
- [x] Supabase 專案已建立
- [x] 資料表已建立（15 個表）
- [x] 資料庫連接已配置
- [x] 資料庫結構文檔已建立

**驗證方法**:
```sql
-- 在 Supabase SQL Editor 中執行
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
-- 應該看到 15 個表
```

**相關文檔**: 
- [資料庫結構說明](./server/src/config/DATABASE_SCHEMA_DOCS.md) - 詳細的表結構和用途
- [資料庫變更記錄](./server/src/config/DATABASE_CHANGES.md) - 結構變更歷史

#### 2. 後端服務器設置 ✅

**完成項目**:
- [x] 後端服務器運行在 `localhost:3000`
- [x] LINE Webhook 已連接
- [x] 資料庫連接測試成功
- [x] 環境變數已配置

**啟動命令**:
```bash
npm run dev
```

**驗證方法**:
- 瀏覽器訪問 `http://localhost:3000`
- 在 LINE 發送 `熊仔` → 應該收到 Flex Message

**相關文檔**: [QUICK_START.md](./QUICK_START.md)

#### 3. ngrok 設置 ✅

**完成項目**:
- [x] ngrok 配置文件已建立（`~/.ngrok2/ngrok.yml`）
- [x] 後端隧道已配置（`backend` → `localhost:3000`）
- [x] 前端隧道已配置（`frontend` → `localhost:5173`）

**啟動命令**:
```bash
# 方式 1：使用配置文件（推薦）- 同時啟動兩個隧道
ngrok start --all

# 方式 2：分別啟動（如果 --all 不工作）
ngrok start backend   # 後端隧道（終端 1）
ngrok start frontend  # 前端隧道（終端 2）
```

**驗證方法**:
- ngrok Web Interface: `http://127.0.0.1:4040`
- 應該看到兩個隧道運行

**相關文檔**: [ngrok 設置說明](./NGROK_SETUP.md)

#### 4. LINE Webhook 設置 ✅

**完成項目**:
- [x] LINE Webhook URL 已設定
- [x] Webhook 驗證成功
- [x] Bot 可以接收訊息

**設定位置**: [LINE Developers Console](https://developers.line.biz/console/) → Messaging API → Webhook URL

**當前設定**: `https://你的ngrok-backend-url.ngrok-free.app/webhook`

**注意**: 每次重啟 ngrok 後，如果 URL 改變，需要更新此設定

#### 5. LIFF 前端設置 ✅

**完成項目**:
- [x] web-liff 開發服務器運行在 `localhost:5173`
- [x] LIFF 初始化代碼已啟用
- [x] 環境變數已配置（`VITE_LIFF_ID`）
- [x] Vite 配置已更新（允許 ngrok 域名）
- [x] LIFF Endpoint URL 已設定

**啟動命令**:
```bash
cd web-liff
npm run dev
```

**驗證方法**:
- 在 LINE 中點擊 Bot 主選單按鈕 → 應該打開 LIFF 應用
- 瀏覽器訪問 ngrok 前端 URL → 應該看到前端應用

**相關文檔**: [LIFF 連接指南](./CONNECT_LIFF.md)

---

## 開發環境設置

### 📌 當前開發環境架構

```
┌─────────────────────────────────────────────────────┐
│  LINE 服務器                                        │
│  - Webhook: https://xxxx-backend.ngrok-free.app/webhook
│  - LIFF: https://yyyy-frontend.ngrok-free.app      │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│  ngrok (後端隧道)                                   │
│  https://xxxx-backend.ngrok-free.app               │
│  → localhost:3000 (後端服務器)                     │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│  後端服務器 (localhost:3000)                        │
│  - Express API                                       │
│  - LINE Webhook 處理                                 │
│  - Supabase 連接                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  ngrok (前端隧道)                                   │
│  https://yyyy-frontend.ngrok-free.app              │
│  → localhost:5173 (web-liff 前端)                  │
└─────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────┐
│  web-liff 前端 (localhost:5173)                     │
│  - React + Vite                                      │
│  - LIFF SDK                                          │
│  - 前端 UI                                           │
└─────────────────────────────────────────────────────┘
```

### 🚀 日常開發啟動流程

#### 步驟 1：啟動所有服務

**終端 1：後端服務器**
```bash
npm run dev
```
**預期輸出**: `🚀 Server is running on port 3000`

**終端 2：後端 ngrok（Webhook）**
```bash
ngrok start backend
# 或使用配置文件
ngrok start --all
```
**預期輸出**: 
```
Forwarding    https://xxxx-backend.ngrok-free.app -> http://localhost:3000
```

**終端 3：前端服務器**
```bash
cd web-liff
npm run dev
```
**預期輸出**: 
```
➜  Local:   http://localhost:5173/
```

**終端 4：前端 ngrok（LIFF）**
```bash
ngrok start frontend
# 或如果使用 --all，會同時啟動
```
**預期輸出**: 
```
Forwarding    https://yyyy-frontend.ngrok-free.app -> http://localhost:5173
```

#### 步驟 2：更新 LINE 設定（如果 ngrok URL 改變）

**更新 Webhook URL**:
1. 前往 [LINE Developers Console](https://developers.line.biz/console/)
2. 選擇你的 Channel
3. 進入 **Messaging API** 設定
4. 更新 **Webhook URL**: `https://xxxx-backend.ngrok-free.app/webhook`
5. 點擊 **Verify** 測試連接

**更新 LIFF Endpoint URL**:
1. 在 LINE Developers Console，進入 **LIFF** 頁面
2. 選擇你的 LIFF App（ID: `2008389957-d4p6mBDn`）
3. 更新 **Endpoint URL**: `https://yyyy-frontend.ngrok-free.app`
4. 儲存設定

#### 步驟 3：測試功能

**測試 LINE Bot**:
- 在 LINE 中輸入 `熊仔` → 應該看到 Flex Message 主選單
- 點擊按鈕 → 應該打開 LIFF 應用

**測試 LIFF**:
- 在 LINE 中打開 LIFF → 應該看到前端應用
- 檢查用戶資料是否正確載入

---

## 部署流程

### 📍 當前狀態

- ✅ 本地開發環境已設置
- ✅ 資料庫已建立
- ⏳ 後端 API 功能開發中
- ⏳ 前端與後端 API 連接中
- ⏳ 正式環境部署（待完成）

### 🎯 部署前準備

部署前需要完成的項目和詳細步驟，請參考：
- [部署步驟指南](./DEPLOY_GUIDE.md) - 完整的部署步驟和檢查清單
- [開發進度](./NEXT_STEPS.md) - 當前開發狀態和待辦事項

---

## 相關文檔索引

### 📚 核心設置文檔

| 文檔 | 用途 | 何時使用 |
|------|------|----------|
| [SETUP_GUIDE.md](./SETUP_GUIDE.md) | 📖 主設置指南（本文件） | 第一次設置或查看整體流程 |
| [QUICK_START.md](./QUICK_START.md) | ⚡ 快速啟動 | 快速啟動開發環境 |
| [CONNECT_LIFF.md](./CONNECT_LIFF.md) | 🔗 LIFF 連接 | 設置或故障排除 LIFF |
| [NGROK_SETUP.md](./NGROK_SETUP.md) | 🔧 ngrok 配置 | 設置或故障排除 ngrok |

### 📊 資料庫文檔

| 文檔 | 用途 | 何時使用 |
|------|------|----------|
| [DATABASE_SCHEMA_DOCS.md](./server/src/config/DATABASE_SCHEMA_DOCS.md) | 📋 資料庫結構說明 | 了解資料表用途和設計 |
| [DATABASE_CHANGES.md](./server/src/config/DATABASE_CHANGES.md) | 📝 變更記錄 | 查看資料庫結構變更 |

### 🚀 部署文檔

| 文檔 | 用途 | 何時使用 |
|------|------|----------|
| [DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md) | 📖 詳細部署步驟 | 正式環境部署時 |
| [DEPLOY_CHECKLIST.md](./DEPLOY_CHECKLIST.md) | ✅ 部署檢查清單 | 部署前後檢查 |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | 💡 部署方案說明 | 選擇部署方案時 |

### 📖 項目文檔

| 文檔 | 用途 | 何時使用 |
|------|------|----------|
| [README.md](./README.md) | 📚 項目概述 | 了解項目整體 |
| [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) | 🏗️ 專案結構 | 了解代碼組織 |
| [NEXT_STEPS.md](./NEXT_STEPS.md) | 🎯 下一步計劃 | 開發計劃 |

---

## 🎯 開發流程圖

### 第一次設置（已完成）✅

```
1. 設置 Supabase 資料庫
   ↓
2. 執行 SQL Schema
   ↓
3. 配置後端環境變數
   ↓
4. 啟動後端服務器
   ↓
5. 配置 ngrok（後端）
   ↓
6. 設置 LINE Webhook
   ↓
7. 配置前端環境變數
   ↓
8. 啟動前端服務器
   ↓
9. 配置 ngrok（前端）
   ↓
10. 設置 LINE LIFF Endpoint
   ↓
11. 測試連接 ✅
```

### 日常開發流程

```
1. 啟動後端服務器 (npm run dev)
   ↓
2. 啟動後端 ngrok (ngrok start backend)
   ↓
3. 啟動前端服務器 (cd web-liff && npm run dev)
   ↓
4. 啟動前端 ngrok (ngrok start frontend)
   ↓
5. 開發功能
   ↓
6. 測試（LINE Bot + LIFF）
```

### 部署流程（待完成）⏳

```
1. 完成後端 API 開發
   ↓
2. 推送到 GitHub
   ↓
3. 部署後端到 Render
   ↓
4. 部署前端到 Vercel
   ↓
5. 更新 LINE Webhook URL
   ↓
6. 更新 LINE LIFF Endpoint URL
   ↓
7. 測試生產環境
```

---

## 🔧 常見問題快速參考

### ngrok 問題

**Q: ngrok URL 每次都不一樣？**
- A: 免費版正常現象，每次重啟後更新 LINE 設定即可
- 參考: [NGROK_SETUP.md](./NGROK_SETUP.md)

**Q: 無法同時運行兩個 ngrok？**
- A: 使用配置文件 `ngrok start --all`
- 參考: [NGROK_SETUP.md](./NGROK_SETUP.md#方案-1使用-ngrok-配置文件推薦)

### LIFF 問題

**Q: LIFF 無法打開？**
- A: 檢查 LIFF Endpoint URL、ngrok 是否運行、前端服務器是否運行
- 參考: [CONNECT_LIFF.md](./CONNECT_LIFF.md#⚠️-常見問題)

**Q: Vite 阻止 ngrok 域名？**
- A: 已配置 `allowedHosts`，重啟開發服務器即可
- 參考: [CONNECT_LIFF.md](./CONNECT_LIFF.md)

### 資料庫問題

**Q: 資料庫連接失敗？**
- A: 檢查 `SUPABASE_URL` 和 `SUPABASE_ANON_KEY` 環境變數
- 參考: [DATABASE_SCHEMA_DOCS.md](./server/src/config/DATABASE_SCHEMA_DOCS.md)

---

## 📝 下一步開發任務

詳細的開發任務和待辦事項，請參考：
- [開發進度與待辦](./NEXT_STEPS.md) - 完整的開發任務清單
- [API 開發文檔](./API_DEVELOPMENT.md) - API 開發詳細說明

---

## 🔗 快速連結

### LINE 相關
- [LINE Developers Console](https://developers.line.biz/console/)
- [LINE Messaging API 文檔](https://developers.line.biz/zh-hant/docs/messaging-api/)
- [LINE LIFF API 文檔](https://developers.line.biz/zh-hant/docs/liff/)

### 部署平台
- [Render Dashboard](https://dashboard.render.com/)
- [Vercel Dashboard](https://vercel.com/dashboard)
- [Supabase Dashboard](https://supabase.com/dashboard)

### 開發工具
- [ngrok Dashboard](https://dashboard.ngrok.com/)
- [ngrok Web Interface](http://127.0.0.1:4040)（本地）

---

## 📞 需要幫助？

如果遇到問題，請檢查：

1. **相關文檔** - 查看上面的文檔索引
2. **常見問題** - 查看各文檔的 "常見問題" 章節
3. **日誌** - 檢查服務器終端和瀏覽器控制台
4. **ngrok Web Interface** - 查看請求詳情 (`http://127.0.0.1:4040`)

---

**最後更新**: 2024-01-XX  
**當前狀態**: 開發環境設置完成 ✅，後端 API 開發中 ⏳


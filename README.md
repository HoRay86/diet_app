# 🐻 Diet Tracker - 熊控仔飲控小幫手

> 一個基於 LINE Bot 的飲食控制追蹤系統，讓用戶可以通過 LINE 聊天機器人記錄飲食、體重、飲水等數據，並與群組成員分享進度。

---

## 🚀 快速導航

### 📖 開始使用

| 文檔 | 說明 | 何時使用 |
|------|------|----------|
| **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** | 📖 完整設置指南 | 第一次設置或查看整體流程 |
| **[QUICK_START.md](./QUICK_START.md)** | ⚡ 快速啟動指南 | 日常開發時快速啟動服務 |

### 🔧 配置與開發

| 文檔 | 說明 | 何時使用 |
|------|------|----------|
| **[CONFIG_AND_QA.md](./CONFIG_AND_QA.md)** | 🔧 配置詳情與 Q&A | 配置細節、問題排查 |
| **[API_DEVELOPMENT.md](./API_DEVELOPMENT.md)** | 📚 API 開發文檔 | 開發後端 API 時參考 |
| **[NEXT_STEPS.md](./NEXT_STEPS.md)** | 📋 開發進度與待辦 | 查看當前進度和下一步計劃 |

### 📦 部署相關

| 文檔 | 說明 | 何時使用 |
|------|------|----------|
| **[DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md)** | 🚀 部署步驟指南 | 準備部署到正式環境（包含檢查清單） |


---

## 📱 項目概述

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

## ✨ 主要功能

### 🤖 LINE Bot 功能

- **🐻 熊控仔飲控小幫手**
  - 透過 LINE 聊天機器人快速記錄飲食和體重數據
  - 支援多種記錄格式：餐期、飲水、體重、排便、運動等
  - 智能解析用戶輸入，自動分類記錄類型
  
- **📊 體重排名系統**
  - 週度體重變化排名（支援減重/增重目標）
  - 統一混合排序：減重和增重目標可一起排序比較
  - 智能判斷進步情況，自動給予鼓勵或提醒
  - 支援 @mention 標記功能，個人化鼓勵訊息
  
- **🎯 Flex Message 互動介面**
  - 精美的 Flex Message 主選單
  - 體重排名視覺化展示
  - 一鍵開啟 LIFF 網頁應用
  - 快速指令按鈕

### 📱 LIFF 前端應用

- **📊 Feed 頁面**: 查看群組成員的每日記錄
- **📝 Record 頁面**: 快速記錄飲食、體重等數據
- **🏆 Ranking 頁面**: 查看體重排名和趨勢
- **👤 Me 頁面**: 查看個人數據和統計

---

## 🚀 快速開始

### 第一次設置

1. **查看 [SETUP_GUIDE.md](./SETUP_GUIDE.md)** - 完整的設置指南
2. **設置環境變數** - 配置 LINE 和 Supabase 憑證
3. **啟動服務** - 參考 [QUICK_START.md](./QUICK_START.md)

### 日常開發

查看 [QUICK_START.md](./QUICK_START.md) 了解如何快速啟動所有服務。

---

## 📊 當前狀態

### ✅ 已完成

- ✅ 資料庫設置（Supabase，15 個表）
- ✅ 後端基礎架構（Express + Supabase）
- ✅ 前端基礎架構（React + Vite + LIFF）
- ✅ LINE Webhook 連接
- ✅ LIFF 前端連接
- ✅ 用戶同步 API
- ✅ ngrok 多隧道配置

### ⏳ 進行中

- ⏳ 後端 API 開發（Feed、Me、Ranking）
- ⏳ 前端與後端 API 整合

### 📋 待完成

- ⏳ 前端服務層更新（使用真實 API）
- ⏳ 正式環境部署

**詳細進度**: 查看 [NEXT_STEPS.md](./NEXT_STEPS.md)

---

## 📖 使用說明

### 啟動 Bot

在 LINE 中輸入以下任一關鍵字：
- `熊仔`
- `熊控仔`
- `熊寶寶`

### 快速記錄格式

**餐期記錄**:
```
  午餐:牛肉麵+燙青菜
  早餐:三明治+咖啡
```

**飲水記錄**:
```
  水:2000
  飲水:1500
```

**體重記錄**:
```
  -0.5kg
  +0.3公斤
```

---

## 🔧 開發環境

### 前置要求

- Node.js >= 18
- npm 或 yarn
- ngrok（用於本地開發）
- LINE Developers 帳號
- Supabase 帳號

### 安裝依賴

```bash
# 安裝後端依賴
npm install

# 安裝前端依賴
cd web-liff && npm install && cd ..
```

---

## 🏗️ 專案結構

### 📁 目錄結構

```
diet-tracker/                    ← 根目錄（Monorepo）
├── node_modules/                ← 後端依賴（Express, node-fetch 等）
├── package.json                  ← 後端 package.json
│
├── server/                       ← 後端代碼目錄
│   └── src/
│       ├── app.js                # Express 應用
│       ├── server.js             # 後端入口點
│       ├── config/               # 配置（環境變數、資料庫）
│       ├── routes/               # API 路由
│       ├── controllers/          # 控制器（業務邏輯）
│       ├── services/             # 服務層（LINE、資料庫操作）
│       └── models/               # 資料模型（可選）
│
└── web-liff/                     ← 前端代碼目錄（獨立項目）
    ├── node_modules/             ← 前端依賴（React, Vite, @line/liff 等）
    ├── package.json              ← 前端 package.json
    ├── vite.config.js            # Vite 配置
    ├── src/
    │   ├── App.jsx               # 主應用組件
    │   ├── pages/                # 頁面組件
    │   ├── components/           # UI 組件
    │   ├── services/             # API 服務層
    │   └── styles/               # 樣式文件
    └── public/                   # 靜態資源
```

### ✅ Monorepo 結構說明

1. **後端和前端是兩個獨立的項目**
   - 根目錄的 `node_modules`：後端依賴（Express, node-fetch）
   - `web-liff/node_modules`：前端依賴（React, Vite, @line/liff）

2. **優點**：
   - ✅ 版本管理清晰，不會有依賴衝突
   - ✅ 部署時可以分別指定目錄（Render 用 `/`，Vercel 用 `web-liff/`）
   - ✅ 統一版本控制，方便同步更新

3. **部署方式**：
   - **Render（後端）**：Root Directory: `/`，Start Command: `node server/src/server.js`
   - **Vercel（前端）**：Root Directory: `web-liff`，Build Command: `npm run build`

---

## 📚 文檔索引

### 📖 核心文檔

| 文檔 | 說明 | 用途 |
|------|------|------|
| **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** | 📖 完整設置指南 | 第一次設置時查看完整流程 |
| **[QUICK_START.md](./QUICK_START.md)** | ⚡ 快速啟動指南 | 日常開發時快速啟動服務 |

### 🔧 配置與開發

| 文檔 | 說明 | 用途 |
|------|------|------|
| **[CONFIG_AND_QA.md](./CONFIG_AND_QA.md)** | 🔧 配置詳情與 Q&A | 配置細節、問題排查 |
| **[API_DEVELOPMENT.md](./API_DEVELOPMENT.md)** | 📚 API 開發文檔 | 開發後端 API 時參考 |
| **[NEXT_STEPS.md](./NEXT_STEPS.md)** | 📋 開發進度與待辦 | 查看當前進度和下一步計劃 |

### 📦 部署相關

| 文檔 | 說明 | 用途 |
|------|------|------|
| **[DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md)** | 🚀 部署步驟指南 | 準備部署到正式環境（包含檢查清單） |

### 📚 其他技術文檔

- **[server/src/config/DATABASE_SCHEMA_DOCS.md](./server/src/config/DATABASE_SCHEMA_DOCS.md)** - 資料庫結構詳細說明

---

## 🐛 常見問題

遇到問題？查看 [CONFIG_AND_QA.md](./CONFIG_AND_QA.md) 獲取詳細解答。

### 快速排查

- **ngrok 問題**: 查看 [CONFIG_AND_QA.md#ngrok-配置](./CONFIG_AND_QA.md#ngrok-配置)
- **LIFF 問題**: 查看 [CONFIG_AND_QA.md#liff-連接配置](./CONFIG_AND_QA.md#liff-連接配置)
- **資料庫問題**: 查看 [CONFIG_AND_QA.md#資料庫配置](./CONFIG_AND_QA.md#資料庫配置)
- **API 問題**: 查看 [API_DEVELOPMENT.md](./API_DEVELOPMENT.md)

---

## 📞 技術支持

- **文檔**: 查看上述文檔獲取詳細說明
- **問題排查**: 查看 [CONFIG_AND_QA.md](./CONFIG_AND_QA.md)
- **開發進度**: 查看 [NEXT_STEPS.md](./NEXT_STEPS.md)

---

## 📝 相關資源

- [LINE Developers Console](https://developers.line.biz/console/)
- [LINE Messaging API 文檔](https://developers.line.biz/zh-hant/docs/messaging-api/)
- [LINE LIFF API 文檔](https://developers.line.biz/zh-hant/docs/liff/)
- [Supabase 文檔](https://supabase.com/docs)

---

## 📄 License

ISC

---

**最後更新**: 2024-01-XX

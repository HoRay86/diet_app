# 🚀 開發計劃

> 最後更新：2025-01-XX  
> 基於已確認的需求清單和流程圖

---

## 📋 當前狀態

### ✅ 已完成
- [x] 需求清單確認（REQUIREMENTS.md）
- [x] 流程圖確認（USER_FLOW.md）
- [x] 前端頁面完成（7成）
- [x] 前端代碼更新（週日改為週五）
- [x] Feed API 部分完成（GET /api/feed/daily、POST /api/feed/records）
- [x] Users API 完成（POST /api/users/sync、GET /api/users/:userId、PUT /api/users/:userId/settings）

### ⏳ 待完成
- [ ] 資料庫表重建（SQL Schema 需要重新執行）
- [ ] Me API（GET、POST）
- [ ] Ranking API（GET）
- [ ] Reactions API（POST）
- [ ] Comments API（POST）
- [ ] 前端 API 整合
- [ ] 測試完整流程

---

## 🎯 下一步行動計劃（按優先順序）

### 階段 1：資料庫重建（今天完成）⏳

#### 1.1 重新執行 SQL Schema
**目標**：在 Supabase 中重新建立所有資料表

**步驟**：
1. 前往 Supabase Dashboard → SQL Editor
2. 打開 `server/src/config/database-schema.sql`
3. 複製整個 SQL 腳本
4. 在 SQL Editor 中執行
5. 確認所有表都已建立（應該有 17 個表）

**驗證**：
```sql
-- 在 Supabase SQL Editor 中執行
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
-- 應該看到 17 個表
```

#### 1.2 建立測試資料
**目標**：手動建立測試資料，方便後續開發和測試

**需要建立的資料**：
1. **2-3 個測試用戶**（在 `users` 表）
   - 包含基本資料（名稱、目標類型、初始體重等）
2. **1 個群組**（在 `groups` 表）
   - 建立一個測試群組
3. **群組成員**（在 `group_members` 表）
   - 將測試用戶加入群組
4. **幾筆每日記錄**（在 `daily_records` 表）
   - 不同日期的記錄
   - 包含餐飲、飲水、排便等資料
5. **幾筆體重記錄**（在 `daily_weight_records` 和 `weight_records` 表）
   - 包含週五的體重記錄（用於排名）

**建議的 SQL 腳本**：
我會幫你準備一個測試資料的 SQL 腳本，方便你直接執行。

---

### 階段 2：完成所有 GET API（2-3 天）

#### 2.1 檢查 Feed GET API ✅
**狀態**：已完成
- `GET /api/feed/daily` - 已實現
- 需要確認：是否正確處理週五相關邏輯

#### 2.2 完成 Me GET API ⏳
**目標**：讓 Me 頁面能顯示資料

**需要實作**：
- `GET /api/users/:userId/me` 或擴充現有的 `GET /api/users/:userId`
- 返回 Me 頁面需要的所有資料：
  - 用戶基本資料
  - 目標設定
  - 當前體重、上週五體重、本月變化
  - 趨勢文字
  - BMR/TDEE
  - 排便提醒
  - 體重歷史記錄
  - 生活習慣記錄

**參考資料**：
- 前端需求：`web-liff/src/services/me.service.js`
- Mock 資料：`web-liff/src/mockData.js` 的 `mockMeResponse`

#### 2.3 完成 Ranking GET API ⏳
**目標**：讓 Ranking 頁面能顯示資料

**需要實作**：
- `GET /api/ranking/weekly?fridayDate=2025-01-31&groupId=xxx`
- 注意：參數從 `sundayDate` 改為 `fridayDate`，週數改為週五
- 返回 Ranking 頁面需要的所有資料：
  - 週數
  - 排名列表（用戶、變化量）
  - 未記錄用戶
  - 趨勢圖數據
  - 目標進度列表

**參考資料**：
- 前端需求：`web-liff/src/services/ranking.service.js`
- Mock 資料：`web-liff/src/mockData.js` 的 `mockRankingResponse`

---

### 階段 3：完成 POST API（2-3 天）

#### 3.1 檢查 Feed POST API ✅
**狀態**：已完成
- `POST /api/feed/records` - 已實現

#### 3.2 完成 Reactions API ⏳
**目標**：讓 Feed 頁面的反應功能運作

**需要實作**：
- `POST /api/feed/reactions`
- 功能：新增/更新/移除反應
- 參數：`recordId`、`userId`、`reactionType`

#### 3.3 完成 Comments API ⏳
**目標**：讓 Feed 頁面的留言功能運作

**需要實作**：
- `POST /api/feed/comments`
- 功能：新增留言
- 參數：`recordId`、`userId`、`content`
- 注意：不支援編輯功能

#### 3.4 完成 Me POST API ⏳
**目標**：讓 Me 頁面的體重提交功能運作

**需要實作**：
- `POST /api/users/:userId/weight`
- 功能：提交體重和體脂率
- 參數：`date`、`weightKg`、`bodyFatPct`
- 注意：需要同時儲存到 `daily_weight_records` 和 `weight_records`（如果是週五）

---

### 階段 4：前端 API 整合（1-2 天）

#### 4.1 更新 Feed Service
**目標**：切換到真實 API

**需要修改**：
- `web-liff/src/services/feed.service.js`
- 將 `getDailyFeed` 從 mock 改為真實 API
- 實作 `reactToRecord` 和 `commentOnRecord`

#### 4.2 更新 Me Service
**目標**：切換到真實 API

**需要修改**：
- `web-liff/src/services/me.service.js`
- 將 `getMyData` 從 mock 改為真實 API
- 實作 `submitNewWeight`

#### 4.3 更新 Ranking Service
**目標**：切換到真實 API

**需要修改**：
- `web-liff/src/services/ranking.service.js`
- 將 `getWeeklyRanking` 從 mock 改為真實 API
- 注意：參數從 `sundayDate` 改為 `fridayDate`

---

### 階段 5：測試與優化（1-2 天）

#### 5.1 功能測試
- 測試所有頁面功能
- 確認資料正確顯示
- 確認互動功能正常運作

#### 5.2 Bug 修復
- 修復發現的問題
- 優化用戶體驗

---

## 📝 詳細開發步驟

### 第一步：資料庫重建（今天）

1. **執行 SQL Schema**
   ```bash
   # 1. 前往 Supabase Dashboard → SQL Editor
   # 2. 打開 server/src/config/database-schema.sql
   # 3. 複製整個內容
   # 4. 在 SQL Editor 中執行
   ```

2. **建立測試資料**
   - 我會幫你準備一個測試資料的 SQL 腳本
   - 包含：用戶、群組、記錄等

### 第二步：完成 Me GET API（明天）

1. **檢查現有 API**
   - 查看 `server/src/controllers/user.controller.js`
   - 確認 `getUser` 是否已經返回足夠的資料

2. **擴充或新增 API**
   - 如果需要，新增 `GET /api/users/:userId/me`
   - 或擴充現有的 `GET /api/users/:userId`
   - 返回 Me 頁面需要的所有資料

3. **測試 API**
   - 使用 Postman 或 curl 測試
   - 確認返回的資料格式正確

### 第三步：完成 Ranking GET API（後天）

1. **實作 API**
   - 建立 `server/src/controllers/ranking.controller.js`
   - 實作 `getWeeklyRanking` 函數
   - 注意：使用週五計算，參數改為 `fridayDate`

2. **建立路由**
   - 建立 `server/src/routes/ranking.route.js`
   - 在 `server/src/routes/index.js` 中註冊

3. **測試 API**
   - 使用 Postman 或 curl 測試
   - 確認返回的資料格式正確

### 第四步：完成 POST API（接下來 2-3 天）

按照優先順序：
1. Reactions API
2. Comments API
3. Me POST API

### 第五步：前端整合（1-2 天）

更新所有 service 文件，切換到真實 API。

---

## 🛠️ 開發工具與資源

### 測試工具
- **Postman**：測試 API
- **Supabase Dashboard**：查看資料庫
- **瀏覽器開發者工具**：查看前端 Console

### 參考文件
- `REQUIREMENTS.md` - 功能需求
- `USER_FLOW.md` - 用戶流程
- `API_DEVELOPMENT.md` - API 開發文檔
- `web-liff/src/mockData.js` - Mock 資料結構

### 已實現的 API 參考
- `server/src/controllers/user.controller.js` - 用戶 API 範例
- `server/src/controllers/feed.controller.js` - Feed API 範例

---

## ⚠️ 注意事項

### 1. 週五相關變更
- 所有「週日」相關的邏輯都已改為「週五」
- API 參數從 `sundayDate` 改為 `fridayDate`
- 資料庫查詢需要改為查詢週五的記錄

### 2. 資料格式
- 確保 API 返回的資料格式與 `mockData.js` 一致
- 前端已經按照 mock 資料的格式開發

### 3. 錯誤處理
- 統一錯誤回應格式
- 處理權限驗證（RLS）
- 處理資料驗證錯誤

---

## 🎯 本週目標

1. ✅ 確認需求和流程
2. ⏳ 重新建立資料庫
3. ⏳ 完成所有 GET API
4. ⏳ 完成所有 POST API
5. ⏳ 前端 API 整合
6. ⏳ 測試完整流程

---

**下一步**：開始執行階段 1 - 資料庫重建


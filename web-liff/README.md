# 龍寶寶記帳（LIFF 健康群組）— 前端雛形

## 技術
- React + Vite
- 單一 CSS（`styles/global.css`）：集中樣式，避免分散
- Mock Services：改 API 時只需替換 `services/*`
- Utils：日期/數字/喝水/反應 等純函式

## 目錄架構

src
├─ assets/                     # 圖檔、icons（可留空）
│  ├─ fonts/
│  ├─ icons/
│  └─ images/
├─ components/
│  ├─ feed/                    # Feed 頁面相關元件
│  │  ├─ CommentSection.jsx    # 留言區塊（FeedCard 使用）
│  │  ├─ DateStrip.jsx         # 日期選擇條（FeedPage 使用）
│  │  ├─ FeedCard.jsx          # 單一紀錄卡片（FeedPage 使用）
│  │  └─ PhotoGrid.jsx         # 照片網格顯示（FeedCard 使用）
│  ├─ header/
│  │  └─ HeaderBar.jsx         # 頂部導覽列（App.jsx 使用）
│  ├─ modals/                  # 彈窗元件
│  │  ├─ GoalSettingModal.jsx  # 目標設定彈窗（MePage 使用）
│  │  └─ HelpModal.jsx         # 幫助說明彈窗（App.jsx 使用）
│  ├─ ranking/                 # 排行榜頁面相關元件
│  │  └─ RankingCard.jsx       # 排行榜卡片（RankingPage 使用）
│  │                            #   包含：CardWeeklyRanking / CardTrend / CardGoalProgress
│  └─ ui/                      # 通用 UI 元件
│     ├─ ReactionBar.jsx       # 反應按鈕列（FeedCard 使用）
│     └─ WaterProgress.jsx     # 飲水進度條（FeedCard 使用）
├─ pages/                      # 頁面元件
│  ├─ FeedPage/
│  │  └─ FeedPage.jsx          # 每日動態頁（App.jsx 使用）
│  ├─ MePage/
│  │  └─ MePage.jsx            # 個人數據頁（App.jsx 使用）
│  ├─ RankingPage/
│  │  └─ RankingPage.jsx       # 排行榜頁（App.jsx 使用）
│  └─ RecordPage/
│     └─ RecordPage.jsx        # 新增/編輯紀錄頁（App.jsx 使用）
├─ services/                   # API 服務層
│  ├─ feed.service.js          # FeedPage, RecordPage 使用
│  ├─ me.service.js            # MePage 使用
│  ├─ ranking.service.js       # RankingPage 使用
│  └─ http.js                  # HTTP 請求封裝（之後換 fetch/axios）
├─ styles/
│  ├─ global.css               # 全站樣式（含所有元件）
│  ├─ themes.css               # 主題變數（保留擴充用）
│  └─ variables.css            # CSS 變數（保留擴充用）
├─ utils/                      # 工具函式
│  ├─ actionData.js            # 數據格式化（MePage, RankingPage 使用）
│  └─ date.js                  # 日期處理（所有頁面使用）
├─ App.jsx                     # 主應用元件（頁面切換、路由）
├─ main.jsx                    # 進入點
├─ index.css                   # Vite 預設（導入 global.css）
└─ mockData.js                 # 全部假資料（集中）

## 頁面路由與使用關係

### App.jsx
- 管理全域狀態與頁面切換
- 使用元件：`HeaderBar`, `HelpModal`, `GoalSettingModal`
- 使用頁面：`FeedPage`, `RecordPage`, `RankingPage`, `MePage`

### FeedPage
- 使用元件：`DateStrip`, `FeedCard`
- 使用服務：`feed.service.js` (getDailyFeed, reactToRecord, commentOnRecord)
- 使用工具：`date.js` (isFutureDate)

### FeedCard
- 使用元件：`WaterProgress`, `ReactionBar`, `CommentSection`, `PhotoGrid`
- 使用工具：`date.js` (formatTimestamp)

### RecordPage
- 使用服務：`feed.service.js` (createRecord)
- 使用工具：`date.js` (getSelectableRange, clampToSelectable)

### RankingPage
- 使用元件：`RankingCard` (CardWeeklyRanking, CardTrend, CardGoalProgress)
- 使用服務：`ranking.service.js` (getWeeklyRanking)
- 使用工具：`date.js` (getFridayOf)

### MePage
- 使用元件：`GoalSettingModal`
- 使用服務：`me.service.js` (getMyData, submitNewWeight)
- 使用工具：`actionData.js` (fmtKg, fmtDeltaKg)

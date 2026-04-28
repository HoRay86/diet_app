# 資料庫結構完整說明文檔

## 📋 目錄

1. [核心表結構](#核心表結構)
2. [Feed 頁面相關表](#feed-頁面相關表)
3. [Me 頁面統計相關表](#me-頁面統計相關表)
4. [表關係圖](#表關係圖)
5. [資料分層說明](#資料分層說明)
6. [索引說明](#索引說明)
7. [安全設定](#安全設定)

---

## 核心表結構

### 1. 用戶表（users）

**用途：** 存儲用戶基本資訊和個人設定

**欄位說明：**
- `id` - UUID 主鍵
- `line_user_id` - LINE 用戶 ID（唯一）
- `display_name` - 顯示名稱
- `picture_url` - 頭像 URL
- `goal` - 目標（減重/增重）
- `birth_date` - 生日
- `height_cm` - 身高（公分）
- `gender` - 性別（male/female/other）
- `activity_level` - 活動等級
- `goal_weight_kg` - 目標體重（公斤）
- `initial_weight_kg` - 初始體重（公斤）
- `current_weight_kg` - 當前體重（公斤）
- `body_fat_pct` - 體脂率
- `water_goal_ml` - 飲水目標（ml，預設 2000）

**使用場景：**
- 用戶登入時驗證和創建
- Me 頁面顯示個人資料
- 排行榜計算用戶資訊

**索引：**
- `idx_users_line_user_id` - 快速查找 LINE 用戶
- `idx_users_goal` - 按目標篩選

---

### 2. 群組表（groups）

**用途：** 存儲 LINE 群組資訊

**欄位說明：**
- `id` - UUID 主鍵
- `line_group_id` - LINE 群組 ID（唯一）
- `name` - 群組名稱
- `description` - 群組描述
- `created_at` - 創建時間
- `updated_at` - 更新時間

**使用場景：**
- LINE Bot 群組功能
- 群組成員管理

**索引：**
- `idx_groups_line_group_id` - 快速查找 LINE 群組

---

### 3. 群組成員表（group_members）

**用途：** 記錄用戶與群組的關聯關係

**欄位說明：**
- `id` - UUID 主鍵
- `group_id` - 群組 ID（外鍵 → groups.id）
- `user_id` - 用戶 ID（外鍵 → users.id）
- `joined_at` - 加入時間
- 唯一約束：`(group_id, user_id)` - 每個用戶在每個群組只能有一筆記錄

**使用場景：**
- 查詢群組成員
- 查詢用戶加入的群組
- Feed 頁面顯示群組成員的記錄

**索引：**
- `idx_group_members_group_id` - 快速查找群組成員
- `idx_group_members_user_id` - 快速查找用戶的群組

---

## Feed 頁面相關表

### 4. 每日記錄整合表（daily_records）

**用途：** Feed 頁面的核心表，整合某一天的完整記錄

**欄位說明：**
- `id` - UUID 主鍵
- `user_id` - 用戶 ID（外鍵 → users.id）
- `record_date` - 記錄日期（DATE，不包含時間）
- `breakfast` - 早餐內容（TEXT）
- `lunch` - 午餐內容（TEXT）
- `dinner` - 晚餐內容（TEXT）
- `note` - 備註（TEXT，如：睡5hr 有點累 / 散步30分鐘）
- `water_ml` - 飲水量（ml，INTEGER）
- `water_goal_ml` - 飲水目標（ml，INTEGER，預設 2000）
- `poop` - 是否有排便（BOOLEAN，預設 false）
- `created_at` - 創建時間
- `updated_at` - 更新時間
- 唯一約束：`(user_id, record_date)` - 每個用戶每天只能有一筆完整記錄

**使用場景：**
- Feed 頁面顯示每日記錄
- 記錄當天的餐飲、飲水、排便摘要
- 作為其他 Feed 相關表的關聯中心

**資料清理：**
- 會自動清理超過 34 天的記錄（一個月+3天）
- 清理時會 CASCADE 刪除相關的 photos, reactions, comments, notes, meal_records

**索引：**
- `idx_daily_records_user_id` - 快速查找用戶的記錄
- `idx_daily_records_date` - 按日期排序
- `idx_daily_records_user_date` - 快速查找用戶某天的記錄

---

### 5. 照片記錄表（photos）

**用途：** 存儲每日記錄的照片（一個記錄可有多張照片）

**欄位說明：**
- `id` - UUID 主鍵
- `daily_record_id` - 每日記錄 ID（外鍵 → daily_records.id，CASCADE 刪除）
- `photo_url` - 照片 URL（TEXT）
- `photo_order` - 照片順序（INTEGER，預設 0，用於排序）
- `created_at` - 創建時間

**使用場景：**
- Feed 頁面顯示照片網格
- 照片排序和顯示

**為什麼分開：**
- 一個 daily_record 可以有多張照片
- 需要排序功能（photo_order）
- 與 reactions/comments 的資料結構不同

**索引：**
- `idx_photos_daily_record_id` - 快速查找某記錄的照片
- `idx_photos_order` - 按順序排序照片

---

### 6. 反應/表情表（reactions）

**用途：** 記錄用戶對每日記錄的反應（👍, 💚, 🤔 等）

**欄位說明：**
- `id` - UUID 主鍵
- `daily_record_id` - 每日記錄 ID（外鍵 → daily_records.id，CASCADE 刪除）
- `user_id` - 用戶 ID（外鍵 → users.id，誰按的反應）
- `reaction_type` - 反應類型（TEXT，如：👍, 💚, 🤔）
- `created_at` - 創建時間
- 唯一約束：`(daily_record_id, user_id)` - 每個用戶對同一記錄只能有一種反應（可以更新）

**使用場景：**
- Feed 頁面顯示反應
- 統計反應數量

**為什麼分開：**
- 一個 daily_record 可以有多個用戶的反應
- 需要去重（UNIQUE constraint）
- 與 photos/comments 的資料結構不同

**索引：**
- `idx_reactions_daily_record_id` - 快速查找某記錄的反應
- `idx_reactions_user_id` - 快速查找用戶的反應
- `idx_reactions_type` - 按反應類型篩選

---

### 7. 留言表（comments）

**用途：** 記錄用戶對每日記錄的留言

**欄位說明：**
- `id` - UUID 主鍵
- `daily_record_id` - 每日記錄 ID（外鍵 → daily_records.id，CASCADE 刪除）
- `user_id` - 用戶 ID（外鍵 → users.id，留言者）
- `content` - 留言內容（TEXT）
- `created_at` - 創建時間
- `updated_at` - 更新時間

**使用場景：**
- Feed 頁面顯示留言
- 留言時間排序

**為什麼分開：**
- 一個 daily_record 可以有多條留言
- 需要按時間排序
- 與 photos/reactions 的資料結構不同

**索引：**
- `idx_comments_daily_record_id` - 快速查找某記錄的留言
- `idx_comments_user_id` - 快速查找用戶的留言
- `idx_comments_created_at` - 按時間排序留言

---

### 8. 備註/心情記錄表（notes）

**用途：** 存儲多個備註、心情、小 murmur（如：生日、為什麼吃這麼多等）

**欄位說明：**
- `id` - UUID 主鍵
- `daily_record_id` - 每日記錄 ID（外鍵 → daily_records.id，CASCADE 刪除，必填）
- `content` - 備註內容（TEXT）
- `created_at` - 創建時間
- `updated_at` - 更新時間

**使用場景：**
- Feed 頁面顯示多個備註
- 記錄額外的心情或說明

**與 daily_records.note 的區別：**
- `daily_records.note` - 單一簡單備註（TEXT 欄位）
- `notes` 表 - 多個備註（可有多筆記錄）

**索引：**
- `idx_notes_daily_record_id` - 快速查找某記錄的備註
- `idx_notes_created_at` - 按時間排序備註

---

### 9. 餐飲記錄表（meal_records）

**用途：** 詳細的餐飲記錄（包括正常餐飲和放縱區記錄）

**欄位說明：**
- `id` - UUID 主鍵
- `user_id` - 用戶 ID（外鍵 → users.id，必填）
- `daily_record_id` - 每日記錄 ID（外鍵 → daily_records.id，CASCADE 刪除，可選）
  - 如果關聯到 daily_record_id，用於 Feed 頁面（會自動清理）
  - 如果不關聯，用於 Me 頁面統計（長期保留）
- `meal_type` - 餐飲類型（TEXT，CHECK：'早餐', '午餐', '晚餐', '點心', '宵夜', '加餐', '零食', '飲料', '酒', '其他'）
- `is_cheat` - 是否為放縱區記錄（BOOLEAN，預設 false）
  - `true` - 放縱區（宵夜、零食、飲料、酒等）
  - `false` - 正常餐飲（早餐、午餐、晚餐等）
- `content` - 食物內容描述（TEXT）
- `calories` - 熱量（卡路里，INTEGER）
- `image_url` - 食物照片 URL（TEXT）
- `recorded_at` - 記錄時間（TIMESTAMP）
- `created_at` - 創建時間

**使用場景：**
- **Feed 頁面**：查詢 `daily_record_id IS NOT NULL AND is_cheat = true` 的記錄（放縱區）
- **Me 頁面**：查詢 `user_id = ?` 的所有記錄（統計分析）

**資料分層：**
- Feed 用：關聯 `daily_record_id`，會自動清理（34 天）
- Me 用：只關聯 `user_id`，長期保留用於統計

**索引：**
- `idx_meal_records_user_id` - 快速查找用戶的餐飲記錄（Me 頁面）
- `idx_meal_records_daily_record_id` - 快速查找某記錄的餐飲（Feed 頁面）
- `idx_meal_records_date` - 按日期排序
- `idx_meal_records_meal_type` - 按餐飲類型篩選
- `idx_meal_records_is_cheat` - 快速篩選放縱區記錄

---

## Me 頁面統計相關表

### 10. 睡眠記錄表（sleep_records）

**用途：** 記錄每日睡眠時數（用於 Me 頁面統計）

**欄位說明：**
- `id` - UUID 主鍵
- `user_id` - 用戶 ID（外鍵 → users.id）
- `sleep_hours` - 睡眠時數（DECIMAL(4,2)，如：5.5）
- `recorded_at` - 記錄日期（DATE）
- `created_at` - 創建時間
- 唯一約束：`(user_id, recorded_at)` - 每個用戶每天只能有一筆睡眠記錄

**使用場景：**
- Me 頁面統計睡眠時數
- 睡眠趨勢分析

**資料保留：** 長期保留（用於統計分析）

**索引：**
- `idx_sleep_records_user_id` - 快速查找用戶的睡眠記錄
- `idx_sleep_records_date` - 按日期排序

---

### 11. 運動記錄表（exercise_records）

**用途：** 記錄每日運動情況（用於 Me 頁面統計）

**欄位說明：**
- `id` - UUID 主鍵
- `user_id` - 用戶 ID（外鍵 → users.id）
- `did_exercise` - 是否有運動（BOOLEAN，預設 false）
- `activity` - 活動類型（TEXT，如：散步、跑步）
- `duration_min` - 持續時間（分鐘，INTEGER）
- `recorded_at` - 記錄日期（DATE）
- `created_at` - 創建時間
- 唯一約束：`(user_id, recorded_at)` - 每個用戶每天只能有一筆運動記錄

**使用場景：**
- Me 頁面統計運動情況
- 運動趨勢分析

**資料保留：** 長期保留（用於統計分析）

**索引：**
- `idx_exercise_records_user_id` - 快速查找用戶的運動記錄
- `idx_exercise_records_date` - 按日期排序

---

### 12. 每日體重記錄表（daily_weight_records）

**用途：** 記錄每日體重（用於 Me 頁面的體重歷史圖表）

**欄位說明：**
- `id` - UUID 主鍵
- `user_id` - 用戶 ID（外鍵 → users.id）
- `weight_kg` - 體重（公斤，DECIMAL(10,2)，必填）
- `body_fat_pct` - 體脂率（DECIMAL(5,2)）
- `recorded_at` - 記錄日期（DATE）
- `created_at` - 創建時間
- 唯一約束：`(user_id, recorded_at)` - 每個用戶每天只能有一筆體重記錄

**使用場景：**
- Me 頁面顯示體重變化圖表
- 體重趨勢分析

**資料保留：** 長期保留（用於統計分析）

**索引：**
- `idx_daily_weight_records_user_id` - 快速查找用戶的體重記錄
- `idx_daily_weight_records_date` - 按日期排序

---

### 13. 週體重記錄表（weight_records）

**用途：** 記錄每週的體重變化（用於 Ranking 頁面）

**欄位說明：**
- `id` - UUID 主鍵
- `user_id` - 用戶 ID（外鍵 → users.id）
- `week_number` - 週數（INTEGER，從開始日期計算）
- `change_amount` - 體重變化量（公斤，DECIMAL(10,2)，必填）
- `current_weight` - 當前體重（公斤，DECIMAL(10,2)）
- `body_fat_pct` - 體脂率（DECIMAL(5,2)）
- `recorded_at` - 記錄時間（TIMESTAMP）
- `created_at` - 創建時間
- 唯一約束：`(user_id, week_number)` - 每個用戶每週只能有一筆記錄

**使用場景：**
- Ranking 頁面顯示週排名
- 計算體重變化量

**資料保留：** 長期保留（用於排行榜）

**索引：**
- `idx_weight_records_user_id` - 快速查找用戶的週記錄
- `idx_weight_records_week` - 按週數排序
- `idx_weight_records_user_week` - 快速查找用戶某週的記錄

---

### 14. 飲水記錄表（water_records）

**用途：** 記錄多次飲水（詳細記錄，用於 Me 頁面統計）

**欄位說明：**
- `id` - UUID 主鍵
- `user_id` - 用戶 ID（外鍵 → users.id）
- `amount` - 飲水量（ml，INTEGER，必填）
- `recorded_at` - 記錄時間（TIMESTAMP）
- `created_at` - 創建時間

**使用場景：**
- Me 頁面統計飲水情況
- 記錄每次飲水的詳細資訊

**與 daily_records.water_ml 的區別：**
- `daily_records.water_ml` - 每日總量摘要（Feed 用，會自動清理）
- `water_records` - 每次飲水的詳細記錄（Me 用，長期保留）

**資料保留：** 長期保留（用於統計分析）

**索引：**
- `idx_water_records_user_id` - 快速查找用戶的飲水記錄
- `idx_water_records_date` - 按日期排序

---

### 15. 排便記錄表（poop_records）

**用途：** 記錄多次排便（詳細記錄，用於 Me 頁面統計）

**欄位說明：**
- `id` - UUID 主鍵
- `user_id` - 用戶 ID（外鍵 → users.id）
- `has_poop` - 是否有排便（BOOLEAN，預設 false，必填）
- `recorded_at` - 記錄時間（TIMESTAMP）
- `created_at` - 創建時間

**使用場景：**
- Me 頁面統計排便情況
- 記錄每次排便的詳細資訊

**與 daily_records.poop 的區別：**
- `daily_records.poop` - 每日是否有排便摘要（Feed 用，會自動清理）
- `poop_records` - 每次排便的詳細記錄（Me 用，長期保留）

**資料保留：** 長期保留（用於統計分析）

**索引：**
- `idx_poop_records_user_id` - 快速查找用戶的排便記錄
- `idx_poop_records_date` - 按日期排序

---

## 表關係圖

```
users
  ├── daily_records (user_id)
  │   ├── photos (daily_record_id) [CASCADE]
  │   ├── reactions (daily_record_id) [CASCADE]
  │   ├── comments (daily_record_id) [CASCADE]
  │   ├── notes (daily_record_id) [CASCADE]
  │   └── meal_records (daily_record_id) [CASCADE]
  │
  ├── group_members (user_id)
  │   └── groups (group_id)
  │
  ├── sleep_records (user_id)
  ├── exercise_records (user_id)
  ├── daily_weight_records (user_id)
  ├── weight_records (user_id)
  ├── water_records (user_id)
  ├── poop_records (user_id)
  └── meal_records (user_id) [不關聯 daily_record_id 時]
```

**CASCADE 說明：**
- 當 `daily_records` 被刪除時，相關的 `photos`, `reactions`, `comments`, `notes`, `meal_records` 會自動刪除
- 當 `users` 被刪除時，所有相關記錄會自動刪除

---

## 資料分層說明

### Feed 頁面資料（會自動清理，只保留 34 天）

| 表 | 用途 | 清理方式 |
|---|---|---|
| `daily_records` | 每日記錄摘要 | 直接刪除 |
| `photos` | 照片 | CASCADE 刪除 |
| `reactions` | 反應 | CASCADE 刪除 |
| `comments` | 留言 | CASCADE 刪除 |
| `notes` | 備註/心情 | CASCADE 刪除 |
| `meal_records` | 餐飲記錄（關聯 daily_record_id 的） | CASCADE 刪除 |

### Me 頁面資料（長期保留，用於統計）

| 表 | 用途 | 保留方式 |
|---|---|---|
| `sleep_records` | 睡眠記錄 | 長期保留 |
| `exercise_records` | 運動記錄 | 長期保留 |
| `daily_weight_records` | 每日體重 | 長期保留 |
| `weight_records` | 週體重 | 長期保留 |
| `water_records` | 飲水記錄（詳細） | 長期保留 |
| `poop_records` | 排便記錄（詳細） | 長期保留 |
| `meal_records` | 餐飲記錄（不關聯 daily_record_id 的） | 長期保留 |

### 資料分層邏輯

**摘要 vs 詳細記錄：**
- **Feed 用摘要**：`daily_records.water_ml`、`daily_records.poop`（每日總量）
- **Me 用詳細**：`water_records`、`poop_records`（每次記錄，長期保留）

**餐飲記錄：**
- **Feed 用**：`meal_records` 關聯 `daily_record_id`（會自動清理）
- **Me 用**：`meal_records` 只關聯 `user_id`（長期保留）

---

## 索引說明

### 主要查詢模式

1. **按用戶查詢**
   - 所有表都有 `user_id` 索引
   - 用於查詢用戶的所有記錄

2. **按日期查詢**
   - `daily_records`, `sleep_records`, `exercise_records`, `daily_weight_records` 有 `date` 索引
   - 用於按日期範圍查詢

3. **關聯查詢**
   - `daily_record_id` 相關表都有索引
   - 用於 Feed 頁面載入完整記錄

4. **複合索引**
   - `(user_id, record_date)` - 快速查找用戶某天的記錄
   - `(daily_record_id, photo_order)` - 照片排序
   - `(daily_record_id, user_id)` - 反應去重

---

## 安全設定

### Row Level Security (RLS)

所有表都啟用了 RLS，但目前的政策是開發模式（`USING (true)`），生產環境需要設定更嚴格的權限。

### 政策列表

- `Users can read/manage own data` - 用戶表
- `Users can read groups` - 群組表
- `Users can manage own [table]` - 其他所有表

### 生產環境建議

1. 根據用戶 ID 限制查詢範圍
2. 檢查用戶是否為群組成員
3. 限制敏感資料的更新權限

---

## 查詢範例

### Feed 頁面查詢

```sql
-- 查詢某天的所有記錄
SELECT 
  dr.*,
  u.display_name,
  u.picture_url,
  (SELECT json_agg(json_build_object('url', photo_url, 'order', photo_order))
   FROM photos WHERE daily_record_id = dr.id) as photos,
  (SELECT json_agg(json_build_object('user_id', user_id, 'type', reaction_type))
   FROM reactions WHERE daily_record_id = dr.id) as reactions,
  (SELECT json_agg(json_build_object('user_id', user_id, 'content', content, 'created_at', created_at))
   FROM comments WHERE daily_record_id = dr.id ORDER BY created_at) as comments,
  (SELECT json_agg(json_build_object('type', meal_type, 'content', content))
   FROM meal_records WHERE daily_record_id = dr.id AND is_cheat = true) as cheat
FROM daily_records dr
JOIN users u ON dr.user_id = u.id
WHERE dr.record_date = '2024-01-01'
ORDER BY dr.created_at DESC;
```

### Me 頁面統計查詢

```sql
-- 查詢用戶的體重趨勢
SELECT 
  recorded_at,
  weight_kg,
  body_fat_pct
FROM daily_weight_records
WHERE user_id = '...'
ORDER BY recorded_at DESC
LIMIT 30;

-- 查詢用戶的飲水統計
SELECT 
  DATE(recorded_at) as date,
  SUM(amount) as total_ml
FROM water_records
WHERE user_id = '...'
GROUP BY DATE(recorded_at)
ORDER BY date DESC
LIMIT 30;
```

---

## 注意事項

1. **資料清理**：Feed 相關資料會自動清理（34 天），請確保重要資料已備份
2. **唯一約束**：某些表有唯一約束，插入時要注意避免重複
3. **CASCADE 刪除**：刪除 `daily_records` 會自動刪除相關記錄，請謹慎操作
4. **時區處理**：所有時間戳記都使用 `TIMESTAMP WITH TIME ZONE`，確保時區正確

---

## 多群組數據共享說明

### 設計原理

**支持場景：** 用戶在多個群組中，數據自動共享

**實現方式：**
1. 用戶識別：使用 `line_user_id` 作為唯一標識（LINE 用戶 ID）
2. 數據關聯：所有數據記錄關聯到 `user_id`，不關聯到 `group_id`
3. 群組關係：`group_members` 表只記錄用戶屬於哪些群組

**數據共享流程：**
```
用戶在群組 A 輸入數據
  ↓
系統通過 line_user_id 查找/創建用戶 → 得到 user_id
  ↓
數據記錄到 daily_records (user_id = xxx)
  ↓
用戶在群組 B 查看數據
  ↓
系統通過 line_user_id 找到同一個 user_id
  ↓
查詢 daily_records (user_id = xxx) → 看到群組 A 的數據 ✅
```

### 後端實現要求

**關鍵點：**
1. 使用 `line_user_id` 查找或創建用戶（不是群組 ID）
2. 數據記錄時使用 `user_id`（不是 `group_id`）
3. 確保用戶加入群組（`group_members` 表）

**範例代碼：**
```javascript
// 當用戶在群組中發送消息時
const lineUserId = event.source.userId; // LINE 的 line_user_id

// 1. 查找或創建用戶（使用 line_user_id）
const user = await getOrCreateUser(lineUserId);

// 2. 確保用戶加入群組
const groupId = event.source.groupId;
await ensureUserInGroup(user.id, groupId);

// 3. 數據記錄時使用 user.id（不是 groupId）
await createDailyRecord({
  user_id: user.id, // ✅ 使用 user.id，數據會跨群組共享
  record_date: today,
  // ...
});
```

### 驗證數據共享

```sql
-- 查看用戶屬於哪些群組
SELECT 
  u.line_user_id,
  u.display_name,
  g.name as group_name
FROM users u
JOIN group_members gm ON u.id = gm.user_id
JOIN groups g ON gm.group_id = g.id
WHERE u.line_user_id = 'YOUR_LINE_USER_ID';

-- 查看用戶的數據記錄（跨群組共享）
SELECT 
  dr.record_date,
  dr.breakfast,
  dr.lunch,
  dr.dinner
FROM daily_records dr
JOIN users u ON dr.user_id = u.id
WHERE u.line_user_id = 'YOUR_LINE_USER_ID'
ORDER BY dr.record_date DESC;
```

### 注意事項

1. **數據隱私**：所有群組都能看到用戶的數據，請確保這是預期行為
2. **群組隔離**：如果需要群組隔離數據，需要修改設計（數據記錄關聯 `group_id`）
3. **用戶識別**：確保使用 `line_user_id` 作為唯一標識，不要使用其他方式

---

## 更新日誌

- **2024-01-XX**：初始版本

---

## 相關文件

- [資料庫變更記錄](./DATABASE_CHANGES.md) - 記錄所有結構變更
- [資料庫 Schema](./database-schema.sql) - 完整的 SQL 腳本


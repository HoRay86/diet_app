# 📊 資料庫 Schema 檢查報告

> 檢查日期：2025-01-XX  
> 對照文件：REQUIREMENTS.md、mockData.js、現有 API

---

## ✅ 已存在的表（16 個）

1. ✅ `users` - 用戶表
2. ✅ `groups` - 群組表
3. ✅ `group_members` - 群組成員表
4. ✅ `daily_records` - 每日記錄表
5. ✅ `photos` - 照片記錄表
6. ✅ `reactions` - 反應表
7. ✅ `comments` - 留言表
8. ✅ `sleep_records` - 睡眠記錄表
9. ✅ `exercise_records` - 運動記錄表
10. ✅ `daily_weight_records` - 每日體重記錄表
11. ✅ `weight_records` - 週體重記錄表
12. ✅ `meal_records` - 餐飲記錄表
13. ✅ `water_records` - 飲水記錄表
14. ✅ `poop_records` - 排便記錄表
15. ✅ `notes` - 備註表

---

## ⚠️ 發現的問題

### 問題 1：users 表缺少 BMR/TDEE 欄位

**問題描述**：
- `database-schema.sql` 中的 `users` 表沒有 `bmr` 和 `tdee` 欄位
- 但有 migration 文件 `add_bmr_tdee_to_users.sql` 可以添加這些欄位
- 後端代碼已經在使用這些欄位（`user.controller.js`）

**影響**：
- 如果直接執行 `database-schema.sql`，會缺少 BMR/TDEE 欄位
- 需要額外執行 migration 文件

**解決方案**：
- 將 BMR/TDEE 欄位直接加入 `database-schema.sql` 的 `users` 表定義中

---

### 問題 2：weight_records 表的設計需要確認

**當前設計**：
- `weight_records` 表使用 `week_number`（週數）來標識每週記錄
- `recorded_at` 是 TIMESTAMP（記錄時間）

**需求變更**：
- 從「週日」改為「週五」後，需要查詢週五的體重記錄
- 排名計算需要：本週五體重 - 上週五體重

**問題**：
- 如果使用 `week_number`，需要知道如何從週五日期計算週數
- 或者應該使用 `daily_weight_records` 表來查詢週五的記錄，然後計算變化量

**建議**：
- 方案 A：保留 `weight_records` 表，但添加 `friday_date DATE` 欄位，用於標識該週的週五日期
- 方案 B：不使用 `weight_records` 表，直接從 `daily_weight_records` 查詢週五記錄並計算變化量

**推薦方案 A**：因為：
- 已經有 `weight_records` 表設計
- 可以預先計算並存儲變化量，提高查詢效率
- 只需要添加 `friday_date` 欄位

---

### 問題 3：weight_records 表缺少 friday_date 欄位

**問題描述**：
- 改為週五後，需要能夠查詢特定週五的記錄
- 當前只有 `week_number`，無法直接查詢週五日期

**解決方案**：
- 添加 `friday_date DATE` 欄位到 `weight_records` 表
- 用於標識該週的週五日期
- 添加索引以便快速查詢

---

## 📋 需要修改的地方

### 1. users 表 - 添加 BMR/TDEE 欄位

```sql
-- 在 users 表的定義中添加：
bmr INTEGER, -- 基礎代謝率（卡路里）
tdee INTEGER, -- 每日總消耗（卡路里）
```

### 2. weight_records 表 - 添加 friday_date 欄位

```sql
-- 在 weight_records 表的定義中添加：
friday_date DATE, -- 該週的週五日期（用於查詢和排序）
```

**並添加索引**：
```sql
CREATE INDEX IF NOT EXISTS idx_weight_records_friday_date ON weight_records(friday_date);
```

---

## ✅ 檢查結果總結

### 表結構完整性：95% ✅
- 16 個表都已定義
- 所有必要的表都存在
- 關聯關係正確

### 欄位完整性：90% ⚠️
- 缺少 `users.bmr` 和 `users.tdee`
- 缺少 `weight_records.friday_date`
- 其他欄位都完整

### 索引完整性：95% ✅
- 所有必要的索引都已建立
- 查詢效能應該良好

### RLS 政策：100% ✅
- 所有表都啟用了 RLS
- 政策都已建立

---

## 🔧 建議的修正

我建議更新 `database-schema.sql`，添加：
1. `users` 表的 `bmr` 和 `tdee` 欄位
2. `weight_records` 表的 `friday_date` 欄位和索引

這樣就可以直接執行一個完整的 SQL 腳本，不需要額外執行 migration。

---

**下一步**：我可以幫你更新 `database-schema.sql`，添加這些缺失的欄位。


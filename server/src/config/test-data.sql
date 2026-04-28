-- ============================================
-- Diet Tracker 測試資料
-- 在 Supabase SQL Editor 中執行此腳本
-- 注意：請先執行 database-schema.sql 建立所有表
-- ============================================

-- ============================================
-- 1. 建立測試用戶
-- ============================================

-- 用戶 1：欣恩（減重派）
INSERT INTO users (line_user_id, display_name, picture_url, goal, birth_date, height_cm, gender, activity_level, goal_weight_kg, initial_weight_kg, current_weight_kg, water_goal_ml, bmr, tdee)
VALUES (
  'U1234567890',
  '欣恩',
  'https://example.com/avatar1.jpg',
  '減重',
  '1996-04-12',
  160,
  'female',
  'moderate',
  55.0,
  60.5,
  58.2,
  2000,
  1350,
  2000
)
ON CONFLICT (line_user_id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  goal = EXCLUDED.goal,
  goal_weight_kg = EXCLUDED.goal_weight_kg,
  initial_weight_kg = EXCLUDED.initial_weight_kg,
  current_weight_kg = EXCLUDED.current_weight_kg;

-- 用戶 2：又玉（增重派）
INSERT INTO users (line_user_id, display_name, picture_url, goal, birth_date, height_cm, gender, activity_level, goal_weight_kg, initial_weight_kg, current_weight_kg, water_goal_ml, bmr, tdee)
VALUES (
  'U0987654321',
  '又玉',
  'https://example.com/avatar2.jpg',
  '增重',
  '1995-08-20',
  165,
  'female',
  'light',
  45.0,
  42.0,
  42.4,
  1800,
  1200,
  1650
)
ON CONFLICT (line_user_id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  goal = EXCLUDED.goal,
  goal_weight_kg = EXCLUDED.goal_weight_kg,
  initial_weight_kg = EXCLUDED.initial_weight_kg,
  current_weight_kg = EXCLUDED.current_weight_kg;

-- 用戶 3：小明（減重派）
INSERT INTO users (line_user_id, display_name, picture_url, goal, birth_date, height_cm, gender, activity_level, goal_weight_kg, initial_weight_kg, current_weight_kg, water_goal_ml, bmr, tdee)
VALUES (
  'U1111111111',
  '小明',
  NULL,
  '減重',
  '1990-01-15',
  175,
  'male',
  'high',
  70.0,
  75.0,
  72.5,
  2500,
  1800,
  2800
)
ON CONFLICT (line_user_id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  goal = EXCLUDED.goal,
  goal_weight_kg = EXCLUDED.goal_weight_kg,
  initial_weight_kg = EXCLUDED.initial_weight_kg,
  current_weight_kg = EXCLUDED.current_weight_kg;

-- ============================================
-- 2. 建立測試群組
-- ============================================

INSERT INTO groups (line_group_id, name, description)
VALUES (
  'C1234567890',
  '減重增重群組',
  '一起努力達成目標！'
)
ON CONFLICT (line_group_id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description;

-- ============================================
-- 3. 將用戶加入群組
-- ============================================

-- 獲取群組 ID 和用戶 ID（使用 CTE）
WITH group_data AS (
  SELECT id FROM groups WHERE line_group_id = 'C1234567890' LIMIT 1
),
user_data AS (
  SELECT id, line_user_id FROM users WHERE line_user_id IN ('U1234567890', 'U0987654321', 'U1111111111')
)
INSERT INTO group_members (group_id, user_id)
SELECT g.id, u.id
FROM group_data g
CROSS JOIN user_data u
ON CONFLICT (group_id, user_id) DO NOTHING;

-- ============================================
-- 4. 建立每日記錄（daily_records）
-- ============================================

-- 欣恩的記錄（2025-01-15，週三）
INSERT INTO daily_records (user_id, record_date, breakfast, lunch, dinner, note, water_ml, water_goal_ml, poop)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  '2025-01-15',
  '無糖豆漿＋地瓜',
  '燙青菜＋半碗飯＋雞胸肉',
  '鹽水雞 去皮',
  '睡5hr 有點累 / 散步30分鐘',
  1200,
  2000,
  true
ON CONFLICT (user_id, record_date) DO UPDATE SET
  breakfast = EXCLUDED.breakfast,
  lunch = EXCLUDED.lunch,
  dinner = EXCLUDED.dinner,
  note = EXCLUDED.note,
  water_ml = EXCLUDED.water_ml,
  poop = EXCLUDED.poop;

-- 又玉的記錄（2025-01-15，週三）
INSERT INTO daily_records (user_id, record_date, breakfast, lunch, dinner, note, water_ml, water_goal_ml, poop)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  '2025-01-15',
  '麥片＋牛奶',
  '沙拉',
  '水煮雞胸肉',
  '',
  1500,
  1800,
  false
ON CONFLICT (user_id, record_date) DO UPDATE SET
  breakfast = EXCLUDED.breakfast,
  lunch = EXCLUDED.lunch,
  dinner = EXCLUDED.dinner,
  water_ml = EXCLUDED.water_ml,
  poop = EXCLUDED.poop;

-- 欣恩的記錄（2025-01-14，週二）
INSERT INTO daily_records (user_id, record_date, breakfast, lunch, dinner, note, water_ml, water_goal_ml, poop)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  '2025-01-14',
  '三明治',
  '牛肉麵',
  '水煮蛋',
  '今天很累',
  2000,
  2000,
  true
ON CONFLICT (user_id, record_date) DO UPDATE SET
  breakfast = EXCLUDED.breakfast,
  lunch = EXCLUDED.lunch,
  dinner = EXCLUDED.dinner,
  water_ml = EXCLUDED.water_ml,
  poop = EXCLUDED.poop;

-- ============================================
-- 5. 建立放縱區記錄（meal_records，is_cheat = true）
-- ============================================

-- 欣恩的放縱區記錄
INSERT INTO meal_records (user_id, daily_record_id, meal_type, is_cheat, content)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  (SELECT dr.id FROM daily_records dr JOIN users u ON dr.user_id = u.id WHERE u.line_user_id = 'U1234567890' AND dr.record_date = '2025-01-15' LIMIT 1),
  '零食',
  true,
  '巧克力一條'
ON CONFLICT DO NOTHING;

INSERT INTO meal_records (user_id, daily_record_id, meal_type, is_cheat, content)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  (SELECT dr.id FROM daily_records dr JOIN users u ON dr.user_id = u.id WHERE u.line_user_id = 'U1234567890' AND dr.record_date = '2025-01-15' LIMIT 1),
  '飲料',
  true,
  '珍奶無糖去冰'
ON CONFLICT DO NOTHING;

-- ============================================
-- 6. 建立照片記錄（photos）
-- ============================================

-- 欣恩的照片（2025-01-15）
INSERT INTO photos (daily_record_id, photo_url, photo_order)
SELECT 
  (SELECT dr.id FROM daily_records dr JOIN users u ON dr.user_id = u.id WHERE u.line_user_id = 'U1234567890' AND dr.record_date = '2025-01-15' LIMIT 1),
  'https://example.com/food1.jpg',
  0
ON CONFLICT DO NOTHING;

INSERT INTO photos (daily_record_id, photo_url, photo_order)
SELECT 
  (SELECT dr.id FROM daily_records dr JOIN users u ON dr.user_id = u.id WHERE u.line_user_id = 'U1234567890' AND dr.record_date = '2025-01-15' LIMIT 1),
  'https://example.com/food2.jpg',
  1
ON CONFLICT DO NOTHING;

-- ============================================
-- 7. 建立反應記錄（reactions）
-- ============================================

-- 又玉對欣恩的記錄按 👍
INSERT INTO reactions (daily_record_id, user_id, reaction_type)
SELECT 
  (SELECT dr.id FROM daily_records dr JOIN users u ON dr.user_id = u.id WHERE dr.record_date = '2025-01-15' AND u.line_user_id = 'U1234567890' LIMIT 1),
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  '👍'
ON CONFLICT (daily_record_id, user_id) DO UPDATE SET
  reaction_type = EXCLUDED.reaction_type;

-- 小明對欣恩的記錄按 💚
INSERT INTO reactions (daily_record_id, user_id, reaction_type)
SELECT 
  (SELECT dr.id FROM daily_records dr JOIN users u ON dr.user_id = u.id WHERE dr.record_date = '2025-01-15' AND u.line_user_id = 'U1234567890' LIMIT 1),
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  '💚'
ON CONFLICT (daily_record_id, user_id) DO UPDATE SET
  reaction_type = EXCLUDED.reaction_type;

-- ============================================
-- 8. 建立留言記錄（comments）
-- ============================================

-- 又玉的留言
INSERT INTO comments (daily_record_id, user_id, content)
SELECT 
  (SELECT dr.id FROM daily_records dr JOIN users u ON dr.user_id = u.id WHERE dr.record_date = '2025-01-15' AND u.line_user_id = 'U1234567890' LIMIT 1),
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  '看起來很健康！'
ON CONFLICT DO NOTHING;

-- ============================================
-- 9. 建立睡眠記錄（sleep_records）
-- ============================================

-- 欣恩的睡眠記錄（2025-01-15）
INSERT INTO sleep_records (user_id, sleep_hours, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  5.0,
  '2025-01-15'
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  sleep_hours = EXCLUDED.sleep_hours;

-- 又玉的睡眠記錄（2025-01-15）
INSERT INTO sleep_records (user_id, sleep_hours, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  7.5,
  '2025-01-15'
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  sleep_hours = EXCLUDED.sleep_hours;

-- ============================================
-- 10. 建立運動記錄（exercise_records）
-- ============================================

-- 欣恩的運動記錄（2025-01-15）
INSERT INTO exercise_records (user_id, did_exercise, activity, duration_min, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  true,
  '散步',
  30,
  '2025-01-15'
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  did_exercise = EXCLUDED.did_exercise,
  activity = EXCLUDED.activity,
  duration_min = EXCLUDED.duration_min;

-- 又玉的運動記錄（2025-01-15，沒有運動）
INSERT INTO exercise_records (user_id, did_exercise, activity, duration_min, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  false,
  NULL,
  NULL,
  '2025-01-15'
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  did_exercise = EXCLUDED.did_exercise;

-- ============================================
-- 11. 建立每日體重記錄（daily_weight_records）
-- ============================================

-- 欣恩的體重記錄（多筆，用於 Me 頁面的體重歷史）
INSERT INTO daily_weight_records (user_id, weight_kg, body_fat_pct, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  60.5,
  26.0,
  '2025-01-01'
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  weight_kg = EXCLUDED.weight_kg,
  body_fat_pct = EXCLUDED.body_fat_pct;

INSERT INTO daily_weight_records (user_id, weight_kg, body_fat_pct, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  60.0,
  25.5,
  '2025-01-08'
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  weight_kg = EXCLUDED.weight_kg,
  body_fat_pct = EXCLUDED.body_fat_pct;

INSERT INTO daily_weight_records (user_id, weight_kg, body_fat_pct, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  59.5,
  25.0,
  '2025-01-10'  -- 週五
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  weight_kg = EXCLUDED.weight_kg,
  body_fat_pct = EXCLUDED.body_fat_pct;

INSERT INTO daily_weight_records (user_id, weight_kg, body_fat_pct, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  58.9,
  24.8,
  '2025-01-13'
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  weight_kg = EXCLUDED.weight_kg,
  body_fat_pct = EXCLUDED.body_fat_pct;

INSERT INTO daily_weight_records (user_id, weight_kg, body_fat_pct, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  58.2,
  24.5,
  '2025-01-17'  -- 週五
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  weight_kg = EXCLUDED.weight_kg,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- 又玉的體重記錄
INSERT INTO daily_weight_records (user_id, weight_kg, body_fat_pct, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  42.0,
  18.0,
  '2025-01-10'  -- 週五
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  weight_kg = EXCLUDED.weight_kg,
  body_fat_pct = EXCLUDED.body_fat_pct;

INSERT INTO daily_weight_records (user_id, weight_kg, body_fat_pct, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  42.4,
  18.2,
  '2025-01-17'  -- 週五
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  weight_kg = EXCLUDED.weight_kg,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- 小明的體重記錄
INSERT INTO daily_weight_records (user_id, weight_kg, body_fat_pct, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  75.0,
  20.0,
  '2025-01-10'  -- 週五
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  weight_kg = EXCLUDED.weight_kg,
  body_fat_pct = EXCLUDED.body_fat_pct;

INSERT INTO daily_weight_records (user_id, weight_kg, body_fat_pct, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  72.5,
  19.5,
  '2025-01-17'  -- 週五
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  weight_kg = EXCLUDED.weight_kg,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- ============================================
-- 12. 建立週體重記錄（weight_records）
-- ============================================

-- 先刪除測試用戶的舊週體重記錄（避免 week_number 衝突）
DELETE FROM weight_records 
WHERE user_id IN (
  SELECT id FROM users WHERE line_user_id IN ('U1234567890', 'U0987654321', 'U1111111111')
);

-- 欣恩的週體重記錄（第 1 週：2025-01-10 週五）
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  1,
  '2025-01-10',
  -0.5,  -- 從 60.5 減到 59.5
  59.5,
  25.0
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- 欣恩的週體重記錄（第 2 週：2025-01-17 週五）
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  2,
  '2025-01-17',
  -0.7,  -- 從 59.5 減到 58.2（實際是從 58.9 到 58.2，但週記錄是對比上週五）
  58.2,
  24.5
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- 又玉的週體重記錄（第 1 週：2025-01-10 週五）
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  1,
  '2025-01-10',
  0.0,  -- 初始體重
  42.0,
  18.0
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- 又玉的週體重記錄（第 2 週：2025-01-17 週五）
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  2,
  '2025-01-17',
  +0.4,  -- 從 42.0 增到 42.4
  42.4,
  18.2
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- 小明的週體重記錄（第 1 週：2025-01-10 週五）
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  1,
  '2025-01-10',
  0.0,  -- 初始體重
  75.0,
  20.0
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- 小明的週體重記錄（第 2 週：2025-01-17 週五）
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  2,
  '2025-01-17',
  -2.5,  -- 從 75.0 減到 72.5
  72.5,
  19.5
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- ============================================
-- 13. 建立趨勢圖測試數據（最近 6 週：2025-10-17 到 2025-11-21）
-- ============================================

-- 再次確保刪除測試用戶的所有週體重記錄（避免與新數據衝突）
DELETE FROM weight_records 
WHERE user_id IN (
  SELECT id FROM users WHERE line_user_id IN ('U1234567890', 'U0987654321', 'U1111111111')
);

-- 欣恩的 6 週趨勢數據（減重派，持續減重）
-- W1: 2025-10-17
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  1,
  '2025-10-17',
  0.0,  -- 初始週
  60.5,
  26.0
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W2: 2025-10-24
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  2,
  '2025-10-24',
  -0.8,  -- 從 60.5 減到 59.7
  59.7,
  25.5
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W3: 2025-10-31
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  3,
  '2025-10-31',
  -0.3,  -- 從 59.7 減到 59.4
  59.4,
  25.2
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W4: 2025-11-07
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  4,
  '2025-11-07',
  +0.1,  -- 從 59.4 增到 59.5（小反彈）
  59.5,
  25.0
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W5: 2025-11-14
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  5,
  '2025-11-14',
  -0.2,  -- 從 59.5 減到 59.3
  59.3,
  24.8
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W6: 2025-11-21
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  6,
  '2025-11-21',
  -0.5,  -- 從 59.3 減到 58.8
  58.8,
  24.5
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- 又玉的 6 週趨勢數據（增重派，持續增重）
-- W1: 2025-10-17
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  1,
  '2025-10-17',
  0.0,  -- 初始週
  42.0,
  18.0
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W2: 2025-10-24
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  2,
  '2025-10-24',
  +0.1,  -- 從 42.0 增到 42.1
  42.1,
  18.1
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W3: 2025-10-31
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  3,
  '2025-10-31',
  +0.1,  -- 從 42.1 增到 42.2
  42.2,
  18.1
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W4: 2025-11-07
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  4,
  '2025-11-07',
  +0.1,  -- 從 42.2 增到 42.3
  42.3,
  18.2
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W5: 2025-11-14
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  5,
  '2025-11-14',
  +0.2,  -- 從 42.3 增到 42.5
  42.5,
  18.2
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W6: 2025-11-21
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  6,
  '2025-11-21',
  +0.4,  -- 從 42.5 增到 42.9
  42.9,
  18.3
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- 小明的 6 週趨勢數據（減重派，大幅減重）
-- W1: 2025-10-17
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  1,
  '2025-10-17',
  0.0,  -- 初始週
  75.0,
  20.0
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W2: 2025-10-24
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  2,
  '2025-10-24',
  -0.1,  -- 從 75.0 減到 74.9
  74.9,
  19.9
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W3: 2025-10-31
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  3,
  '2025-10-31',
  -0.2,  -- 從 74.9 減到 74.7
  74.7,
  19.8
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W4: 2025-11-07
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  4,
  '2025-11-07',
  -0.3,  -- 從 74.7 減到 74.4
  74.4,
  19.7
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W5: 2025-11-14
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  5,
  '2025-11-14',
  -0.4,  -- 從 74.4 減到 74.0
  74.0,
  19.6
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- W6: 2025-11-21
INSERT INTO weight_records (user_id, week_number, friday_date, change_amount, current_weight, body_fat_pct)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  6,
  '2025-11-21',
  -0.5,  -- 從 74.0 減到 73.5
  73.5,
  19.5
ON CONFLICT (user_id, week_number) DO UPDATE SET
  friday_date = EXCLUDED.friday_date,
  change_amount = EXCLUDED.change_amount,
  current_weight = EXCLUDED.current_weight,
  body_fat_pct = EXCLUDED.body_fat_pct;

-- ============================================
-- 14. 建立更多每日記錄（用於測試不同日期）
-- ============================================

-- 欣恩的記錄（2025-01-13，週一）
INSERT INTO daily_records (user_id, record_date, breakfast, lunch, dinner, note, water_ml, water_goal_ml, poop)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1234567890'),
  '2025-01-13',
  '燕麥',
  '雞胸肉沙拉',
  '水煮蛋',
  '',
  1800,
  2000,
  false
ON CONFLICT (user_id, record_date) DO UPDATE SET
  breakfast = EXCLUDED.breakfast,
  lunch = EXCLUDED.lunch,
  dinner = EXCLUDED.dinner,
  water_ml = EXCLUDED.water_ml,
  poop = EXCLUDED.poop;

-- 又玉的記錄（2025-01-14，週二）
INSERT INTO daily_records (user_id, record_date, breakfast, lunch, dinner, note, water_ml, water_goal_ml, poop)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U0987654321'),
  '2025-01-14',
  '吐司',
  '義大利麵',
  '湯',
  '今天吃很多',
  1600,
  1800,
  true
ON CONFLICT (user_id, record_date) DO UPDATE SET
  breakfast = EXCLUDED.breakfast,
  lunch = EXCLUDED.lunch,
  dinner = EXCLUDED.dinner,
  water_ml = EXCLUDED.water_ml,
  poop = EXCLUDED.poop;

-- 小明的記錄（2025-01-15，週三）
INSERT INTO daily_records (user_id, record_date, breakfast, lunch, dinner, note, water_ml, water_goal_ml, poop)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  '2025-01-15',
  '燕麥粥',
  '雞胸肉沙拉',
  '水煮蛋',
  '今天運動了',
  2500,
  2500,
  true
ON CONFLICT (user_id, record_date) DO UPDATE SET
  breakfast = EXCLUDED.breakfast,
  lunch = EXCLUDED.lunch,
  dinner = EXCLUDED.dinner,
  water_ml = EXCLUDED.water_ml,
  poop = EXCLUDED.poop;

-- 小明的記錄（2025-01-14，週二）
INSERT INTO daily_records (user_id, record_date, breakfast, lunch, dinner, note, water_ml, water_goal_ml, poop)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  '2025-01-14',
  '三明治',
  '牛肉飯',
  '湯',
  '',
  2200,
  2500,
  true
ON CONFLICT (user_id, record_date) DO UPDATE SET
  breakfast = EXCLUDED.breakfast,
  lunch = EXCLUDED.lunch,
  dinner = EXCLUDED.dinner,
  water_ml = EXCLUDED.water_ml,
  poop = EXCLUDED.poop;

-- 小明的記錄（2025-01-13，週一）
INSERT INTO daily_records (user_id, record_date, breakfast, lunch, dinner, note, water_ml, water_goal_ml, poop)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  '2025-01-13',
  '麥片',
  '雞肉飯',
  '水煮蛋',
  '',
  2000,
  2500,
  false
ON CONFLICT (user_id, record_date) DO UPDATE SET
  breakfast = EXCLUDED.breakfast,
  lunch = EXCLUDED.lunch,
  dinner = EXCLUDED.dinner,
  water_ml = EXCLUDED.water_ml,
  poop = EXCLUDED.poop;

-- 小明的睡眠記錄
INSERT INTO sleep_records (user_id, sleep_hours, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  7.0,
  '2025-01-15'
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  sleep_hours = EXCLUDED.sleep_hours;

INSERT INTO sleep_records (user_id, sleep_hours, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  6.5,
  '2025-01-14'
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  sleep_hours = EXCLUDED.sleep_hours;

-- 小明的運動記錄
INSERT INTO exercise_records (user_id, did_exercise, activity, duration_min, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  true,
  '跑步',
  45,
  '2025-01-15'
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  did_exercise = EXCLUDED.did_exercise,
  activity = EXCLUDED.activity,
  duration_min = EXCLUDED.duration_min;

INSERT INTO exercise_records (user_id, did_exercise, activity, duration_min, recorded_at)
SELECT 
  (SELECT id FROM users WHERE line_user_id = 'U1111111111'),
  true,
  '重訓',
  60,
  '2025-01-14'
ON CONFLICT (user_id, recorded_at) DO UPDATE SET
  did_exercise = EXCLUDED.did_exercise,
  activity = EXCLUDED.activity,
  duration_min = EXCLUDED.duration_min;

-- ============================================
-- 完成
-- ============================================

-- 驗證資料
SELECT '✅ 測試資料建立完成！' as status;

-- 查看建立的資料統計
SELECT 
  'users' as table_name,
  COUNT(*) as count
FROM users
WHERE line_user_id IN ('U1234567890', 'U0987654321', 'U1111111111')
UNION ALL
SELECT 'groups', COUNT(*) FROM groups WHERE line_group_id = 'C1234567890'
UNION ALL
SELECT 'group_members', COUNT(*) FROM group_members
UNION ALL
SELECT 'daily_records', COUNT(*) FROM daily_records
UNION ALL
SELECT 'daily_weight_records', COUNT(*) FROM daily_weight_records
UNION ALL
SELECT 'weight_records', COUNT(*) FROM weight_records
UNION ALL
SELECT 'photos', COUNT(*) FROM photos
UNION ALL
SELECT 'reactions', COUNT(*) FROM reactions
UNION ALL
SELECT 'comments', COUNT(*) FROM comments
UNION ALL
SELECT 'sleep_records', COUNT(*) FROM sleep_records
UNION ALL
SELECT 'exercise_records', COUNT(*) FROM exercise_records
UNION ALL
SELECT 'meal_records', COUNT(*) FROM meal_records;


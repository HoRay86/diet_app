-- ============================================
-- Diet Tracker 完整數據庫結構
-- 根據前端 mockData.js 的需求設計
-- 在 Supabase SQL Editor 中執行此腳本
-- ============================================

-- ============================================
-- 輔助函數：自動更新 updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- ============================================
-- 1. 用戶表（users）
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  line_user_id TEXT UNIQUE NOT NULL,
  display_name TEXT,
  picture_url TEXT,
  goal TEXT CHECK (goal IN ('減重', '增重')),
  -- 個人資料欄位
  birth_date DATE,
  height_cm INTEGER,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  activity_level TEXT,
  -- 目標與體重相關
  goal_weight_kg DECIMAL(10, 2),
  initial_weight_kg DECIMAL(10, 2),
  current_weight_kg DECIMAL(10, 2),
  body_fat_pct DECIMAL(5, 2),
  -- 飲水目標
  water_goal_ml INTEGER DEFAULT 2000,
  -- BMR/TDEE（基礎代謝率和每日總消耗）
  bmr INTEGER, -- 基礎代謝率（卡路里），使用 Mifflin-St Jeor Equation 計算
  tdee INTEGER, -- 每日總消耗（卡路里），計算方式：BMR × 活動係數
  -- 時間戳記
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 用戶表索引
CREATE INDEX IF NOT EXISTS idx_users_line_user_id ON users(line_user_id);
CREATE INDEX IF NOT EXISTS idx_users_goal ON users(goal);

-- ============================================
-- 2. 群組表（groups）
-- ============================================
CREATE TABLE IF NOT EXISTS groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  line_group_id TEXT UNIQUE, -- LINE 群組 ID
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 群組表索引
CREATE INDEX IF NOT EXISTS idx_groups_line_group_id ON groups(line_group_id);

-- ============================================
-- 3. 群組成員表（group_members）
-- ============================================
CREATE TABLE IF NOT EXISTS group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- 群組成員表索引
CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON group_members(user_id);

-- ============================================
-- 4. 每日記錄整合表（daily_records）
-- ============================================
-- 這個表用來整合某一天的完整記錄（餐飲、飲水、排便等）
-- 是前端 Feed 頁面的主要數據來源
CREATE TABLE IF NOT EXISTS daily_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  record_date DATE NOT NULL, -- 記錄日期（不包含時間）
  -- 餐飲內容
  breakfast TEXT, -- 早餐內容
  lunch TEXT, -- 午餐內容
  dinner TEXT, -- 晚餐內容
  -- 其他資訊
  note TEXT, -- 備註（如：睡5hr 有點累 / 散步30分鐘）
  -- 飲水與排便
  water_ml INTEGER, -- 飲水量（ml）
  water_goal_ml INTEGER DEFAULT 2000, -- 飲水目標（ml）
  poop BOOLEAN DEFAULT false, -- 是否有排便
  -- 時間戳記
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, record_date) -- 每個用戶每天只能有一筆完整記錄
);

-- 每日記錄表索引
CREATE INDEX IF NOT EXISTS idx_daily_records_user_id ON daily_records(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_records_date ON daily_records(record_date);
CREATE INDEX IF NOT EXISTS idx_daily_records_user_date ON daily_records(user_id, record_date);

-- ============================================
-- 5. 放縱區記錄表（cheat_records）- 已合併到 meal_records
-- ============================================
-- 注意：cheat_records 已合併到 meal_records 表中
-- 使用 meal_records 的 is_cheat 欄位和 meal_type 來區分放縱區記錄

-- ============================================
-- 6. 照片記錄表（photos）
-- ============================================
CREATE TABLE IF NOT EXISTS photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_record_id UUID NOT NULL REFERENCES daily_records(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL, -- 照片 URL
  photo_order INTEGER DEFAULT 0, -- 照片順序（用於排序）
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 照片記錄表索引
CREATE INDEX IF NOT EXISTS idx_photos_daily_record_id ON photos(daily_record_id);
CREATE INDEX IF NOT EXISTS idx_photos_order ON photos(daily_record_id, photo_order);

-- ============================================
-- 7. 反應/表情表（reactions）
-- ============================================
CREATE TABLE IF NOT EXISTS reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_record_id UUID NOT NULL REFERENCES daily_records(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- 誰按的反應
  reaction_type TEXT NOT NULL, -- 反應類型（如：👍, 💚, 🤔）
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(daily_record_id, user_id) -- 每個用戶對同一記錄只能有一種反應（可以更新）
);

-- 反應表索引
CREATE INDEX IF NOT EXISTS idx_reactions_daily_record_id ON reactions(daily_record_id);
CREATE INDEX IF NOT EXISTS idx_reactions_user_id ON reactions(user_id);
CREATE INDEX IF NOT EXISTS idx_reactions_type ON reactions(reaction_type);

-- ============================================
-- 8. 留言表（comments）
-- ============================================
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_record_id UUID NOT NULL REFERENCES daily_records(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- 留言者
  content TEXT NOT NULL, -- 留言內容
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 留言表索引
CREATE INDEX IF NOT EXISTS idx_comments_daily_record_id ON comments(daily_record_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_created_at ON comments(created_at);

-- ============================================
-- 9. 睡眠記錄表（sleep_records）
-- ============================================
CREATE TABLE IF NOT EXISTS sleep_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sleep_hours DECIMAL(4, 2), -- 睡眠時數（如：5.5）
  recorded_at DATE NOT NULL, -- 記錄日期
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, recorded_at) -- 每個用戶每天只能有一筆睡眠記錄
);

-- 睡眠記錄表索引
CREATE INDEX IF NOT EXISTS idx_sleep_records_user_id ON sleep_records(user_id);
CREATE INDEX IF NOT EXISTS idx_sleep_records_date ON sleep_records(recorded_at);

-- ============================================
-- 10. 運動記錄表（exercise_records）
-- ============================================
CREATE TABLE IF NOT EXISTS exercise_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  did_exercise BOOLEAN NOT NULL DEFAULT false, -- 是否有運動
  activity TEXT, -- 活動類型（如：散步、跑步）
  duration_min INTEGER, -- 持續時間（分鐘）
  recorded_at DATE NOT NULL, -- 記錄日期
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, recorded_at) -- 每個用戶每天只能有一筆運動記錄
);

-- 運動記錄表索引
CREATE INDEX IF NOT EXISTS idx_exercise_records_user_id ON exercise_records(user_id);
CREATE INDEX IF NOT EXISTS idx_exercise_records_date ON exercise_records(recorded_at);

-- ============================================
-- 11. 每日體重記錄表（daily_weight_records）
-- ============================================
-- 記錄每日體重（用於 Me 頁面的體重歷史）
CREATE TABLE IF NOT EXISTS daily_weight_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  weight_kg DECIMAL(10, 2) NOT NULL,
  body_fat_pct DECIMAL(5, 2), -- 體脂率
  recorded_at DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, recorded_at) -- 每個用戶每天只能有一筆體重記錄
);

-- 每日體重記錄表索引
CREATE INDEX IF NOT EXISTS idx_daily_weight_records_user_id ON daily_weight_records(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_weight_records_date ON daily_weight_records(recorded_at);

-- ============================================
-- 12. 週體重記錄表（weight_records）
-- ============================================
-- 記錄每週的體重變化（用於 Ranking 頁面）
-- 注意：改為使用週五作為每週基準日
CREATE TABLE IF NOT EXISTS weight_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week_number INTEGER NOT NULL, -- 週數（從開始日期計算）
  friday_date DATE NOT NULL, -- 該週的週五日期（用於查詢和排序）
  change_amount DECIMAL(10, 2) NOT NULL, -- 體重變化量（公斤）
  current_weight DECIMAL(10, 2), -- 當前體重（公斤）
  body_fat_pct DECIMAL(5, 2), -- 體脂率
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, week_number), -- 每個用戶每週只能有一筆記錄
  UNIQUE(user_id, friday_date) -- 每個用戶每個週五只能有一筆記錄
);

-- 週體重記錄表索引
CREATE INDEX IF NOT EXISTS idx_weight_records_user_id ON weight_records(user_id);
CREATE INDEX IF NOT EXISTS idx_weight_records_week ON weight_records(week_number);
CREATE INDEX IF NOT EXISTS idx_weight_records_user_week ON weight_records(user_id, week_number);
CREATE INDEX IF NOT EXISTS idx_weight_records_friday_date ON weight_records(friday_date);
CREATE INDEX IF NOT EXISTS idx_weight_records_user_friday ON weight_records(user_id, friday_date);

-- ============================================
-- 13. 餐飲記錄表（meal_records）
-- ============================================
-- 用於詳細的餐飲記錄（包括正常餐飲和放縱區記錄）
-- 可以與 daily_records 的 breakfast/lunch/dinner 並存
-- 注意：此表同時用於 Feed 頁面（關聯 daily_record_id）和 Me 頁面統計（關聯 user_id）
CREATE TABLE IF NOT EXISTS meal_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  daily_record_id UUID REFERENCES daily_records(id) ON DELETE CASCADE, -- Feed 用（可選）
  meal_type TEXT NOT NULL CHECK (meal_type IN ('早餐', '午餐', '晚餐', '點心', '宵夜', '加餐', '零食', '飲料', '酒', '其他')),
  is_cheat BOOLEAN DEFAULT false, -- 是否為放縱區記錄（宵夜、零食、飲料、酒等）
  content TEXT NOT NULL, -- 食物內容描述
  calories INTEGER, -- 熱量（卡路里）
  image_url TEXT, -- 食物照片 URL
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 餐飲記錄表索引
CREATE INDEX IF NOT EXISTS idx_meal_records_user_id ON meal_records(user_id);
CREATE INDEX IF NOT EXISTS idx_meal_records_daily_record_id ON meal_records(daily_record_id);
CREATE INDEX IF NOT EXISTS idx_meal_records_date ON meal_records(recorded_at);
CREATE INDEX IF NOT EXISTS idx_meal_records_meal_type ON meal_records(meal_type);
CREATE INDEX IF NOT EXISTS idx_meal_records_is_cheat ON meal_records(is_cheat);

-- ============================================
-- 14. 飲水記錄表（water_records）
-- ============================================
-- 保留此表用於記錄多次飲水（如果需要記錄每次飲水）
-- daily_records 的 water_ml 是每日總量
CREATE TABLE IF NOT EXISTS water_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL, -- 飲水量（ml）
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 飲水記錄表索引
CREATE INDEX IF NOT EXISTS idx_water_records_user_id ON water_records(user_id);
CREATE INDEX IF NOT EXISTS idx_water_records_date ON water_records(recorded_at);

-- ============================================
-- 15. 排便記錄表（poop_records）
-- ============================================
-- 保留此表用於記錄多次排便（如果需要記錄每次排便）
-- daily_records 的 poop 是每日是否有排便
CREATE TABLE IF NOT EXISTS poop_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  has_poop BOOLEAN NOT NULL DEFAULT false,
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 排便記錄表索引
CREATE INDEX IF NOT EXISTS idx_poop_records_user_id ON poop_records(user_id);
CREATE INDEX IF NOT EXISTS idx_poop_records_date ON poop_records(recorded_at);

-- ============================================
-- 16. 備註/心情記錄表（notes）
-- ============================================
-- 用於存放備註、心情、小murmur等（如：生日、為什麼吃這麼多等）
-- 注意：運動和睡眠已有專門的表（exercise_records, sleep_records）
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  daily_record_id UUID NOT NULL REFERENCES daily_records(id) ON DELETE CASCADE,
  content TEXT NOT NULL, -- 備註內容
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 備註表索引
CREATE INDEX IF NOT EXISTS idx_notes_daily_record_id ON notes(daily_record_id);
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at);

-- ============================================
-- 17. 啟用 Row Level Security (RLS)
-- ============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE sleep_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_weight_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE weight_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE poop_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 18. 建立 RLS 政策
-- ============================================
-- 注意：這是為了開發方便，生產環境應該設定更嚴格的權限

-- 用戶表政策
CREATE POLICY "Users can read own data" ON users
  FOR SELECT USING (true);

CREATE POLICY "Users can insert own data" ON users
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own data" ON users
  FOR UPDATE USING (true);

-- 群組表政策
CREATE POLICY "Users can read groups" ON groups
  FOR SELECT USING (true);

CREATE POLICY "Users can manage group members" ON group_members
  FOR ALL USING (true);

-- 每日記錄相關表政策
CREATE POLICY "Users can manage own daily records" ON daily_records
  FOR ALL USING (true);

CREATE POLICY "Users can manage own photos" ON photos
  FOR ALL USING (true);

CREATE POLICY "Users can manage own reactions" ON reactions
  FOR ALL USING (true);

CREATE POLICY "Users can manage own comments" ON comments
  FOR ALL USING (true);

-- 健康記錄相關表政策
CREATE POLICY "Users can manage own sleep records" ON sleep_records
  FOR ALL USING (true);

CREATE POLICY "Users can manage own exercise records" ON exercise_records
  FOR ALL USING (true);

CREATE POLICY "Users can manage own daily weight records" ON daily_weight_records
  FOR ALL USING (true);

CREATE POLICY "Users can manage own weight records" ON weight_records
  FOR ALL USING (true);

CREATE POLICY "Users can manage own meal records" ON meal_records
  FOR ALL USING (true);

CREATE POLICY "Users can manage own water records" ON water_records
  FOR ALL USING (true);

CREATE POLICY "Users can manage own poop records" ON poop_records
  FOR ALL USING (true);

CREATE POLICY "Users can manage own notes" ON notes
  FOR ALL USING (true);

-- ============================================
-- 19. 建立自動更新 updated_at 的觸發器
-- ============================================
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_groups_updated_at BEFORE UPDATE ON groups
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_daily_records_updated_at BEFORE UPDATE ON daily_records
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 完成
-- ============================================

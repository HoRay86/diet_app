# Postman API 測試指南

## 📋 已實現的 API 列表

### 1. 用戶相關 API

#### ✅ POST /api/users/sync
**同步 LINE 用戶資料到資料庫**

**請求方式：** `POST`  
**URL：** `http://localhost:3000/api/users/sync`

**Headers：**
```
Content-Type: application/json
```

**Body (JSON)：**
```json
{
  "userId": "U1234567890abcdef",
  "displayName": "測試用戶",
  "pictureUrl": "https://example.com/avatar.jpg",
}
```

**成功響應：**
```json
{
  "success": true,
  "user": {
    "id": "uuid-here",
    "lineUserId": "U1234567890abcdef",
    "name": "測試用戶",
    "pictureUrl": "https://example.com/avatar.jpg"
  }
}
```

---

#### ✅ GET /api/users/:userId
**獲取用戶資料**

**請求方式：** `GET`  
**URL：** `http://localhost:3000/api/users/U1234567890abcdef`

**成功響應：**
```json
{
  "success": true,
  "user": {
    "id": "uuid-here",
    "lineUserId": "U1234567890abcdef",
    "name": "測試用戶",
    "pictureUrl": "https://example.com/avatar.jpg",
    "goal": "減重",
    "goalWeightKg": 60.5,
    "createdAt": "2025-01-15T10:00:00Z"
  }
}
```

---

#### ✅ PUT /api/users/:userId/settings
**更新用戶設定（目標、個人資料等）**

**請求方式：** `PUT`  
**URL：** `http://localhost:3000/api/users/U1234567890abcdef/settings`

**Headers：**
```
Content-Type: application/json
```

**Body (JSON)：**
```json
{
  "goalType": "loss",
  "goalWeight": 60.5,
  "baselineWeight": 65.0,
  "height": 165,
  "birthDate": "1990-01-15",
  "gender": "female",
  "activityLevel": "moderate"
}
```

**參數說明：**
- `goalType`: 使用英文值 `"loss"`（減重）或 `"gain"`（增重）
- `activityLevel`: 使用英文值，可選值：
  - `"sedentary"` - 久坐（幾乎不運動）
  - `"light"` - 輕量活動（每週運動1~3天）
  - `"moderate"` - 中等活動（每週運動3~5天）
  - `"high"` - 高強度活動（每週運動5~7天）
  - `"very_high"` - 非常高強度活動（每日均有大量長時間運動）

**成功響應：**
```json
{
  "success": true,
  "user": {
    "id": "uuid-here",
    "lineUserId": "U1234567890abcdef",
    "goal": "減重",
    "goalType": "loss",
    "goalWeightKg": 60.5,
    "initialWeightKg": 65.0,
    "heightCm": 165,
    "birthDate": "1990-01-15",
    "age": 35,
    "gender": "female",
    "activityLevel": "moderate"
  }
}
```

---

### 2. Feed 相關 API

#### ✅ GET /api/feed/daily
**獲取某一天的 Feed 數據**

**請求方式：** `GET`  
**URL：** `http://localhost:3000/api/feed/daily?date=2025-01-15&userId=U1234567890abcdef&groupId=C1234567890abcdef`

**Query Parameters：**
- `date` (required): 日期，格式 `YYYY-MM-DD`
- `userId` (required): LINE userId
- `groupId` (required): LINE groupId

**成功響應：**
```json
{
  "date": "2025-01-15",
  "noRecordUsers": ["小明", "小華"],
  "dailyRecords": [
    {
      "recordId": "uuid-here",
      "user": {
        "userId": "U1234567890abcdef",
        "displayName": "測試用戶",
        "avatarUrl": "https://example.com/avatar.jpg",
        "avatarInitial": "測",
        "goalTypeCode": "loss",
        "goalTypeText": "減重派"
      },
      "breakfast": "無糖豆漿＋地瓜",
      "lunch": "燙青菜＋半碗飯",
      "dinner": "鹽水雞 去皮",
      "cheat": {
        "lateNight": "鹽酥雞 半份",
        "snack": "巧克力一條"
      },
      "note": "睡5hr 有點累",
      "waterMl": 1200,
      "waterGoalMl": 2000,
      "poop": true,
      "photos": ["https://example.com/photo1.jpg"],
      "reactions": [
        { "type": "👍", "count": 2 }
      ],
      "myReactionType": "👍",
      "commentsPreviewCount": 4,
      "comments": [...],
      "createdAt": "2025-01-15T22:40:00+08:00"
    }
  ]
}
```

---

#### ✅ POST /api/feed/records
**創建/更新每日記錄**

**請求方式：** `POST`  
**URL：** `http://localhost:3000/api/feed/records`

**Headers：**
```
Content-Type: application/json
```

**Body (JSON)：**
```json
{
  "userId": "U1234567890abcdef",
  "groupId": "C1234567890abcdef",
  "date": "2025-01-15",
  "meals": {
    "breakfast": "無糖豆漿＋地瓜",
    "lunch": "燙青菜＋半碗飯",
    "dinner": "鹽水雞 去皮"
  },
  "cheat": {
    "lateNight": "鹽酥雞 半份",
    "snack": "巧克力一條",
    "drink": "珍奶無糖去冰",
    "alcohol": "",
    "other": ""
  },
  "waterMl": 1200,
  "poop": true,
  "wellness": {
    "sleepHours": 7.5,
    "exercise": {
      "did": true,
      "activity": "散步",
      "durationMin": 30
    }
  },
  "body": {
    "weightKg": 65.5,
    "bodyFatPct": 25.0
  },
  "photoUrls": [
    "https://example.com/photo1.jpg",
    "https://example.com/photo2.jpg"
  ],
  "note": "睡5hr 有點累 / 散步30分鐘"
}
```

**成功響應：**
```json
{
  "success": true,
  "recordId": "uuid-here"
}
```

---

## 🚀 測試步驟

### 前置準備

1. **啟動後端服務器**
   ```bash
   cd /Users/rayho/diet-tracker
   npm run dev
   ```
   服務器應該運行在 `http://localhost:3000`

2. **準備測試數據**
   - 需要一個有效的 LINE userId（例如：`U1234567890abcdef`）
   - 需要一個有效的 LINE groupId（例如：`C1234567890abcdef`）
   - 如果資料庫中還沒有群組，需要先創建

### 測試順序建議

#### 步驟 1：同步用戶資料
1. 打開 Postman
2. 創建新請求：`POST http://localhost:3000/api/users/sync`
3. Headers 設置：`Content-Type: application/json`
4. Body 選擇 `raw` → `JSON`，填入：
   ```json
   {
     "userId": "U1234567890abcdef",
     "displayName": "測試用戶",
     "pictureUrl": "https://example.com/avatar.jpg",
     "statusMessage": "Hello World"
   }
   ```
5. 點擊 Send
6. 應該返回用戶資料，記下返回的 `id` 或 `lineUserId`

#### 步驟 2：創建群組（如果需要）
如果資料庫中還沒有群組，需要先手動在 Supabase 中創建，或者實現一個創建群組的 API。

**或者，可以直接在 Supabase SQL Editor 中執行：**
```sql
INSERT INTO groups (line_group_id, name, description)
VALUES ('C1234567890abcdef', '測試群組', '這是一個測試群組')
ON CONFLICT (line_group_id) DO NOTHING;

-- 將用戶加入群組（需要先獲取 user.id 和 group.id）
INSERT INTO group_members (group_id, user_id)
SELECT g.id, u.id
FROM groups g, users u
WHERE g.line_group_id = 'C1234567890abcdef'
  AND u.line_user_id = 'U1234567890abcdef'
ON CONFLICT (group_id, user_id) DO NOTHING;
```

#### 步驟 3：創建記錄
1. 創建新請求：`POST http://localhost:3000/api/feed/records`
2. Headers 設置：`Content-Type: application/json`
3. Body 選擇 `raw` → `JSON`，填入完整的記錄資料
4. 點擊 Send
5. 應該返回 `{ "success": true, "recordId": "..." }`

#### 步驟 4：查看 Feed
1. 創建新請求：`GET http://localhost:3000/api/feed/daily?date=2025-01-15&userId=U1234567890abcdef&groupId=C1234567890abcdef`
2. 點擊 Send
3. 應該返回剛才創建的記錄

#### 步驟 5：更新用戶設定
1. 創建新請求：`PUT http://localhost:3000/api/users/U1234567890abcdef/settings`
2. Headers 設置：`Content-Type: application/json`
3. Body 選擇 `raw` → `JSON`，填入設定資料
4. 點擊 Send

---

## 📝 Postman Collection 範例

可以在 Postman 中創建一個 Collection，包含以下請求：

### 1. 用戶同步
```
POST http://localhost:3000/api/users/sync
```

### 2. 獲取用戶
```
GET http://localhost:3000/api/users/{{userId}}
```

### 3. 更新用戶設定
```
PUT http://localhost:3000/api/users/{{userId}}/settings
```

### 4. 創建記錄
```
POST http://localhost:3000/api/feed/records
```

### 5. 獲取 Feed
```
GET http://localhost:3000/api/feed/daily?date={{date}}&userId={{userId}}&groupId={{groupId}}
```

### 6. 健康檢查
```
GET http://localhost:3000/
```

---

## ⚠️ 常見問題

### 1. 404 Not Found
- 確認後端服務器是否正在運行
- 確認 URL 是否正確
- 確認路由是否正確註冊

### 2. 500 Internal Server Error
- 檢查後端終端日誌，查看具體錯誤訊息
- 確認資料庫連接是否正常
- 確認環境變數是否正確設置

### 3. 400 Bad Request
- 檢查請求 Body 格式是否正確
- 檢查必填欄位是否都有提供
- 確認資料類型是否正確

### 4. 資料庫錯誤
- 確認資料庫表是否已創建
- 確認用戶和群組是否存在
- 檢查外鍵約束是否正確

---

## 🔍 調試技巧

1. **查看後端日誌**
   - 所有 API 請求都會在後端終端輸出日誌
   - 查看 `console.log` 和 `console.error` 訊息

2. **檢查資料庫**
   - 在 Supabase Dashboard 中查看表數據
   - 確認資料是否正確插入

3. **使用 Postman Console**
   - 在 Postman 中啟用 Console 查看詳細請求/響應

---

## 📌 測試數據範例

### 最小測試數據（創建記錄）
```json
{
  "userId": "U1234567890abcdef",
  "date": "2025-01-15",
  "meals": {
    "breakfast": "測試早餐"
  },
  "waterMl": 500,
  "poop": false,
  "wellness": {},
  "body": {},
  "photoUrls": [],
  "note": ""
}
```

### 完整測試數據（創建記錄）
```json
{
  "userId": "U1234567890abcdef",
  "groupId": "C1234567890abcdef",
  "date": "2025-01-15",
  "meals": {
    "breakfast": "無糖豆漿＋地瓜",
    "lunch": "燙青菜＋半碗飯",
    "dinner": "鹽水雞 去皮"
  },
  "cheat": {
    "lateNight": "鹽酥雞 半份",
    "snack": "巧克力一條"
  },
  "waterMl": 1200,
  "poop": true,
  "wellness": {
    "sleepHours": 7.5,
    "exercise": {
      "did": true,
      "activity": "散步",
      "durationMin": 30
    }
  },
  "body": {
    "weightKg": 65.5,
    "bodyFatPct": 25.0
  },
  "photoUrls": [],
  "note": "睡5hr 有點累 / 散步30分鐘"
}
```

---

**最後更新**: 2025-01-XX


# 📚 API 開發文檔

> **快速導航**: [README.md](./README.md) | [NEXT_STEPS.md](./NEXT_STEPS.md) | [CONFIG_AND_QA.md](./CONFIG_AND_QA.md)

## ✅ 已完成

### 1. HTTP 客戶端
- ✅ `web-liff/src/services/http.js` - 通用 HTTP 請求函數
- ✅ 支援 GET、POST、PUT、DELETE
- ✅ 自動處理 JSON 序列化和錯誤處理

### 2. 用戶同步 API
- ✅ `POST /api/users/sync` - 同步 LINE 用戶資料
- ✅ `GET /api/users/:userId` - 獲取用戶資料
- ✅ 前端自動同步：LIFF 初始化後自動調用同步 API

## 📋 測試步驟

### 1. 設置環境變數

**前端** (`web-liff/.env`):
```env
VITE_LIFF_ID=2008389957-d4p6mBDn
VITE_API_URL=http://localhost:3000
```

**後端** (`server/src/config/env.js` 或環境變數):
```env
SUPABASE_URL=你的Supabase_URL
SUPABASE_ANON_KEY=你的Supabase_Key
PORT=3000
```

### 2. 啟動服務

**終端 1 - 後端**:
```bash
npm run dev
```

**終端 2 - 前端**:
```bash
cd web-liff
npm run dev
```

**終端 3 - ngrok（後端）**:
```bash
ngrok start backend
```

**終端 4 - ngrok（前端）**:
```bash
ngrok start frontend
```

### 3. 測試用戶同步

1. 在 LINE 中打開 LIFF 應用
2. 打開瀏覽器開發者工具（Console）
3. 應該看到 `✅ 用戶資料同步成功`
4. 檢查 Supabase Dashboard → Table Editor → `users` 表
5. 應該看到新建立的用戶記錄

### 4. 檢查 API

**測試用戶同步 API**:
```bash
curl -X POST http://localhost:3000/api/users/sync \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "U1234567890",
    "displayName": "測試用戶",
    "pictureUrl": "https://example.com/photo.jpg"
  }'
```

**測試獲取用戶 API**:
```bash
curl http://localhost:3000/api/users/U1234567890
```

## 🎯 下一步開發

### 優先級 1：Feed API ⏳

**需要實現的 API**:
1. `GET /api/feed/daily?date=2024-01-01&groupId=xxx` - 獲取每日動態
2. `POST /api/feed/records` - 創建新記錄
3. `POST /api/feed/reactions` - 新增/更新反應
4. `POST /api/feed/comments` - 新增留言

**相關文件**:
- 前端服務: `web-liff/src/services/feed.service.js`
- Mock 數據: `web-liff/src/mockData.js` (查看數據結構)

### 優先級 2：Me API ⏳

**需要實現的 API**:
1. `GET /api/me/data?userId=xxx` - 獲取個人數據
2. `POST /api/me/weight` - 提交體重和體脂肪

**相關文件**:
- 前端服務: `web-liff/src/services/me.service.js`
- Mock 數據: `web-liff/src/mockData.js` (查看 `mockMeResponse`)

### 優先級 3：Ranking API ⏳

**需要實現的 API**:
1. `GET /api/ranking/weekly?weekNumber=8&groupId=xxx` - 獲取週排名

**相關文件**:
- 前端服務: `web-liff/src/services/ranking.service.js`
- Mock 數據: `web-liff/src/mockData.js` (查看 `mockRankingResponse`)

## 📝 API 開發模板

### Controller 模板

```javascript
// server/src/controllers/example.controller.js
import { supabase } from '../config/db.js';

export async function getExample(req, res) {
  try {
    // 1. 驗證參數
    const { param } = req.params;
    const { query } = req.query;

    // 2. 查詢資料庫
    const { data, error } = await supabase
      .from('table_name')
      .select('*')
      .eq('column', param);

    if (error) {
      console.error('資料庫錯誤:', error);
      return res.status(500).json({ error: 'Database error' });
    }

    // 3. 轉換資料格式（如果需要）
    const result = data.map(item => ({
      // 轉換邏輯
    }));

    // 4. 返回結果
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('API 錯誤:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
```

### Route 模板

```javascript
// server/src/routes/example.route.js
import { Router } from 'express';
import { getExample } from '../controllers/example.controller.js';

const router = Router();

router.get('/:param', getExample);

export default router;
```

### 服務層模板

```javascript
// web-liff/src/services/example.service.js
import { get, post } from './http.js';

export async function getExampleData(params) {
  return get('/api/example', { params });
}

export async function createExample(payload) {
  return post('/api/example', payload);
}
```

## 🔍 資料庫查詢範例

### 查詢用戶的記錄

```javascript
const { data, error } = await supabase
  .from('daily_records')
  .select(`
    *,
    user:users(*),
    photos:photos(*),
    reactions:reactions(*)
  `)
  .eq('user_id', userId)
  .eq('date', date)
  .order('created_at', { ascending: false });
```

### 查詢群組成員

```javascript
const { data, error } = await supabase
  .from('group_members')
  .select(`
    *,
    user:users(*)
  `)
  .eq('group_id', groupId)
  .eq('is_active', true);
```

### 插入記錄

```javascript
const { data, error } = await supabase
  .from('daily_records')
  .insert({
    user_id: userId,
    date: date,
    note: note,
    group_id: groupId,
  })
  .select()
  .single();
```

## ⚠️ 注意事項

1. **錯誤處理**: 所有 API 都應該有適當的錯誤處理
2. **資料驗證**: 驗證輸入參數，避免 SQL 注入
3. **權限檢查**: 確保用戶只能訪問自己的資料（使用 RLS）
4. **資料格式**: 確保返回的資料格式與前端期望一致
5. **日誌記錄**: 記錄重要的操作和錯誤

## 🐛 常見問題

### Q: API 請求失敗，顯示 CORS 錯誤
**A**: 需要在後端添加 CORS 中間件：
```javascript
// server/src/app.js
import cors from 'cors';
app.use(cors());
```

### Q: Supabase 查詢返回空陣列
**A**: 檢查：
1. 資料是否存在
2. RLS 政策是否允許查詢
3. 查詢條件是否正確

### Q: 用戶同步失敗
**A**: 檢查：
1. 後端服務器是否運行
2. `VITE_API_URL` 是否正確
3. 資料庫連接是否正常

## 📚 相關文檔

- [Supabase 文檔](https://supabase.com/docs)
- [Express 路由文檔](https://expressjs.com/en/guide/routing.html)
- [前端 Mock 數據結構](./web-liff/src/mockData.js)


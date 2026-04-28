# LINE Bot 加入群組機制說明

## 📋 概述

關於 LINE Bot 加入群組的機制和處理方式。

---

## ✅ 官方機器人加入群組的機制

### 1. **自動加入（推薦）**

**官方 LINE Bot 可以直接加入群組**，不需要等待 Bot 回應。

#### 加入方式：

1. **在群組中邀請 Bot**：
   - 在 LINE 群組中，點擊「新增」→「邀請好友」
   - 搜尋你的 Bot 名稱（例如：熊控仔飲控小幫手）
   - 選擇 Bot 並確認加入

2. **Bot 會自動加入**：
   - Bot 會自動成為群組成員
   - 不需要 Bot 手動確認
   - 這是 LINE 的標準機制

### 2. **處理 join 事件**

當 Bot 被加入群組時，LINE 會發送 `join` 事件到你的 Webhook。

**當前實現**（`server/src/services/line-service.js`）：

```javascript
// 如果是 join 事件
if (event.type === "join") {
  await replyMessage(event.replyToken, [
    { type: "text", text: "大家好，我是你們的飲控紀錄小惡魔 💪" }
  ]);
  return;
}
```

### 3. **建議的改進**

在 `join` 事件中，你可以：

1. **記錄群組資訊**：
   ```javascript
   if (event.type === "join") {
     const groupId = event.source.groupId;
     const groupName = event.source.groupName; // 如果可用
     
     // 記錄群組到資料庫
     await ensureGroupExists(groupId, groupName);
     
     // 發送歡迎訊息
     await replyMessage(event.replyToken, [
       { 
         type: "text", 
         text: `大家好！我是熊控仔飲控小幫手 🐻\n\n輸入「熊仔」可以開啟主選單，開始記錄你的飲食和體重吧！` 
       }
     ]);
   }
   ```

2. **記錄群組成員**：
   ```javascript
   // 當用戶在群組中發送訊息時
   if (event.source.groupId) {
     const groupId = event.source.groupId;
     const userId = event.source.userId;
     
     // 確保用戶加入群組
     await ensureUserInGroup(userId, groupId);
   }
   ```

---

## 🔍 驗證 Bot 是否已加入群組

### 方法 1：在群組中測試

1. 在群組中輸入 `熊仔` 或 `熊控仔`
2. 如果 Bot 回應，表示已成功加入

### 方法 2：檢查 Webhook 日誌

查看後端日誌，確認是否收到來自群組的事件：

```bash
# 後端日誌應該顯示
處理事件: join
# 或
處理事件: message
# 並且 event.source.groupId 有值
```

### 方法 3：檢查資料庫

查詢 `groups` 和 `group_members` 表：

```sql
-- 查看所有群組
SELECT * FROM groups;

-- 查看群組成員
SELECT 
  g.name as group_name,
  u.name as user_name,
  u.line_user_id
FROM group_members gm
JOIN groups g ON gm.group_id = g.id
JOIN users u ON gm.user_id = u.id;
```

---

## ⚠️ 常見問題

### Q1: Bot 沒有回應？

**可能原因**：
1. Bot 未正確加入群組
2. Webhook URL 未設置或未驗證
3. 後端服務未運行
4. LINE 簽名驗證失敗

**解決方法**：
1. 確認 Bot 已在群組成員列表中
2. 檢查 LINE Developers Console 的 Webhook URL 設置
3. 確認後端服務正在運行（`npm run dev`）
4. 檢查 `LINE_CHANNEL_SECRET` 環境變數是否正確

### Q2: Bot 需要手動確認才能加入？

**答案**：不需要。官方 LINE Bot 會自動加入群組。

如果遇到這種情況，可能是：
- 使用的是測試帳號（非官方 Bot）
- Bot 的設定有問題
- LINE 版本問題（建議更新到最新版本）

### Q3: 如何讓 Bot 自動打招呼？

**實現方式**：

在 `handleEvent` 函數中處理 `join` 事件：

```javascript
if (event.type === "join") {
  const groupId = event.source.groupId;
  
  // 記錄群組
  await ensureGroupExists(groupId);
  
  // 發送歡迎訊息
  await replyMessage(event.replyToken, [
    {
      type: "text",
      text: `大家好！我是熊控仔飲控小幫手 🐻\n\n輸入「熊仔」可以開啟主選單，開始記錄你的飲食和體重吧！`
    }
  ]);
}
```

---

## 📝 最佳實踐

### 1. **記錄群組資訊**

當 Bot 加入群組時，記錄群組資訊到資料庫：

```javascript
async function ensureGroupExists(lineGroupId, groupName = null) {
  const { data: existingGroup } = await supabase
    .from('groups')
    .select('*')
    .eq('line_group_id', lineGroupId)
    .single();
  
  if (existingGroup) {
    return existingGroup;
  }
  
  const { data: newGroup } = await supabase
    .from('groups')
    .insert({
      line_group_id: lineGroupId,
      name: groupName || '未命名群組',
    })
    .select()
    .single();
  
  return newGroup;
}
```

### 2. **處理 leave 事件**

當 Bot 被移除群組時，處理 `leave` 事件：

```javascript
if (event.type === "leave") {
  const groupId = event.source.groupId;
  
  // 可選：記錄離開時間或清理資料
  console.log(`Bot 離開群組: ${groupId}`);
  
  // 注意：leave 事件沒有 replyToken，不能回覆訊息
  return;
}
```

### 3. **群組成員管理**

當用戶在群組中發送訊息時，確保用戶被記錄為群組成員：

```javascript
if (event.source.groupId) {
  const lineUserId = event.source.userId;
  const groupId = event.source.groupId;
  
  // 1. 查找或創建用戶
  const user = await getOrCreateUser(lineUserId);
  
  // 2. 確保群組存在
  await ensureGroupExists(groupId);
  
  // 3. 確保用戶加入群組
  await ensureUserInGroup(user.id, groupId);
}
```

---

## 🔗 相關資源

- [LINE Developers - Join Event](https://developers.line.biz/zh-hant/docs/messaging-api/join-event/)
- [LINE Developers - Leave Event](https://developers.line.biz/zh-hant/docs/messaging-api/leave-event/)
- [LINE Developers - Group Source Object](https://developers.line.biz/zh-hant/docs/messaging-api/source-object/#group)

---

## 📌 總結

1. ✅ **官方 LINE Bot 可以直接加入群組**，不需要等待回應
2. ✅ **處理 `join` 事件**來記錄群組資訊和發送歡迎訊息
3. ✅ **處理 `leave` 事件**來清理或記錄離開時間
4. ✅ **在訊息事件中管理群組成員**，確保用戶被正確記錄

---

**最後更新**: 2024-01-XX




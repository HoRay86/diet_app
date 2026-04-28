# 🔧 ngrok 多隧道配置指南

## ⚠️ 重要問題說明

**ngrok 免費版的限制**：
- 當同時啟動多個隧道時（使用配置文件），**所有隧道會共用同一個隨機域名**
- 例如：兩個隧道都使用 `symphonic-untangentially-taryn.ngrok-free.dev`
- 這導致無法區分後端和前端服務

**解決方案**：必須分別啟動兩個獨立的 ngrok 實例，每個實例會獲得不同的域名。

## ✅ 解決方案（免費版必須使用方式 3）

### ⚠️ 方式 1 和 2 不適用於免費版

**不推薦**：`ngrok start backend frontend` 或 `ngrok start --all`
- ❌ 免費版會讓所有隧道共用同一個域名
- ❌ 無法區分後端和前端服務

### ✅ 方式 3：分別啟動（免費版唯一可行方案）

**終端 1 - 後端隧道**：
```bash
ngrok http 3000
```
或使用腳本：
```bash
./start-ngrok-backend.sh
```

**終端 2 - 前端隧道**：
```bash
ngrok http 5173
```
或使用腳本：
```bash
./start-ngrok-frontend.sh
```

**重要**：
- ✅ 必須使用 `ngrok http <port>` 直接指定端口
- ✅ 不要使用配置文件（`ngrok start backend`），因為會共用域名
- ✅ 每個實例會獲得**不同的域名**
- ✅ 可以分別查看每個隧道的狀態
- ✅ 可以分別重啟某個隧道

**預期輸出**：

終端 1（後端）：
```
Forwarding    https://xxxx-backend.ngrok-free.app -> http://localhost:3000
```

終端 2（前端）：
```
Forwarding    https://yyyy-frontend.ngrok-free.app -> http://localhost:5173
```

**注意**：兩個 URL 的域名部分（`xxxx-backend` 和 `yyyy-frontend`）**必須不同**！

---

## 📋 配置文件位置

ngrok v3 配置文件位於：
```
~/Library/Application Support/ngrok/ngrok.yml
```

當前配置：
```yaml
version: "3"
agent:
    authtoken: YOUR_AUTH_TOKEN

tunnels:
  backend:
    addr: 3000
    proto: http
    schemes: [https]
    inspect: false
    
  frontend:
    addr: 5173
    proto: http
    schemes: [https]
    inspect: false
```

---

## 🔍 驗證隧道是否正確啟動

### 1. 檢查 ngrok Web Interface

訪問：`http://127.0.0.1:4040`

你應該看到：
- **兩個隧道**同時運行
- `backend` 隧道：`https://xxxx-backend.ngrok-free.app` → `http://localhost:3000`
- `frontend` 隧道：`https://yyyy-frontend.ngrok-free.app` → `http://localhost:5173`

### 2. 檢查終端輸出

正確的輸出應該類似：
```
Session Status                online
Account                       your-email@example.com
Version                       3.32.0
Region                        United States (us)
Latency                       45ms
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://xxxx-backend.ngrok-free.app -> http://localhost:3000
Forwarding                    https://yyyy-frontend.ngrok-free.app -> http://localhost:5173

Connections                   ttl     opn     rt1     rt5     p50     p90
                              0       0       0.00    0.00    0.00    0.00
```

**重要**：你應該看到**兩行 Forwarding**，分別對應 backend 和 frontend。

---

## ⚠️ 常見問題

### Q1: 只看到一個 Forwarding 行？

**原因**：可能只啟動了一個隧道，或者 `--all` 沒有正確工作。

**解決**：
1. 使用 `ngrok start backend frontend`（明確指定）
2. 或分別在兩個終端啟動

### Q2: 兩個隧道指向同一個 URL？

**原因**：配置文件可能有問題，或 ngrok 版本問題。

**解決**：
1. 檢查配置文件是否正確（見上方配置）
2. 確認兩個隧道的 `addr` 不同（3000 和 5173）
3. 嘗試分別啟動兩個隧道

### Q3: 如何確認哪個 URL 是哪個服務？

**方法**：
1. 訪問 `http://127.0.0.1:4040` 查看 ngrok Web Interface
2. 在終端輸出中，`Forwarding` 行會顯示映射關係
3. 直接訪問 URL：
   - 後端 URL → 應該看到 API 響應（如 `{"ok":true,"message":"Hello Diet Tracker API"}`）
   - 前端 URL → 應該看到 React 應用界面

---

## 📝 更新 LINE 設定

啟動 ngrok 後，需要更新 LINE Developers Console 的設定：

### 1. Webhook URL（後端）

1. 前往 [LINE Developers Console](https://developers.line.biz/console/)
2. 選擇你的 Channel
3. 進入 **Messaging API** → **Webhook URL**
4. 填入：`https://xxxx-backend.ngrok-free.app/webhook`
5. 點擊 **Verify** 測試連接

### 2. LIFF Endpoint URL（前端）

1. 在 LINE Developers Console，進入 **LIFF** 頁面
2. 找到你的 LIFF 應用（ID: `2008389957-d4p6mBDn`）
3. 點擊 **Edit**
4. 設定 **Endpoint URL**: `https://yyyy-frontend.ngrok-free.app`
5. 點擊 **Update** 儲存

---

## 🚀 完整啟動流程

1. **啟動後端服務器**（終端 1）：
   ```bash
   npm run dev
   ```

2. **啟動前端服務器**（終端 2）：
   ```bash
   cd web-liff
   npm run dev
   ```

3. **啟動 ngrok 隧道**（終端 3）：
   ```bash
   ngrok start backend frontend
   ```
   或使用腳本：
   ```bash
   ./start-ngrok.sh
   ```

4. **更新 LINE 設定**：
   - 複製後端 URL → 更新 Webhook URL
   - 複製前端 URL → 更新 LIFF Endpoint URL

5. **測試**：
   - 在 LINE 發送 `熊仔` → 應該收到主選單
   - 點擊主選單按鈕 → 應該打開 LIFF 應用

---

**最後更新**: 2024-11-11


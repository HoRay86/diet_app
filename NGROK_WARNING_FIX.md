# 🔧 ngrok 免費版警告頁面問題修復

## ⚠️ 問題說明

ngrok 免費版會在每個頁面頂部插入一個警告橫幅，這個橫幅會導致：

1. **CSP (Content Security Policy) 錯誤**：
   - ngrok 的警告頁面試圖載入 `ngrok.com` 的資源（字體、圖片）
   - 但被瀏覽器的 CSP 阻止，導致 Console 出現錯誤

2. **JavaScript 錯誤**：
   - `allerrors.js` 中的 import 語句無法正常執行
   - 可能導致頁面無法正常載入

3. **頁面空白**：
   - 這些錯誤可能導致 React 應用無法正常初始化

## ✅ 解決方案

### 方案 1：添加 CSP Meta Tag（已修復）

我已經在 `index.html` 中添加了 CSP meta tag，允許 ngrok 的資源載入：

```html
<meta http-equiv="Content-Security-Policy" content="default-src 'self' 'unsafe-inline' 'unsafe-eval' data: https://ngrok.com https://*.ngrok-free.dev https://*.ngrok-free.app https://*.ngrok.io; img-src 'self' data: https: w3.org/svg/2000 https://ngrok.com; font-src 'self' data: https:;">
```

**注意**：這只是臨時解決方案，用於開發環境。

### 方案 2：本地開發不使用 ngrok（推薦）

**最佳實踐**：在本地開發時，前端直接使用 `localhost:3000` 作為 API URL，不需要通過 ngrok。

**配置方式**：

1. **本地開發**（瀏覽器直接訪問 `localhost:5173`）：
   - 前端自動使用 `http://localhost:3000` 作為 API URL
   - 不需要 ngrok

2. **LINE 測試**（通過 ngrok 訪問）：
   - 前端自動使用 ngrok URL 作為 API URL
   - 需要啟動 ngrok 轉發前端（5173）

**前端 `.env`**（不需要設定 `VITE_API_URL`）：
```env
VITE_LIFF_ID=2008389957-d4p6mBDn
```

前端會自動判斷：
- 如果在 `localhost` → 使用 `http://localhost:3000`
- 如果在 ngrok → 使用同一個 ngrok URL

### 方案 3：使用 ngrok 的靜態域名（需要付費）

升級到 ngrok 付費版，可以：
- 獲得固定域名（不會每次重啟都改變）
- 跳過警告頁面
- 同時運行多個隧道

---

## 🚀 使用步驟

### 本地開發（不需要 ngrok）

1. **啟動後端**：
   ```bash
   npm run dev
   ```

2. **啟動前端**：
   ```bash
   cd web-liff
   npm run dev
   ```

3. **訪問**：`http://localhost:5173`
   - 前端會自動使用 `http://localhost:3000` 作為 API URL
   - 不會有 ngrok 警告頁面的問題

### LINE 測試（需要 ngrok）

1. **啟動 ngrok**（只轉發前端）：
   ```bash
   ngrok http 5173
   ```

2. **更新 LINE LIFF Endpoint**：
   - 使用 ngrok 提供的 URL

3. **訪問**：在 LINE 中打開 LIFF 應用
   - 前端會自動使用同一個 ngrok URL 作為 API URL
   - 雖然會有警告頁面，但已經添加了 CSP 允許 ngrok 資源

---

## 🔍 驗證修復

1. **清除瀏覽器快取**：
   - `Cmd+Shift+R` (Mac) 或 `Ctrl+Shift+R` (Windows)

2. **重新載入頁面**

3. **檢查 Console**：
   - CSP 錯誤應該消失或減少
   - 應該能看到 React 應用的正常日誌

4. **檢查頁面**：
   - 應該能看到應用界面，而不是空白頁面

---

## ⚠️ 注意事項

1. **CSP Meta Tag 只是臨時解決方案**：
   - 在生產環境中，應該使用更嚴格的 CSP 設定
   - 目前只是為了讓 ngrok 警告頁面能正常載入

2. **本地開發優先**：
   - 建議在本地開發時不使用 ngrok
   - 只有在 LINE 中測試時才使用 ngrok

3. **考慮升級 ngrok**：
   - 如果經常需要測試，考慮升級到付費版
   - 可以獲得固定域名和更好的體驗

---

**最後更新**：2025-01-XX


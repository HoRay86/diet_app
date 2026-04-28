// HTTP 客戶端 - 用於調用後端 API
// 智能判斷 API URL：
// 1. 如果設定了 VITE_API_URL，優先使用環境變數
// 2. 如果在 ngrok 環境中（通過 ngrok 訪問），使用同一個 ngrok URL（因為免費版共用同一個 URL）
// 3. 否則使用 localhost:3000（本地開發）

function getApiBaseUrl() {
  // 優先使用環境變數
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  
  // 判斷是否在 ngrok 環境中
  const hostname = window.location.hostname;
  const isNgrok = hostname.includes('ngrok') || hostname.includes('ngrok-free.dev') || hostname.includes('ngrok-free.app');
  
  if (isNgrok) {
    // 在 ngrok 環境中，使用同一個 ngrok URL（因為免費版前端和後端共用同一個 URL）
    // 移除端口號（如果有），因為 ngrok 使用標準的 443 端口
    return `${window.location.protocol}//${hostname}`;
  }
  
  // 本地開發，使用 localhost:3000
  return 'http://localhost:3000';
}

const API_BASE_URL = getApiBaseUrl();

/**
 * 發送 JSON 請求到後端 API
 * @param {string} path - API 路徑（例如：'/api/users/sync'）
 * @param {Object} options - fetch 選項
 * @returns {Promise<Object>} JSON 回應
 */
export async function fetchJson(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...(options.headers || {}),
    },
  };

  // 如果有 body，轉換為 JSON 字串
  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  try {
    console.log(`[API] 請求: ${url}`, config);
    const response = await fetch(url, config);
    console.log(`[API] 回應: ${response.status} ${response.statusText}`);
    
    // 檢查 Content-Type 是否為 JSON
    const contentType = response.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');
    
    // 檢查狀態碼
    if (!response.ok) {
      const errorText = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        // 如果不是 JSON，可能是 HTML 錯誤頁面
        if (errorText.includes('<!doctype') || errorText.includes('<html')) {
          errorData = { 
            message: `後端服務可能未運行或配置錯誤 (HTTP ${response.status})。請檢查後端服務和 VITE_API_URL 設定。` 
          };
        } else {
          errorData = { message: errorText || `HTTP ${response.status}` };
        }
      }
      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    // 檢查回應是否為 JSON
    if (!isJson) {
      const text = await response.text();
      if (text.includes('<!doctype') || text.includes('<html')) {
        throw new Error(`後端返回了 HTML 而非 JSON。請檢查後端服務是否正常運行，以及 VITE_API_URL 是否正確設定為後端 API 地址。\n當前 API URL: ${API_BASE_URL}`);
      }
      throw new Error(`後端返回了非 JSON 格式的資料: ${text.substring(0, 100)}`);
    }

    // 解析 JSON 回應
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`API 請求失敗 [${path}]:`, error);
    // 如果是網路錯誤，提供更詳細的訊息
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(`無法連接到後端服務。請檢查：\n1. 後端服務是否運行\n2. VITE_API_URL 是否正確設定\n當前 API URL: ${API_BASE_URL}`);
    }
    throw error;
  }
}

/**
 * GET 請求
 */
export async function get(path, options = {}) {
  return fetchJson(path, { ...options, method: 'GET' });
}

/**
 * POST 請求
 */
export async function post(path, body, options = {}) {
  return fetchJson(path, { ...options, method: 'POST', body });
}

/**
 * PUT 請求
 */
export async function put(path, body, options = {}) {
  return fetchJson(path, { ...options, method: 'PUT', body });
}

/**
 * DELETE 請求
 */
export async function del(path, options = {}) {
  return fetchJson(path, { ...options, method: 'DELETE' });
}

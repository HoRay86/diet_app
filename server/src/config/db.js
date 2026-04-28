import { createClient } from '@supabase/supabase-js';
// 確保 env.js 已載入（設置環境變數默認值）
// 注意：env.js 通常通過 app.js 載入，但為了確保順序，我們也在這裡載入
import './env.js';

// 從環境變數獲取 Supabase 配置（在 env.js 載入後）
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.warn('⚠️ Supabase 配置未設定，部分功能可能無法使用');
  console.warn('請設定 SUPABASE_URL 和 SUPABASE_ANON_KEY 環境變數');
  console.warn('當前 SUPABASE_URL:', supabaseUrl || '未設置');
  console.warn('當前 SUPABASE_ANON_KEY:', supabaseKey ? '已設置' : '未設置');
}

// 創建 Supabase 客戶端
export const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

// 測試連接
export async function testConnection() {
  if (!supabase) {
    console.error('❌ Supabase 客戶端未初始化');
    return false;
  }

  try {
    const { data, error } = await supabase.from('users').select('count').limit(1);
    if (error && error.code !== 'PGRST116') { // PGRST116 是表不存在的錯誤
      console.error('❌ Supabase 連接失敗:', error.message);
      return false;
    }
    console.log('✅ Supabase 連接成功');
    return true;
  } catch (error) {
    console.error('❌ Supabase 連接錯誤:', error.message);
    return false;
  }
}

export default supabase;



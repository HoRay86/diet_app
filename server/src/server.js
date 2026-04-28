import app from './app.js';
import { testConnection } from './config/db.js';

const PORT = process.env.PORT || 3000;

// 啟動服務器
app.listen(PORT, async () => {
    console.log(`🚀 Server is running on port ${PORT}`);
    
    // 測試數據庫連接
    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
        console.log('📊 Testing Supabase connection...');
        await testConnection();
    } else {
        console.warn('⚠️  Supabase 未設定，部分功能可能無法使用');
    }
});
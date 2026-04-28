// Set environment variables if not already set (僅用於本地開發，生產環境應使用 .env 文件)
if (!process.env.PORT) {
  process.env.PORT = '3000';
}

if (!process.env.LINE_CHANNEL_SECRET) {
  process.env.LINE_CHANNEL_SECRET = '4046798a7de2d9e33939565dc4c8d15c';
}

if (!process.env.LINE_CHANNEL_ACCESS_TOKEN) {
    process.env.LINE_CHANNEL_ACCESS_TOKEN = 'PQ6FWDXt9pdmRzYR4keEXBYffqIG7wN0Ng+6/QseS4zFbvwdOeu/MvUSSFgiF6Exo7nfzF7Ro1pMquiI6lUdhUY75aLegW4x3KOVYMEwzm7C+hXFhzuwlMY90ll1JTMRzZi1KaMx4R0uncgkdxA4YQdB04t89/1O/w1cDnyilFU=';
}

if (!process.env.LIFF_ID) {
  process.env.LIFF_ID = '2008389957-d4p6mBDn';
}
if (!process.env.SUPABASE_URL) {
  process.env.SUPABASE_URL = 'https://kmeslvjgqxmrgdsuzdbb.supabase.co';
}
if (!process.env.SUPABASE_ANON_KEY) {
  process.env.SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImttZXNsdmpncXhtcmdkc3V6ZGJiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE4ODcxNTMsImV4cCI6MjA3NzQ2MzE1M30.DDLi0ta66aSm-fQ_z96fGnpY5teuXRJ6p0kFiOuMRWw';
}

// Supabase 配置（生產環境必須設定）
// SUPABASE_URL: 你的 Supabase 專案 URL
// SUPABASE_ANON_KEY: 你的 Supabase Anon Key
// 在 Supabase Dashboard > Settings > API 中可以找到

export default {
  PORT: process.env.PORT,
  LINE_CHANNEL_SECRET: process.env.LINE_CHANNEL_SECRET,
  LINE_CHANNEL_ACCESS_TOKEN: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  LIFF_ID: process.env.LIFF_ID,
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY
};
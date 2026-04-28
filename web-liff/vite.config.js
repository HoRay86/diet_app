import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
export default defineConfig({
  plugins:[react()],
  resolve:{ alias:{ '@': path.resolve(__dirname, 'src') } },
  server: {
    host: true, // 允許外部訪問
    port: 5173,
    strictPort: false,
    // 允許所有 ngrok 域名
    allowedHosts: [
      '.ngrok-free.app',
      '.ngrok.io',
      '.ngrok-free.dev',
      'localhost'
    ]
  }
})
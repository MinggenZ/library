import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Cho phép truy cập từ điện thoại trong cùng mạng Wi-Fi
    port: 5173,
    // Chuyển tiếp mọi yêu cầu /api sang backend Express ở cổng 5000
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
});

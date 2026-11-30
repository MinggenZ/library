import express from 'express';
import cors from 'cors';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import bookRoutes from './routes/bookRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = '0.0.0.0';

// Middleware cho phép frontend gọi API (CORS) và phân tích body JSON
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Route kiểm tra trạng thái server
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server Thư viện sách đang hoạt động' });
});

// Gắn các API quản lý sách
app.use('/api/books', bookRoutes);

// Phục vụ bản build của frontend (client/dist) để dùng chung 1 cổng trên điện thoại qua LAN
const clientDistPath = path.resolve(__dirname, '../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));

  // Trả về index.html cho các đường dẫn giao diện (không phải /api)
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Xử lý route API không tồn tại
app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'Endpoint API không tồn tại.' });
});

// Middleware xử lý lỗi tổng quát (ví dụ JSON body sai cú pháp)
app.use((err, req, res, next) => {
  console.error('Lỗi không mong muốn:', err);
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Dữ liệu JSON gửi lên không đúng định dạng.' });
  }
  res.status(500).json({ message: 'Đã xảy ra lỗi nội bộ máy chủ.' });
});

// Lấy danh sách địa chỉ IP mạng LAN để hiển thị khi khởi động
function getLanUrls(port) {
  const urls = [];
  const interfaces = os.networkInterfaces();
  for (const list of Object.values(interfaces)) {
    for (const iface of list || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        urls.push(`http://${iface.address}:${port}`);
      }
    }
  }
  return urls;
}

app.listen(PORT, HOST, () => {
  console.log('Ứng dụng đang chạy tại:');
  console.log(`  - Máy tính:   http://localhost:${PORT}`);
  const lanUrls = getLanUrls(PORT);
  lanUrls.forEach((url) => console.log(`  - Điện thoại: ${url}`));
});

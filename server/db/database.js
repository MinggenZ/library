import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { seedBooks } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Đường dẫn tới file cơ sở dữ liệu SQLite nằm ngay trong thư mục db/
const dbPath = path.join(__dirname, 'library.db');
const db = new Database(dbPath);

// Bật chế độ WAL giúp SQLite đọc/ghi đồng thời ổn định và nhanh hơn
db.pragma('journal_mode = WAL');

// Đăng ký hàm chuẩn hóa chuỗi tiếng Việt cho SQLite để tìm kiếm không phân biệt hoa/thường và dấu
db.function('normalize_text', (value) => {
  if (!value) return '';
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
});

// Tạo bảng books nếu chưa tồn tại
db.exec(`
  CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    genre TEXT DEFAULT '',
    published_year INTEGER,
    isbn TEXT DEFAULT '',
    cover_url TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Chưa đọc' CHECK (status IN ('Chưa đọc', 'Đang đọc', 'Đã đọc')),
    rating INTEGER CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
    notes TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );
`);

// Kiểm tra nếu bảng chưa có dữ liệu thì chèn sách mẫu ban đầu
const { count } = db.prepare('SELECT COUNT(*) AS count FROM books').get();

if (count === 0) {
  const insertStmt = db.prepare(`
    INSERT INTO books (title, author, genre, published_year, isbn, cover_url, status, rating, notes, created_at)
    VALUES (@title, @author, @genre, @published_year, @isbn, @cover_url, @status, @rating, @notes, @created_at)
  `);

  // Dùng transaction để chèn toàn bộ dữ liệu mẫu một cách an toàn và nhanh chóng
  const insertMany = db.transaction((books) => {
    for (const book of books) {
      insertStmt.run(book);
    }
  });

  insertMany(seedBooks);
  console.log(`Đã khởi tạo ${seedBooks.length} quyển sách mẫu vào SQLite.`);
}

export default db;

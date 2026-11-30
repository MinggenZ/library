import db from '../db/database.js';
import { validateBookInput } from '../utils/validateBook.js';

// Tính thống kê tổng quan và danh sách thể loại hiện có trong thư viện
function getLibraryMeta() {
  const stats = db.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'Đã đọc' THEN 1 ELSE 0 END) AS read,
      SUM(CASE WHEN status = 'Đang đọc' THEN 1 ELSE 0 END) AS reading,
      SUM(CASE WHEN status = 'Chưa đọc' THEN 1 ELSE 0 END) AS unread
    FROM books
  `).get();

  const genreRows = db.prepare(`
    SELECT DISTINCT genre FROM books
    WHERE genre IS NOT NULL AND TRIM(genre) != ''
    ORDER BY genre COLLATE NOCASE ASC
  `).all();

  return {
    stats: {
      total: stats.total || 0,
      read: stats.read || 0,
      reading: stats.reading || 0,
      unread: stats.unread || 0
    },
    genres: genreRows.map((row) => row.genre)
  };
}

// [GET] /api/books - Lấy danh sách sách (hỗ trợ tìm kiếm, lọc, sắp xếp)
export function getAllBooks(req, res) {
  try {
    const { search = '', genre = '', status = '', sort = 'newest' } = req.query;
    const conditions = [];
    const params = {};

    // Tìm kiếm theo tiêu đề hoặc tác giả (hỗ trợ không dấu tiếng Việt)
    if (search.trim()) {
      conditions.push(`(
        normalize_text(title) LIKE '%' || normalize_text(@search) || '%'
        OR normalize_text(author) LIKE '%' || normalize_text(@search) || '%'
      )`);
      params.search = search.trim();
    }

    if (genre && genre !== 'all') {
      conditions.push('genre = @genre');
      params.genre = genre;
    }

    if (status && status !== 'all') {
      conditions.push('status = @status');
      params.status = status;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sortMap = {
      newest: 'datetime(created_at) DESC, id DESC',
      oldest: 'datetime(created_at) ASC, id ASC',
      title_asc: 'title COLLATE NOCASE ASC',
      title_desc: 'title COLLATE NOCASE DESC',
      rating_desc: 'COALESCE(rating, 0) DESC, datetime(created_at) DESC'
    };
    const orderBy = sortMap[sort] || sortMap.newest;

    const books = db.prepare(`SELECT * FROM books ${whereClause} ORDER BY ${orderBy}`).all(params);
    const meta = getLibraryMeta();

    res.json({ books, stats: meta.stats, genres: meta.genres });
  } catch (error) {
    console.error('Lỗi khi lấy danh sách sách:', error);
    res.status(500).json({ message: 'Không thể tải danh sách sách. Vui lòng thử lại.' });
  }
}

// [GET] /api/books/:id - Lấy chi tiết 1 quyển sách
export function getBookById(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID sách không hợp lệ.' });
    }
    const book = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    if (!book) {
      return res.status(404).json({ message: 'Không tìm thấy quyển sách này.' });
    }
    res.json({ book });
  } catch (error) {
    console.error('Lỗi khi lấy chi tiết sách:', error);
    res.status(500).json({ message: 'Đã xảy ra lỗi máy chủ.' });
  }
}

// [POST] /api/books - Thêm sách mới
export function createBook(req, res) {
  try {
    const { isValid, errors, sanitized } = validateBookInput(req.body);
    if (!isValid) {
      return res.status(400).json({ message: 'Dữ liệu đầu vào chưa hợp lệ.', errors });
    }

    const result = db.prepare(`
      INSERT INTO books (title, author, genre, published_year, isbn, cover_url, status, rating, notes)
      VALUES (@title, @author, @genre, @published_year, @isbn, @cover_url, @status, @rating, @notes)
    `).run(sanitized);

    const createdBook = db.prepare('SELECT * FROM books WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ message: 'Thêm sách mới thành công.', book: createdBook });
  } catch (error) {
    console.error('Lỗi khi thêm sách:', error);
    res.status(500).json({ message: 'Không thể thêm sách. Vui lòng thử lại.' });
  }
}

// [PUT] /api/books/:id - Cập nhật thông tin sách
export function updateBook(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID sách không hợp lệ.' });
    }

    const existingBook = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    if (!existingBook) {
      return res.status(404).json({ message: 'Không tìm thấy quyển sách cần cập nhật.' });
    }

    const { isValid, errors, sanitized } = validateBookInput(req.body);
    if (!isValid) {
      return res.status(400).json({ message: 'Dữ liệu cập nhật chưa hợp lệ.', errors });
    }

    db.prepare(`
      UPDATE books
      SET title = @title, author = @author, genre = @genre, published_year = @published_year,
          isbn = @isbn, cover_url = @cover_url, status = @status, rating = @rating, notes = @notes
      WHERE id = @id
    `).run({ ...sanitized, id });

    const updatedBook = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    res.json({ message: 'Cập nhật thông tin sách thành công.', book: updatedBook });
  } catch (error) {
    console.error('Lỗi khi cập nhật sách:', error);
    res.status(500).json({ message: 'Không thể cập nhật sách. Vui lòng thử lại.' });
  }
}

// [DELETE] /api/books/:id - Xóa sách
export function deleteBook(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID sách không hợp lệ.' });
    }

    const existingBook = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    if (!existingBook) {
      return res.status(404).json({ message: 'Không tìm thấy quyển sách cần xóa.' });
    }

    db.prepare('DELETE FROM books WHERE id = ?').run(id);
    res.json({ message: `Đã xóa sách "${existingBook.title}".`, deletedId: id });
  } catch (error) {
    console.error('Lỗi khi xóa sách:', error);
    res.status(500).json({ message: 'Không thể xóa sách. Vui lòng thử lại.' });
  }
}

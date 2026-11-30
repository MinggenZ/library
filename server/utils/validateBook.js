export const VALID_STATUSES = ['Chưa đọc', 'Đang đọc', 'Đã đọc'];

/**
 * Kiểm tra và làm sạch dữ liệu đầu vào của một quyển sách ở phía backend.
 * Trả về { isValid, errors, sanitized }.
 */
export function validateBookInput(payload = {}) {
  const errors = {};
  const currentYear = new Date().getFullYear();

  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  const author = typeof payload.author === 'string' ? payload.author.trim() : '';
  const genre = typeof payload.genre === 'string' ? payload.genre.trim() : '';
  const isbn = typeof payload.isbn === 'string' ? payload.isbn.trim() : '';
  const coverUrl = typeof payload.cover_url === 'string' ? payload.cover_url.trim() : '';
  const status = typeof payload.status === 'string' ? payload.status.trim() : 'Chưa đọc';
  const notes = typeof payload.notes === 'string' ? payload.notes.trim() : '';

  // Kiểm tra tiêu đề (bắt buộc)
  if (!title) {
    errors.title = 'Tiêu đề sách không được để trống.';
  } else if (title.length > 200) {
    errors.title = 'Tiêu đề sách không được vượt quá 200 ký tự.';
  }

  // Kiểm tra tác giả (bắt buộc)
  if (!author) {
    errors.author = 'Tên tác giả không được để trống.';
  } else if (author.length > 150) {
    errors.author = 'Tên tác giả không được vượt quá 150 ký tự.';
  }

  // Kiểm tra thể loại
  if (genre.length > 80) {
    errors.genre = 'Thể loại không được vượt quá 80 ký tự.';
  }

  // Kiểm tra năm xuất bản
  let publishedYear = null;
  if (payload.published_year !== undefined && payload.published_year !== null && payload.published_year !== '') {
    const parsedYear = Number(payload.published_year);
    if (!Number.isInteger(parsedYear) || parsedYear < 1000 || parsedYear > currentYear + 1) {
      errors.published_year = `Năm xuất bản phải là số nguyên từ 1000 đến ${currentYear + 1}.`;
    } else {
      publishedYear = parsedYear;
    }
  }

  // Kiểm tra định dạng ISBN (nếu người dùng có nhập)
  if (isbn) {
    const cleanedIsbn = isbn.replace(/[-\s]/g, '');
    if (!/^(?:\d{9}[\dXx]|\d{13})$/.test(cleanedIsbn)) {
      errors.isbn = 'Mã ISBN không hợp lệ (cần 10 hoặc 13 chữ số, có thể kèm dấu gạch ngang).';
    }
  }

  // Kiểm tra link ảnh bìa (nếu có nhập phải là URL http/https hợp lệ)
  if (coverUrl) {
    try {
      const urlObj = new URL(coverUrl);
      if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
        errors.cover_url = 'Link ảnh bìa phải bắt đầu bằng http:// hoặc https://.';
      }
    } catch {
      errors.cover_url = 'Link ảnh bìa không đúng định dạng URL.';
    }
  }

  // Kiểm tra trạng thái đọc
  if (!VALID_STATUSES.includes(status)) {
    errors.status = 'Trạng thái đọc không hợp lệ (chỉ nhận: Chưa đọc, Đang đọc, Đã đọc).';
  }

  // Kiểm tra đánh giá sao (1 - 5 hoặc null)
  let rating = null;
  if (payload.rating !== undefined && payload.rating !== null && payload.rating !== '') {
    const parsedRating = Number(payload.rating);
    if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      errors.rating = 'Đánh giá phải là số nguyên từ 1 đến 5 sao.';
    } else {
      rating = parsedRating;
    }
  }

  // Kiểm tra ghi chú
  if (notes.length > 2000) {
    errors.notes = 'Ghi chú không được vượt quá 2000 ký tự.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      title,
      author,
      genre,
      published_year: publishedYear,
      isbn,
      cover_url: coverUrl,
      status,
      rating,
      notes
    }
  };
}

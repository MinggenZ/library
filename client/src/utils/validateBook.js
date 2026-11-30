export const BOOK_STATUSES = ['Chưa đọc', 'Đang đọc', 'Đã đọc'];

/**
 * Kiểm tra dữ liệu biểu mẫu sách ở phía frontend trước khi gửi lên API.
 * Trả về object chứa thông báo lỗi theo từng trường (rỗng nếu hợp lệ).
 */
export function validateBookForm(formData) {
  const errors = {};
  const currentYear = new Date().getFullYear();

  const title = (formData.title || '').trim();
  const author = (formData.author || '').trim();
  const genre = (formData.genre || '').trim();
  const isbn = (formData.isbn || '').trim();
  const coverUrl = (formData.cover_url || '').trim();
  const notes = (formData.notes || '').trim();

  if (!title) {
    errors.title = 'Vui lòng nhập tiêu đề sách.';
  } else if (title.length > 200) {
    errors.title = 'Tiêu đề không được vượt quá 200 ký tự.';
  }

  if (!author) {
    errors.author = 'Vui lòng nhập tên tác giả.';
  } else if (author.length > 150) {
    errors.author = 'Tên tác giả không được vượt quá 150 ký tự.';
  }

  if (genre.length > 80) {
    errors.genre = 'Thể loại không được vượt quá 80 ký tự.';
  }

  if (formData.published_year !== '' && formData.published_year !== null && formData.published_year !== undefined) {
    const yearNum = Number(formData.published_year);
    if (!Number.isInteger(yearNum) || yearNum < 1000 || yearNum > currentYear + 1) {
      errors.published_year = `Năm xuất bản phải nằm trong khoảng 1000 - ${currentYear + 1}.`;
    }
  }

  if (isbn) {
    const cleanedIsbn = isbn.replace(/[-\s]/g, '');
    if (!/^(?:\d{9}[\dXx]|\d{13})$/.test(cleanedIsbn)) {
      errors.isbn = 'Mã ISBN cần gồm 10 hoặc 13 chữ số (có thể kèm dấu gạch ngang).';
    }
  }

  if (coverUrl) {
    try {
      const parsed = new URL(coverUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.cover_url = 'Link ảnh bìa phải bắt đầu bằng http:// hoặc https://.';
      }
    } catch {
      errors.cover_url = 'Link ảnh bìa không đúng định dạng URL.';
    }
  }

  if (!BOOK_STATUSES.includes(formData.status)) {
    errors.status = 'Vui lòng chọn trạng thái đọc hợp lệ.';
  }

  if (formData.rating !== null && formData.rating !== '' && formData.rating !== undefined) {
    const ratingNum = Number(formData.rating);
    if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      errors.rating = 'Đánh giá chỉ nhận từ 1 đến 5 sao.';
    }
  }

  if (notes.length > 2000) {
    errors.notes = 'Ghi chú không được vượt quá 2000 ký tự.';
  }

  return errors;
}

import React, { useState, useEffect } from 'react';
import { BOOK_STATUSES, validateBookForm } from '../utils/validateBook.js';
import './BookForm.css';

const INITIAL_FORM = {
  title: '',
  author: '',
  genre: '',
  published_year: '',
  isbn: '',
  cover_url: '',
  status: 'Chưa đọc',
  rating: null,
  notes: ''
};

function BookForm({ initialBook, onSubmit, onClose, isSubmitting }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialBook) {
      setFormData({
        title: initialBook.title || '',
        author: initialBook.author || '',
        genre: initialBook.genre || '',
        published_year: initialBook.published_year ?? '',
        isbn: initialBook.isbn || '',
        cover_url: initialBook.cover_url || '',
        status: initialBook.status || 'Chưa đọc',
        rating: initialBook.rating ?? null,
        notes: initialBook.notes || ''
      });
    } else {
      setFormData(INITIAL_FORM);
    }
    setErrors({});
  }, [initialBook]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, isSubmitting]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleRatingSelect = (star) => {
    setFormData((prev) => ({ ...prev, rating: prev.rating === star ? null : star }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validateBookForm(formData);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    const payload = {
      ...formData,
      published_year: formData.published_year === '' ? null : Number(formData.published_year),
      rating: formData.rating || null
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      if (err.errors && Object.keys(err.errors).length > 0) {
        setErrors(err.errors);
      }
    }
  };

  const isEditing = Boolean(initialBook);
  return (
    <div
      className="modal-backdrop"
      onClick={() => !isSubmitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-form-title"
    >
      <div className="book-form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="book-form-header">
          <h2 id="book-form-title">{isEditing ? 'Chỉnh sửa thông tin sách' : 'Thêm sách mới vào thư viện'}</h2>
          <button type="button" className="modal-close-btn" onClick={onClose} disabled={isSubmitting} aria-label="Đóng">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="book-form" noValidate>
          <div className="form-grid">
            <div className="form-field form-field-full">
              <label htmlFor="title">Tiêu đề sách <span className="required-mark">*</span></label>
              <input id="title" name="title" type="text" value={formData.title} onChange={handleChange}
                placeholder="Ví dụ: Nhà Giả Kim" className={errors.title ? 'has-error' : ''} />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="author">Tác giả <span className="required-mark">*</span></label>
              <input id="author" name="author" type="text" value={formData.author} onChange={handleChange}
                placeholder="Ví dụ: Paulo Coelho" className={errors.author ? 'has-error' : ''} />
              {errors.author && <span className="field-error">{errors.author}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="genre">Thể loại</label>
              <input id="genre" name="genre" type="text" value={formData.genre} onChange={handleChange}
                placeholder="Ví dụ: Tiểu thuyết, Kỹ năng..." className={errors.genre ? 'has-error' : ''} />
              {errors.genre && <span className="field-error">{errors.genre}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="published_year">Năm xuất bản</label>
              <input id="published_year" name="published_year" type="number" value={formData.published_year}
                onChange={handleChange} placeholder="Ví dụ: 2020" className={errors.published_year ? 'has-error' : ''} />
              {errors.published_year && <span className="field-error">{errors.published_year}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="isbn">Mã ISBN</label>
              <input id="isbn" name="isbn" type="text" value={formData.isbn} onChange={handleChange}
                placeholder="10 hoặc 13 chữ số" className={errors.isbn ? 'has-error' : ''} />
              {errors.isbn && <span className="field-error">{errors.isbn}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="status">Trạng thái đọc</label>
              <select id="status" name="status" value={formData.status} onChange={handleChange}
                className={errors.status ? 'has-error' : ''}>
                {BOOK_STATUSES.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              {errors.status && <span className="field-error">{errors.status}</span>}
            </div>

            <div className="form-field">
              <label>Đánh giá (1 - 5 sao)</label>
              <div className="star-picker" role="group" aria-label="Chọn số sao đánh giá">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} type="button"
                    className={`star-pick-btn ${formData.rating >= star ? 'is-selected' : ''}`}
                    onClick={() => handleRatingSelect(star)} title={`${star} sao`} aria-label={`${star} sao`}>
                    ★
                  </button>
                ))}
                {formData.rating && (
                  <button type="button" className="star-clear-btn"
                    onClick={() => setFormData((prev) => ({ ...prev, rating: null }))}>
                    Bỏ chọn
                  </button>
                )}
              </div>
              {errors.rating && <span className="field-error">{errors.rating}</span>}
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="cover_url">Link ảnh bìa</label>
              <input id="cover_url" name="cover_url" type="url" value={formData.cover_url} onChange={handleChange}
                placeholder="https://... (để trống nếu muốn dùng bìa mặc định)"
                className={errors.cover_url ? 'has-error' : ''} />
              {errors.cover_url && <span className="field-error">{errors.cover_url}</span>}
            </div>

            <div className="form-field form-field-full">
              <label htmlFor="notes">Ghi chú</label>
              <textarea id="notes" name="notes" rows="3" value={formData.notes} onChange={handleChange}
                placeholder="Cảm nhận, trích dẫn hay hoặc tiến độ đọc..."
                className={errors.notes ? 'has-error' : ''} />
              {errors.notes && <span className="field-error">{errors.notes}</span>}
            </div>
          </div>

          <div className="book-form-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Hủy
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Đang lưu...' : isEditing ? 'Lưu thay đổi' : 'Thêm sách'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BookForm;

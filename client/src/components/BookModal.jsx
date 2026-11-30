import React, { useEffect } from 'react';
import BookCover from './BookCover.jsx';
import { getStatusClass, StarRating } from './BookCard.jsx';
import './BookModal.css';

function BookModal({ book, onClose, onEdit, onDelete }) {
  // Đóng modal khi nhấn phím Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!book) return null;

  const formattedDate = book.created_at
    ? new Date(book.created_at.replace(' ', 'T')).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      })
    : 'Không rõ';

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-book-title">
      <div className="book-modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Đóng cửa sổ chi tiết">
          ×
        </button>

        <div className="book-modal-layout">
          <div className="book-modal-cover-col">
            <BookCover title={book.title} author={book.author} coverUrl={book.cover_url} size="modal" />
          </div>

          <div className="book-modal-info">
            <div className="book-modal-badges">
              <span className={`status-badge ${getStatusClass(book.status)}`}>{book.status}</span>
              {book.genre && <span className="genre-tag">{book.genre}</span>}
            </div>

            <h2 id="modal-book-title" className="book-modal-title">
              {book.title}
            </h2>
            <p className="book-modal-author">Tác giả: {book.author}</p>

            <div className="book-modal-rating">
              <StarRating rating={book.rating} />
            </div>

            <dl className="book-meta-grid">
              <div>
                <dt>Năm xuất bản</dt>
                <dd>{book.published_year || 'Chưa cập nhật'}</dd>
              </div>
              <div>
                <dt>Mã ISBN</dt>
                <dd>{book.isbn || 'Chưa cập nhật'}</dd>
              </div>
              <div>
                <dt>Ngày thêm</dt>
                <dd>{formattedDate}</dd>
              </div>
            </dl>

            <div className="book-modal-notes">
              <h4>Ghi chú cá nhân</h4>
              <p>{book.notes ? book.notes : 'Chưa có ghi chú cho quyển sách này.'}</p>
            </div>

            <div className="book-modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onEdit(book)}
              >
                Chỉnh sửa
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => onDelete(book)}
              >
                Xóa sách
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookModal;

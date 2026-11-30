import React from 'react';
import BookCover from './BookCover.jsx';
import './BookCard.css';

// Ánh xạ class màu sắc cho từng trạng thái đọc
export function getStatusClass(status) {
  if (status === 'Đã đọc') return 'status-read';
  if (status === 'Đang đọc') return 'status-reading';
  return 'status-unread';
}

// Hiển thị dãy sao đánh giá (1-5)
export function StarRating({ rating }) {
  if (!rating) {
    return <span className="no-rating">Chưa đánh giá</span>;
  }
  return (
    <span className="star-rating" aria-label={`Đánh giá ${rating} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= rating ? 'star-filled' : 'star-empty'}>
          ★
        </span>
      ))}
    </span>
  );
}

function BookCard({ book, viewMode, onView, onEdit, onDelete }) {
  // Ngăn sự kiện nổi bọt để bấm Sửa/Xóa không mở nhầm modal chi tiết
  const handleActionClick = (e, callback) => {
    e.stopPropagation();
    callback(book);
  };

  return (
    <article
      className={`book-card ${viewMode === 'list' ? 'book-card-list' : 'book-card-grid'}`}
      onClick={() => onView(book)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onView(book);
        }
      }}
      role="button"
      aria-label={`Xem chi tiết sách ${book.title}`}
    >
      <BookCover
        title={book.title}
        author={book.author}
        coverUrl={book.cover_url}
        size={viewMode === 'list' ? 'list' : 'card'}
      />

      <div className="book-card-body">
        <div className="book-card-top">
          <span className={`status-badge ${getStatusClass(book.status)}`}>{book.status}</span>
          {book.genre && <span className="genre-tag">{book.genre}</span>}
        </div>

        <h3 className="book-card-title" title={book.title}>
          {book.title}
        </h3>
        <p className="book-card-author">
          {book.author}
          {book.published_year ? ` · ${book.published_year}` : ''}
        </p>

        {viewMode === 'list' && book.notes && (
          <p className="book-card-notes">{book.notes}</p>
        )}

        <div className="book-card-footer">
          <StarRating rating={book.rating} />

          <div className="card-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={(e) => handleActionClick(e, onEdit)}
              title="Chỉnh sửa sách"
              aria-label={`Chỉnh sửa ${book.title}`}
            >
              Sửa
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-danger"
              onClick={(e) => handleActionClick(e, onDelete)}
              title="Xóa sách"
              aria-label={`Xóa ${book.title}`}
            >
              Xóa
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default BookCard;

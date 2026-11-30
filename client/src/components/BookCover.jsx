import React, { useState, useEffect } from 'react';
import './BookCover.css';

// Bảng màu bìa sách cổ điển thay thế khi không có ảnh hoặc ảnh bị lỗi
const FALLBACK_PALETTES = [
  { bg: '#3a5a40', accent: '#a3b18a' },
  { bg: '#7f5539', accent: '#ddb892' },
  { bg: '#4a4e69', accent: '#c9ada7' },
  { bg: '#5c4742', accent: '#d4a373' },
  { bg: '#2f5249', accent: '#b7c9b5' },
  { bg: '#6b4f3a', accent: '#e6ccb2' }
];

function getPaletteForTitle(title = '') {
  let hash = 0;
  for (let i = 0; i < title.length; i += 1) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  return FALLBACK_PALETTES[Math.abs(hash) % FALLBACK_PALETTES.length];
}

function BookCover({ title, author, coverUrl, size = 'card' }) {
  const [hasError, setHasError] = useState(false);

  // Reset trạng thái lỗi mỗi khi đổi URL ảnh bìa
  useEffect(() => {
    setHasError(false);
  }, [coverUrl]);

  const showImage = Boolean(coverUrl && coverUrl.trim() && !hasError);
  const palette = getPaletteForTitle(title);

  if (showImage) {
    return (
      <div className={`book-cover book-cover-${size}`}>
        <img
          src={coverUrl}
          alt={`Bìa sách ${title}`}
          loading="lazy"
          onError={() => setHasError(true)}
        />
      </div>
    );
  }

  // Bìa sách thay thế tối giản mang phong cách sách in cổ điển
  return (
    <div
      className={`book-cover book-cover-fallback book-cover-${size}`}
      style={{ '--cover-bg': palette.bg, '--cover-accent': palette.accent }}
      aria-label={`Bìa minh họa cho sách ${title}`}
    >
      <div className="fallback-spine" />
      <div className="fallback-content">
        <span className="fallback-ornament">✦</span>
        <span className="fallback-title">{title}</span>
        <span className="fallback-divider" />
        <span className="fallback-author">{author}</span>
      </div>
    </div>
  );
}

export default BookCover;

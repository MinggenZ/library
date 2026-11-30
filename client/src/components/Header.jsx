import React from 'react';
import './Header.css';

function Header({ searchQuery, onSearchChange, onAddClick }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        {/* Logo và tên ứng dụng */}
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              <path d="M8 7h8M8 11h6" />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">Thư Viện Cá Nhân</h1>
            <p className="brand-subtitle">Góc lưu giữ những trang sách yêu thích</p>
          </div>
        </div>

        {/* Ô tìm kiếm theo tiêu đề hoặc tác giả */}
        <div className="header-actions">
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Tìm theo tiêu đề hoặc tác giả..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Tìm kiếm sách theo tiêu đề hoặc tác giả"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                onClick={() => onSearchChange('')}
                title="Xóa từ khóa tìm kiếm"
                aria-label="Xóa từ khóa tìm kiếm"
              >
                ×
              </button>
            )}
          </div>

          <button type="button" className="btn btn-primary add-book-btn" onClick={onAddClick}>
            <span aria-hidden="true">+</span>
            <span>Thêm sách</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;

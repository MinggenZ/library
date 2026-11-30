import React from 'react';
import { BOOK_STATUSES } from '../utils/validateBook.js';
import './FilterBar.css';

function FilterBar({
  genres,
  selectedGenre,
  onGenreChange,
  selectedStatus,
  onStatusChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  resultCount
}) {
  return (
    <section className="filter-bar" aria-label="Thanh lọc và sắp xếp sách">
      <div className="filter-controls">
        {/* Lọc theo thể loại */}
        <div className="filter-group">
          <label htmlFor="genre-filter" className="filter-label">
            Thể loại
          </label>
          <select
            id="genre-filter"
            className="filter-select"
            value={selectedGenre}
            onChange={(e) => onGenreChange(e.target.value)}
          >
            <option value="all">Tất cả thể loại</option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        {/* Lọc theo trạng thái đọc */}
        <div className="filter-group">
          <label htmlFor="status-filter" className="filter-label">
            Trạng thái
          </label>
          <select
            id="status-filter"
            className="filter-select"
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="all">Tất cả trạng thái</option>
            {BOOK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {/* Sắp xếp */}
        <div className="filter-group">
          <label htmlFor="sort-select" className="filter-label">
            Sắp xếp
          </label>
          <select
            id="sort-select"
            className="filter-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="newest">Ngày thêm (Mới nhất)</option>
            <option value="oldest">Ngày thêm (Cũ nhất)</option>
            <option value="title_asc">Tên sách (A → Z)</option>
            <option value="title_desc">Tên sách (Z → A)</option>
            <option value="rating_desc">Đánh giá cao nhất</option>
          </select>
        </div>
      </div>

      {/* Số lượng kết quả & chuyển đổi chế độ xem Lưới / Danh sách */}
      <div className="filter-right">
        <span className="result-count">
          Hiển thị <strong>{resultCount}</strong> quyển sách
        </span>

        <div className="view-toggle" role="group" aria-label="Chế độ hiển thị">
          <button
            type="button"
            className={`view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
            onClick={() => onViewModeChange('grid')}
            title="Chế độ lưới"
            aria-label="Xem dạng lưới"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          </button>
          <button
            type="button"
            className={`view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
            onClick={() => onViewModeChange('list')}
            title="Chế độ danh sách"
            aria-label="Xem dạng danh sách"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <circle cx="4" cy="6" r="1" fill="currentColor" />
              <circle cx="4" cy="12" r="1" fill="currentColor" />
              <circle cx="4" cy="18" r="1" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}

export default FilterBar;

import React from 'react';
import './EmptyState.css';

function EmptyState({ hasFilters, onResetFilters, onAddBook }) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">📚</div>
      <h3>{hasFilters ? 'Không tìm thấy quyển sách phù hợp' : 'Thư viện của bạn chưa có sách nào'}</h3>
      <p>
        {hasFilters
          ? 'Thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc để xem toàn bộ sách.'
          : 'Hãy bắt đầu thêm quyển sách đầu tiên để xây dựng tủ sách cá nhân của riêng bạn.'}
      </p>
      {hasFilters ? (
        <button type="button" className="btn btn-secondary" onClick={onResetFilters}>
          Xóa bộ lọc
        </button>
      ) : (
        <button type="button" className="btn btn-primary" onClick={onAddBook}>
          + Thêm quyển sách đầu tiên
        </button>
      )}
    </div>
  );
}

export default EmptyState;

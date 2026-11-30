import React from 'react';
import './StatsBar.css';

function StatsBar({ stats, activeStatus, onSelectStatus }) {
  const cards = [
    { key: 'all', label: 'Tổng số sách', value: stats.total, tone: 'total' },
    { key: 'Đã đọc', label: 'Đã đọc', value: stats.read, tone: 'read' },
    { key: 'Đang đọc', label: 'Đang đọc', value: stats.reading, tone: 'reading' },
    { key: 'Chưa đọc', label: 'Chưa đọc', value: stats.unread, tone: 'unread' }
  ];

  return (
    <section className="stats-bar" aria-label="Thống kê thư viện">
      {cards.map((item) => {
        const isActive = activeStatus === item.key;
        return (
          <button
            key={item.key}
            type="button"
            className={`stat-card stat-${item.tone} ${isActive ? 'is-active' : ''}`}
            onClick={() => onSelectStatus(item.key)}
            title={`Lọc theo: ${item.label}`}
          >
            <span className="stat-label">{item.label}</span>
            <strong className="stat-value">{item.value}</strong>
          </button>
        );
      })}
    </section>
  );
}

export default StatsBar;

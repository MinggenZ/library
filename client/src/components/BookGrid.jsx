import React from 'react';
import BookCard from './BookCard.jsx';
import './BookGrid.css';

function BookGrid({ books, viewMode, onViewBook, onEditBook, onDeleteBook }) {
  return (
    <section
      className={viewMode === 'list' ? 'book-list' : 'book-grid'}
      aria-label="Danh sách sách trong thư viện"
    >
      {books.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          viewMode={viewMode}
          onView={onViewBook}
          onEdit={onEditBook}
          onDelete={onDeleteBook}
        />
      ))}
    </section>
  );
}

export default BookGrid;

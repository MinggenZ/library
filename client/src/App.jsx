import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header.jsx';
import StatsBar from './components/StatsBar.jsx';
import FilterBar from './components/FilterBar.jsx';
import BookGrid from './components/BookGrid.jsx';
import BookModal from './components/BookModal.jsx';
import BookForm from './components/BookForm.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Toast from './components/Toast.jsx';
import EmptyState from './components/EmptyState.jsx';
import * as bookApi from './services/bookApi.js';

function App() {
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState({ total: 0, read: 0, reading: 0, unread: 0 });
  const [genres, setGenres] = useState([]);

  // Bộ lọc, tìm kiếm, sắp xếp và chế độ xem
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');

  // Trạng thái tải dữ liệu và hộp thoại
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [viewingBook, setViewingBook] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [deletingBook, setDeletingBook] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  // Debounce từ khóa tìm kiếm để tránh gọi API liên tục khi đang gõ
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadBooks = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await bookApi.fetchBooks({
        search: debouncedSearch,
        genre: selectedGenre,
        status: selectedStatus,
        sort: sortBy
      });
      setBooks(data.books);
      setStats(data.stats);
      setGenres(data.genres);
    } catch (error) {
      showToast(error.message || 'Không thể tải danh sách sách.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, selectedGenre, selectedStatus, sortBy, showToast]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const handleOpenAddForm = () => { setEditingBook(null); setIsFormOpen(true); };
  const handleOpenEditForm = (book) => { setViewingBook(null); setEditingBook(book); setIsFormOpen(true); };

  const handleFormSubmit = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingBook) {
        await bookApi.updateBook(editingBook.id, payload);
        showToast('Cập nhật sách thành công!');
      } else {
        await bookApi.createBook(payload);
        showToast('Đã thêm sách mới vào thư viện!');
      }
      setIsFormOpen(false);
      setEditingBook(null);
      await loadBooks();
    } catch (error) {
      showToast(error.message || 'Không thể lưu thông tin sách.', 'error');
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingBook) return;
    setIsSubmitting(true);
    try {
      await bookApi.deleteBook(deletingBook.id);
      showToast(`Đã xóa sách "${deletingBook.title}".`);
      setDeletingBook(null);
      setViewingBook(null);
      await loadBooks();
    } catch (error) {
      showToast(error.message || 'Không thể xóa sách.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setDebouncedSearch('');
    setSelectedGenre('all');
    setSelectedStatus('all');
  };

  const hasFilters = Boolean(debouncedSearch.trim() || selectedGenre !== 'all' || selectedStatus !== 'all');
  return (
    <div className="app-shell">
      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} onAddClick={handleOpenAddForm} />
      <main className="main-content">
        <div className="container">
          <StatsBar stats={stats} activeStatus={selectedStatus} onSelectStatus={setSelectedStatus} />
          <FilterBar
            genres={genres}
            selectedGenre={selectedGenre}
            onGenreChange={setSelectedGenre}
            selectedStatus={selectedStatus}
            onStatusChange={setSelectedStatus}
            sortBy={sortBy}
            onSortChange={setSortBy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            resultCount={books.length}
          />
          {isLoading ? (
            <div className="loading-state" aria-busy="true">
              <div className="spinner" />
              <p>Đang tải tủ sách của bạn...</p>
            </div>
          ) : books.length === 0 ? (
            <EmptyState hasFilters={hasFilters} onResetFilters={handleResetFilters} onAddBook={handleOpenAddForm} />
          ) : (
            <BookGrid
              books={books}
              viewMode={viewMode}
              onViewBook={setViewingBook}
              onEditBook={handleOpenEditForm}
              onDeleteBook={setDeletingBook}
            />
          )}
        </div>
      </main>
      {viewingBook && (
        <BookModal book={viewingBook} onClose={() => setViewingBook(null)}
          onEdit={handleOpenEditForm} onDelete={(book) => setDeletingBook(book)} />
      )}
      {isFormOpen && (
        <BookForm initialBook={editingBook} onSubmit={handleFormSubmit}
          onClose={() => { setIsFormOpen(false); setEditingBook(null); }} isSubmitting={isSubmitting} />
      )}
      {deletingBook && (
        <ConfirmDialog
          title="Xác nhận xóa sách"
          message={`Bạn có chắc chắn muốn xóa quyển "${deletingBook.title}" khỏi thư viện không?`}
          confirmText="Xóa sách"
          isProcessing={isSubmitting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeletingBook(null)}
        />
      )}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default App;

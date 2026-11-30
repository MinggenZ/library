const API_BASE = '/api/books';

/**
 * Hàm xử lý response chung từ REST API, ném lỗi có kèm field errors nếu server trả về 400.
 */
async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'Đã xảy ra lỗi khi kết nối tới máy chủ.');
    error.status = response.status;
    error.errors = data.errors || {};
    throw error;
  }
  return data;
}

export async function fetchBooks({ search = '', genre = 'all', status = 'all', sort = 'newest' } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (genre && genre !== 'all') params.set('genre', genre);
  if (status && status !== 'all') params.set('status', status);
  if (sort) params.set('sort', sort);

  const queryString = params.toString();
  const url = queryString ? `${API_BASE}?${queryString}` : API_BASE;
  const response = await fetch(url);
  return handleResponse(response);
}

export async function createBook(bookData) {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bookData)
  });
  return handleResponse(response);
}

export async function updateBook(id, bookData) {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bookData)
  });
  return handleResponse(response);
}

export async function deleteBook(id) {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE'
  });
  return handleResponse(response);
}

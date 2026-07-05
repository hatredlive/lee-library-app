import { apiClient } from './client';
import { Book, Category, Loan, Review } from '../../types';

// Books
export const booksAPI = {
  getBooks: (params?: { page?: number; limit?: number; category?: string; search?: string }) =>
    apiClient.get<{
      success: boolean;
      message: string;
      data: { books: Book[]; pagination: any };
    }>('/books', { params }),

  // Admin: fetch all books (admin-only endpoint if backend provides it)
  getAdminBooks: (params?: { page?: number; limit?: number; category?: string; search?: string }) =>
    apiClient.get<{
      success: boolean;
      message: string;
      data: { books: Book[]; pagination: any };
    }>('/admin/books', { params }),

  getBook: (id: string) =>
    apiClient.get<{
      success: boolean;
      message: string;
      data: Book;
    }>(`/books/${id}`),

  updateBook: (id: string, payload: Partial<Book>) =>
    apiClient.put<{
      success: boolean;
      message: string;
      data: Book;
    }>(`/books/${id}`, payload),

  createBook: (payload: Partial<Book> | FormData) =>
    apiClient.post<{
      success: boolean;
      message: string;
      data: Book;
    }>('/books', payload as any),

  deleteBook: (id: string) => apiClient.delete(`/books/${id}`),
};

export const categoriesAPI = {
  getCategories: () => apiClient.get<Category[]>('/categories'),
};

// Loans
export const loansAPI = {
  getLoans: () => apiClient.get<Loan[]>('/loans/my'),

  borrowBook: (bookId: string) => apiClient.post('/loans', { bookId }),

  borrowFromCart: (itemIds: string[], borrowDate: string, duration: number) =>
    apiClient.post('/loans/from-cart', { itemIds, borrowDate, duration }),

  returnBook: (loanId: string) => apiClient.post(`/loans/${loanId}/return`, {}),
};

// Reviews
export const reviewsAPI = {
  getReviews: (bookId: string) => apiClient.get<Review[]>(`/books/${bookId}/reviews`),

  getMyReviews: () => apiClient.get<Review[]>(`/me/reviews`),

  createReview: (bookId: string, data: { star: number; comment: string }) =>
    apiClient.post<Review>(`/reviews`, { bookId: Number(bookId), ...data }),

  deleteReview: (reviewId: string) => apiClient.delete(`/reviews/${reviewId}`),
};

// Auth
export const authAPI = {
  login: (email: string, password: string) =>
    apiClient.post<{
      success: boolean;
      message: string;
      data: { token: string; user: any };
    }>('/auth/login', { email, password }),

  register: (data: { name: string; email: string; password: string; phone?: string }) =>
    apiClient.post<{
      success: boolean;
      message: string;
      data: {
        id: number;
        name: string;
        email: string;
        phone?: string | null;
        profilePhoto?: string | null;
        role: string;
      };
    }>('/auth/register', data),
};
// Users
export const usersAPI = {
  getUsers: () => apiClient.get<any>('/users'),
};
// Profile
export const profileAPI = {
  getProfile: () => apiClient.get<any>('/me'),

  updateProfile: (data: any) => apiClient.patch<any>('/me', data),
};

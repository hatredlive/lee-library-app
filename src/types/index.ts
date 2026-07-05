export interface Category {
  id: number;
  name: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  authorId?: number;
  description: string;
  category: string;
  categoryId?: number;
  cover: string;
  coverImage?: string;
  isbn?: string;
  publishedYear?: number;
  stock: number;
  totalCopies?: number;
  availableCopies?: number;
  rating: number;
  reviews: number;
  publishedDate: string;
}

export interface Loan {
  id: string;
  bookId: string;
  book: Book;
  userId: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'BORROWED' | 'RETURNED' | 'OVERDUE';
}

export interface Review {
  id: string;
  bookId: string;
  userId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  phone?: string;
  role?: string;
  createdAt?: string;
  address?: string;
}

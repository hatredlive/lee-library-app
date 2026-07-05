import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from './components/ui';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import BookListPage from './pages/BookListPage';
import BookDetailPage from './pages/BookDetailPage';
import CategoryPage from './pages/CategoryPage';
import BookByAuthorPage from './pages/BookByAuthorPage';
import ProfilePage from './pages/ProfilePage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import SuccessPage from './pages/SuccessPage';
import AdminPage from './pages/AdminPage';
import AdminBookPreviewPage from './pages/AdminBookPreviewPage';
import AdminBookEditPage from './pages/AdminBookEditPage';
import AdminBookAddPage from './pages/AdminBookAddPage';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AdminRoute from './components/layout/AdminRoute';

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/books" element={<BookListPage />} />
          <Route path="/books/:id" element={<BookDetailPage />} />
          <Route path="/author/:authorName" element={<BookByAuthorPage />} />
          <Route path="/category" element={<CategoryPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/borrowed-list" element={<ProfilePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/success" element={<SuccessPage />} />
          </Route>

          <Route element={<AdminRoute />}>
            <Route path="/admin/borrowed-list" element={<AdminPage />} />
            <Route path="/admin/users" element={<AdminPage />} />
            <Route path="/admin/books" element={<AdminPage />} />
            <Route path="/admin/books/add" element={<AdminBookAddPage />} />
            <Route path="/admin/books/preview/:id" element={<AdminBookPreviewPage />} />
            <Route path="/admin/books/edit/:id" element={<AdminBookEditPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </>
  );
}

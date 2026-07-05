import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Loading } from '../components/ui';
import { useLoans, useUsers, useBooks, useDeleteBook } from '../hooks/useAPI';
import type { Book } from '../types';
import StarIcon from '../assets/Design System/Components/Iconify/Star.png';
import MoreIcon from '../assets/Design System/Components/Iconify/More.png';

const sections = [
  { label: 'Borrowed List', path: '/admin/borrowed-list' },
  { label: 'User', path: '/admin/users' },
  { label: 'Book List', path: '/admin/books' },
];

const statusFilters = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Returned', value: 'returned' },
  { label: 'Overdue', value: 'overdue' },
] as const;

export default function AdminPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isUserPage = location.pathname === '/admin/users';
  const isBookPage = location.pathname === '/admin/books';
  const pageTitle = isUserPage ? 'User' : isBookPage ? 'Book List' : 'Borrowed List';

  const { data: loansData, isLoading: loansLoading, isError: loansError } = useLoans();
  const { data: usersData, isLoading: usersLoading, isError: usersError } = useUsers();
  const loans = Array.isArray(loansData) ? loansData : [];
  const users = Array.isArray(usersData) ? usersData : [];

  const [searchQuery, setSearchQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | 'returned' | 'overdue'>('all');
  const [bookFilter, setBookFilter] = useState<'all' | 'available' | 'borrowed' | 'returned'>(
    'all'
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteBook, setDeleteBook] = useState<Book | null>(null);
  const deleteBookMutation = useDeleteBook();
  const itemsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const filteredLoans = useMemo(() => {
    return loans.filter((loan) => {
      const search = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !search ||
        loan.book.title.toLowerCase().includes(search) ||
        loan.book.author.toLowerCase().includes(search) ||
        loan.book.category.toLowerCase().includes(search) ||
        loan.status.toLowerCase().includes(search) ||
        (loan.borrower?.name ?? '').toLowerCase().includes(search);

      const isOverdue = new Date(loan.dueDate) < new Date() && loan.status === 'BORROWED';
      if (status === 'active') return matchesSearch && !isOverdue && loan.status === 'BORROWED';
      if (status === 'returned') return matchesSearch && loan.status === 'RETURNED';
      if (status === 'overdue') return matchesSearch && isOverdue;
      return matchesSearch;
    });
  }, [loans, searchQuery, status]);

  const filteredUsers = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();
    return users.filter((user) => {
      return (
        !search ||
        user.name.toLowerCase().includes(search) ||
        user.email.toLowerCase().includes(search) ||
        (user.role ?? '').toLowerCase().includes(search) ||
        (user.phone ?? '').toLowerCase().includes(search)
      );
    });
  }, [users, searchQuery]);

  const usersContent = (() => {
    if (usersLoading) {
      return (
        <div className="rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)]">
          <Loading text="Loading users..." />
        </div>
      );
    }
    if (usersError) {
      return (
        <div className="rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)]">
          <p className="text-[#EE1D52]">Unable to load users. Please try again later.</p>
        </div>
      );
    }
    if (filteredUsers.length === 0) {
      return (
        <div className="rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)] text-center text-[#535862]">
          <p className="text-lg font-semibold">No users found.</p>
          <p className="mt-2 text-sm">Try another search query to find registered users.</p>
        </div>
      );
    }

    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    const paginatedUsers = filteredUsers.slice(startIdx, endIdx);

    return (
      <motion.div
        className="overflow-hidden rounded-[24px] bg-white shadow-[0_0_20px_rgba(203,202,202,0.15)]"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      >
        <div className="block md:hidden">
          <div className="flex flex-col items-center gap-4">
            {paginatedUsers.map((user, idx) => (
              <div
                key={user.id}
                className="w-full max-w-[361px] rounded-[12px] bg-white p-4 shadow-[0_0_20px_rgba(203,202,202,0.25)]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-[14px] font-semibold text-[#0A0D12]">No</span>
                  <span className="text-[14px] font-bold text-[#0A0D12]">{startIdx + idx + 1}</span>
                </div>
                <div className="grid gap-2">
                  <div className="flex justify-between">
                    <span className="text-[14px] font-semibold text-[#0A0D12]">Name</span>
                    <span className="text-[14px] font-bold text-[#0A0D12]">{user.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[14px] font-semibold text-[#0A0D12]">Email</span>
                    <span className="text-[14px] font-bold text-[#0A0D12]">{user.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[14px] font-semibold text-[#0A0D12]">
                      Nomor Handphone
                    </span>
                    <span className="text-[14px] font-bold text-[#0A0D12]">
                      {user.phone ?? '-'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[14px] font-semibold text-[#0A0D12]">Created at</span>
                    <span className="text-[14px] font-bold text-[#0A0D12]">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '-'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[#E6E8EE] bg-[#F8FAFF]">
                <th className="px-6 py-4 text-left text-sm font-semibold text-[#0A0D12] w-12">
                  No
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-[#0A0D12]">Name</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-[#0A0D12]">
                  Nomor Handphone
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-[#0A0D12]">Email</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-[#0A0D12]">
                  Created at
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E8EE]">
              {paginatedUsers.map((user, idx) => (
                <tr key={user.id} className="hover:bg-[#F8FAFF] transition-colors">
                  <td className="px-6 py-5 text-sm text-[#414651]">{startIdx + idx + 1}</td>
                  <td className="px-6 py-5 text-sm text-[#414651] font-medium text-[#0A0D12]">
                    {user.name}
                  </td>
                  <td className="px-6 py-5 text-sm text-[#414651]">{user.phone ?? '-'}</td>
                  <td className="px-6 py-5 text-sm text-[#414651]">{user.email}</td>
                  <td className="px-6 py-5 text-sm text-[#414651]">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#E6E8EE] px-6 py-4">
          <p className="text-sm text-[#535862]">
            Showing {startIdx + 1} to {Math.min(endIdx, filteredUsers.length)} of{' '}
            {filteredUsers.length} entries
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-2 rounded border border-[#D5D7DA] text-sm font-medium text-[#414651] hover:bg-[#F8FAFF] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              ← Previous
            </button>

            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
                    page === currentPage
                      ? 'bg-[#1C65DA] text-white'
                      : 'border border-[#D5D7DA] text-[#414651] hover:bg-[#F8FAFF]'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-2 rounded border border-[#D5D7DA] text-sm font-medium text-[#414651] hover:bg-[#F8FAFF] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      </motion.div>
    );
  })();

  return (
    <div className="min-h-screen bg-[#F8FAFF]">
      <div className="mx-auto w-full max-w-[1200px] px-4 pt-[80px] pb-[65px] md:pt-[120px] md:pb-[120px]">
        <div
          className="mb-6 rounded-[16px] bg-[#F5F5F5] flex md:inline-flex flex-wrap justify-center md:justify-between gap-2 p-2 w-full max-w-[361px] mx-auto md:mx-0"
          style={{
            height: 56,
            alignItems: 'center',
          }}
        >
          {sections.map((section) => {
            const isActive = location.pathname === section.path;
            return (
              <Link
                key={section.label}
                to={section.path}
                className={`flex h-10 min-w-[109px] flex-1 items-center justify-center rounded-[12px] px-4 transition-all duration-300 whitespace-nowrap ${
                  isActive
                    ? 'bg-white shadow-[0_0_20px_rgba(203,202,202,0.25)] font-semibold text-[#0A0D12]'
                    : 'bg-transparent text-[#535862] font-medium hover:bg-white/80 hover:text-[#0A0D12]'
                }`}
              >
                {section.label}
              </Link>
            );
          })}
        </div>

        <div className="mb-6">
          <div className="flex flex-col gap-4">
            <div className="w-full max-w-[361px] mx-auto md:mx-0 md:max-w-none">
              <h1 className="mb-2 text-[28px] font-bold leading-[38px] text-[#0A0D12]">
                {pageTitle}
              </h1>
            </div>
          </div>

          {isBookPage ? (
            <div className="flex flex-col gap-6 w-full max-w-[361px] mx-auto md:mx-0 md:w-full md:max-w-[1200px]">
              <div className="flex items-center justify-center md:justify-start">
                <button
                  type="button"
                  onClick={() => navigate('/admin/books/add')}
                  style={{ height: 48, borderRadius: 100 }}
                  className="w-full max-w-[361px] md:w-[240px] flex items-center justify-center bg-[#1C65DA] px-4 py-2 font-['Quicksand'] text-[16px] font-bold text-white"
                >
                  Add Book
                </button>
              </div>

              <div className="flex items-center justify-center md:justify-start">
                <div
                  className="flex items-center w-full max-w-[361px] mx-auto md:mx-0 md:w-full md:max-w-[600px]"
                  style={{
                    height: 48,
                    borderRadius: 9999,
                    background: '#FFFFFF',
                    border: '1px solid #D5D7DA',
                    padding: '8px 16px',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="mr-3">
                    <path
                      d="M21 21l-6-6"
                      stroke="#535862"
                      strokeWidth="1.25"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="11" cy="11" r="6" stroke="#535862" strokeWidth="1.25" />
                  </svg>
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search book"
                    className="font-['Quicksand'] text-[14px] font-medium text-[#535862] outline-none"
                    style={{ height: 28, border: 'none', background: 'transparent', width: '100%' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 w-full max-w-[361px] mx-auto md:flex md:items-center md:gap-3 md:flex-nowrap md:justify-start md:max-w-none md:mx-0">
                <button
                  type="button"
                  onClick={() => setBookFilter('all')}
                  className={`inline-flex h-10 min-w-0 px-2 items-center justify-center text-[12px] font-semibold rounded-full transition-all duration-300 ${
                    bookFilter === 'all'
                      ? 'bg-[#F6F9FE] border border-[#1C65DA] text-[#1C65DA]'
                      : 'border border-[#D5D7DA] text-[#0A0D12] hover:bg-white'
                  } md:h-[48px] md:w-[95px] md:px-0 md:text-[16px] md:rounded-[100px]`}
                >
                  All
                </button>

                <button
                  type="button"
                  onClick={() => setBookFilter('available')}
                  className={`inline-flex h-10 min-w-0 px-2 items-center justify-center text-[12px] font-semibold rounded-full transition-all duration-300 ${
                    bookFilter === 'available'
                      ? 'bg-[#F6F9FE] border border-[#1C65DA] text-[#1C65DA]'
                      : 'border border-[#D5D7DA] text-[#0A0D12] hover:bg-white'
                  } md:h-[48px] md:w-[95px] md:px-0 md:text-[16px] md:rounded-[100px]`}
                >
                  Available
                </button>

                <button
                  type="button"
                  onClick={() => setBookFilter('borrowed')}
                  className={`inline-flex h-10 min-w-0 px-2 items-center justify-center text-[12px] font-semibold rounded-full transition-all duration-300 ${
                    bookFilter === 'borrowed'
                      ? 'bg-[#F6F9FE] border border-[#1C65DA] text-[#1C65DA]'
                      : 'border border-[#D5D7DA] text-[#0A0D12] hover:bg-white'
                  } md:h-[48px] md:w-[95px] md:px-0 md:text-[16px] md:rounded-[100px]`}
                >
                  Borrowed
                </button>

                <button
                  type="button"
                  onClick={() => setBookFilter('returned')}
                  className={`inline-flex h-10 min-w-0 px-2 items-center justify-center text-[12px] font-semibold rounded-full transition-all duration-300 ${
                    bookFilter === 'returned'
                      ? 'bg-[#F6F9FE] border border-[#1C65DA] text-[#1C65DA]'
                      : 'border border-[#D5D7DA] text-[#0A0D12] hover:bg-white'
                  } md:h-[48px] md:w-[95px] md:px-0 md:text-[16px] md:rounded-[100px]`}
                >
                  Returned
                </button>
              </div>
              {/* space between filter controls and list */}
              <div style={{ height: 24 }} />

              {/* Book list items */}
              <BooksList
                search={searchQuery}
                filter={bookFilter}
                onPreview={(book) => navigate(`/admin/books/preview/${book.id}`)}
                onEdit={(book) => navigate(`/admin/books/edit/${book.id}`)}
                onDelete={(book) => setDeleteBook(book)}
              />
            </div>
          ) : (
            <>
              <div
                className="flex items-center w-full max-w-[361px] mx-auto md:mx-0 mx-auto md:mx-0 md:max-w-[600px]"
                style={{
                  height: 48,
                  borderRadius: 9999,
                  background: '#FFFFFF',
                  border: '1px solid #D5D7DA',
                  padding: '8px 16px',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="mr-3">
                  <path
                    d="M21 21l-6-6"
                    stroke="#535862"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="11" cy="11" r="6" stroke="#535862" strokeWidth="1.25" />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder={isUserPage ? 'Search user' : 'Search book'}
                  className="font-['Quicksand'] text-[14px] font-medium text-[#535862] outline-none"
                  style={{ height: 28, border: 'none', background: 'transparent', width: '100%' }}
                />
              </div>

              {!isUserPage && (
                <div className="mt-6 flex flex-wrap justify-center md:justify-start gap-3">
                  {statusFilters.map((filter) => {
                    const isSelected = status === filter.value;
                    return (
                      <button
                        key={filter.value}
                        type="button"
                        onClick={() => setStatus(filter.value)}
                        className={`inline-flex h-10 items-center rounded-full px-4 text-sm transition duration-200 ${
                          isSelected
                            ? 'border border-[#1C65DA] bg-[#F6F9FE] font-semibold text-[#1C65DA]'
                            : 'border border-[#D5D7DA] bg-white font-medium text-[#0A0D12] hover:bg-white/90'
                        }`}
                      >
                        {filter.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {!isBookPage &&
          (isUserPage ? (
            usersContent
          ) : loansLoading ? (
            <div className="rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)]">
              <Loading text="Loading borrowed list..." />
            </div>
          ) : loansError ? (
            <div className="rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)]">
              <p className="text-[#EE1D52]">
                Unable to load borrowed data. Please try again later.
              </p>
            </div>
          ) : filteredLoans.length === 0 ? (
            <div className="rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)] text-center text-[#535862]">
              <p className="text-lg font-semibold">No borrowed records available.</p>
              <p className="mt-2 text-sm">
                If you expect loan data, make sure the admin has access to the backend loans
                endpoint.
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                className="flex flex-col gap-4"
                initial="hidden"
                animate="visible"
                variants={{
                  hidden: { opacity: 0 },
                  visible: {
                    opacity: 1,
                    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
                  },
                }}
              >
                {filteredLoans.map((loan) => {
                  const isOverdue =
                    new Date(loan.dueDate) < new Date() && loan.status === 'BORROWED';
                  const statusLabel = isOverdue ? 'Overdue' : 'Active';
                  const statusColor = isOverdue
                    ? { bg: 'rgba(238, 29, 82, 0.05)', text: '#EE1D52' }
                    : { bg: 'rgba(36, 165, 0, 0.05)', text: '#24A500' };
                  const durationDays = Math.max(
                    1,
                    Math.ceil(
                      (new Date(loan.dueDate).getTime() - new Date(loan.borrowDate).getTime()) /
                        (1000 * 60 * 60 * 24)
                    )
                  );

                  return (
                    <motion.div
                      key={loan.id}
                      variants={{
                        hidden: { opacity: 0, y: 20 },
                        visible: {
                          opacity: 1,
                          y: 0,
                          transition: { duration: 0.4, ease: 'easeOut' },
                        },
                      }}
                      className="flex flex-col gap-5 w-full rounded-[16px] bg-white p-5 shadow-[0px_0px_20px_rgba(203,202,202,0.25)]"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex items-center gap-3">
                          <span className="text-base font-bold text-[#0A0D12]">Status</span>
                          <span
                            className="px-2 py-1 rounded text-sm font-bold"
                            style={{ backgroundColor: statusColor.bg, color: statusColor.text }}
                          >
                            {statusLabel}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-base font-bold text-[#0A0D12]">Due Date</span>
                          <span
                            className="rounded px-2 py-1 text-sm font-bold text-[#EE1D52]"
                            style={{ backgroundColor: 'rgba(238, 29, 82, 0.1)' }}
                          >
                            {new Date(loan.dueDate).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="border-t border-[#D5D7DA]" />

                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex gap-4 items-start">
                          <img
                            src={loan.book.cover || ''}
                            alt={loan.book.title}
                            className="h-[138px] w-[92px] rounded object-cover"
                          />
                          <div className="flex flex-col gap-1">
                            <div className="inline-flex h-8 w-[96px] items-center justify-center overflow-hidden rounded border border-[#D5D7DA] px-2 text-sm font-bold text-[#0A0D12] truncate">
                              {loan.book.category}
                            </div>
                            <h3 className="text-[24px] font-bold text-[#0A0D12]">
                              {loan.book.title}
                            </h3>
                            <p className="text-base font-medium text-[#414651]">
                              {loan.book.author}
                            </p>
                            <div className="mt-1 flex items-center gap-2 text-base font-bold text-[#0A0D12]">
                              <span>
                                {new Date(loan.borrowDate).toLocaleDateString('en-GB', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </span>
                              <span className="h-1 w-1 rounded-full bg-[#0A0D12]" />
                              <span>Duration {durationDays} Days</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          ))}
      </div>
      {deleteBook && (
        <DeleteModal
          book={deleteBook}
          onClose={() => setDeleteBook(null)}
          onConfirm={() => {
            deleteBookMutation.mutate(deleteBook.id, {
              onSuccess: () => {
                setDeleteBook(null);
              },
            });
          }}
          isDeleting={deleteBookMutation.status === 'pending'}
        />
      )}
    </div>
  );
}

function DeleteModal({
  book,
  onClose,
  onConfirm,
  isDeleting,
}: {
  book: Book;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}) {
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 px-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="flex flex-col rounded-[16px] bg-white p-5 shadow-[0_0_24px_rgba(0,0,0,0.12)]"
          style={{ width: 452, height: 190, gap: 32 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <div className="flex flex-col gap-3" style={{ width: 412, height: 74 }}>
            <h2 className="font-['Quicksand'] text-[18px] font-bold leading-[32px] text-[#0A0D12]">
              Delete Data
            </h2>
            <p className="font-['Quicksand'] text-[16px] font-semibold leading-[30px] text-[#0A0D12]">
              Are you sure you want to delete "{book.title}"? Once deleted, you won’t be able to
              recover this data.
            </p>
          </div>

          <div className="flex items-center gap-4" style={{ width: 412, height: 44 }}>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-[44px] w-[198px] items-center justify-center rounded-full border border-[#D5D7DA] bg-white text-[16px] font-bold text-[#0A0D12]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="inline-flex h-[44px] w-[198px] items-center justify-center rounded-full bg-[#D9206E] text-[16px] font-bold text-white disabled:opacity-60"
            >
              {isDeleting ? 'Deleting...' : 'Confirm'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function BooksList({
  search,
  filter,
  onPreview,
  onEdit,
  onDelete,
}: {
  search: string;
  filter: string;
  onPreview: (book: Book) => void;
  onEdit: (book: Book) => void;
  onDelete: (book: Book) => void;
}) {
  const [openMenuBookId, setOpenMenuBookId] = useState<string | null>(null);
  const { data: booksData, isLoading, isError } = useBooks({ limit: 50, search });
  const books = Array.isArray(booksData) ? booksData : [];

  const filtered = books.filter((b) => {
    if (filter === 'all') return true;
    if (filter === 'available') return (b.stock ?? 0) > 0;
    if (filter === 'borrowed') return (b.stock ?? 0) === 0;
    if (filter === 'returned') return true;
    return true;
  });

  if (isLoading) return <Loading text="Loading books..." />;
  if (isError) return <div className="rounded-[16px] bg-white p-6">Unable to load books.</div>;

  return (
    <AnimatePresence mode="wait">
      <div className="flex flex-col gap-6">
        {filtered.map((book) => (
          <motion.div
            key={book.id}
            className="relative flex flex-col rounded-[16px] bg-white p-4 shadow-[0_0_20px_rgba(203,202,202,0.25)] md:flex-row md:items-center md:justify-between md:p-5"
            style={{ width: '100%' }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <div className="flex items-start gap-4 md:items-center">
              <img
                src={book.cover || ''}
                alt={book.title}
                className="h-[138px] w-[92px] rounded object-cover"
              />

              <div className="flex w-full flex-col justify-between gap-2 md:w-[741px] md:flex-1">
                <div
                  className="inline-flex h-[28px] min-w-[158px] items-center justify-center rounded-[6px] border border-[#D5D7DA] px-2 text-[14px] font-bold text-[#0A0D12]"
                  style={{ width: 158 }}
                >
                  {book.category || 'Uncategorized'}
                </div>

                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[14px] font-bold leading-[28px] text-[#0A0D12] md:text-[18px] md:leading-[32px]">
                    {book.title}
                  </h3>
                  <button
                    type="button"
                    className="md:hidden p-0"
                    onClick={() => setOpenMenuBookId(openMenuBookId === book.id ? null : book.id)}
                  >
                    <img src={MoreIcon} alt="More" className="h-6 w-6" />
                  </button>
                </div>
                {openMenuBookId === book.id ? (
                  <AnimatePresence>
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="absolute right-4 top-20 z-10 flex min-w-[154px] flex-col gap-4 rounded-[16px] bg-white p-4 shadow-[0_0_20px_rgba(203,202,202,0.25)] md:hidden"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuBookId(null);
                          onPreview(book);
                        }}
                        className="text-left text-[14px] font-semibold text-[#0A0D12]"
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuBookId(null);
                          onEdit(book);
                        }}
                        className="text-left text-[14px] font-semibold text-[#0A0D12]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuBookId(null);
                          onDelete(book);
                        }}
                        className="text-left text-[14px] font-semibold text-[#EE1D52]"
                      >
                        Delete
                      </button>
                    </motion.div>
                  </AnimatePresence>
                ) : null}

                <p className="text-[14px] font-medium leading-[28px] text-[#414651] md:text-[16px] md:leading-[30px]">
                  {book.author}
                </p>

                <div className="flex items-center gap-2">
                  <img src={StarIcon} alt="Star" className="h-6 w-6" />
                  <span className="text-[14px] font-bold leading-[28px] text-[#181D27] md:text-[16px] md:leading-[30px]">
                    {typeof book.rating === 'number' ? book.rating.toFixed(1) : '-'}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between md:mt-0 md:justify-end">
              <div className="hidden md:flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onPreview(book)}
                  className="h-[48px] w-[95px] rounded-full border border-[#D5D7DA] font-semibold"
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(book)}
                  className="h-[48px] w-[95px] rounded-full border border-[#D5D7DA] font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(book)}
                  className="h-[48px] w-[95px] rounded-full border border-[#D5D7DA] font-semibold text-[#EE1D52]"
                >
                  Delete
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </AnimatePresence>
  );
}

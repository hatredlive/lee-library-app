import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { useAppSelector, useAppDispatch } from '../hooks/useRedux';
import {
  useProfile,
  useLoans,
  useUpdateProfile,
  useCreateReview,
  useMyReviews,
} from '../hooks/useAPI';
import { Book, Review } from '../types';
import { setUser } from '../store/slices/authSlice';
import { Loading, Button, Modal, useModal } from '../components/ui';
import { ReviewCard } from '../components/book';
import BookyLogo from '../assets/Design System/Components/Booky.png';
import JohnDoeImage from '../assets/Design System/Components/John Doe.png';
import FacebookIcon from '../assets/Design System/Components/Icon Social Media/Facebook.png';
import InstagramIcon from '../assets/Design System/Components/Icon Social Media/Instagram.png';
import LinkedinIcon from '../assets/Design System/Components/Icon Social Media/Linkedin.png';
import TikTokIcon from '../assets/Design System/Components/Icon Social Media/Tiktok.png';
import StarReviewFillIcon from '../assets/Design System/Components/Iconify/StarReview-fill.png';
import StarReviewEmptyIcon from '../assets/Design System/Components/Iconify/StarReview-empty.png';
import CloseIcon from '../assets/Design System/Components/Iconify/x-close.png';

const tabs = ['Profile', 'Borrowed List', 'Reviews'] as const;

type TabName = (typeof tabs)[number];

export default function ProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const user = useAppSelector((state) => state.auth.user);
  const { data: profile, isLoading } = useProfile();
  const { data: loansData, isLoading: loansLoading } = useLoans();

  // Ensure loans is always an array
  const loans = Array.isArray(loansData) ? loansData : [];

  const updateProfileMutation = useUpdateProfile();
  const reviewMutation = useCreateReview();
  const { data: myReviewsData, isLoading: myReviewsLoading } = useMyReviews();
  const modal = useModal(false);
  const reviewModal = useModal(false);
  const [activeTab, setActiveTab] = useState<TabName>('Profile');
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [borrowFilter, setBorrowFilter] = useState<'All' | 'Active' | 'Returned' | 'Overdue'>(
    'All'
  );
  const [reviewBookId, setReviewBookId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [starBursts, setStarBursts] = useState<
    {
      id: string;
      side: 'left' | 'right';
      leftOffset: number;
      topOffset: number;
    }[]
  >([]);
  const starButtonsRef = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tab = searchParams.get('activeTab') as TabName | null;
    if (tab && tabs.includes(tab)) {
      setActiveTab(tab);
      return;
    }

    const path = location.pathname;
    if (path.includes('/borrowed-list')) {
      setActiveTab('Borrowed List');
      return;
    }

    const state = location.state as { activeTab?: TabName } | null;
    if (state?.activeTab) {
      setActiveTab(state.activeTab);
    }
  }, [location.pathname, location.search, location.state]);

  useEffect(() => {
    if (profile) {
      const profileUser = profile?.user ?? profile ?? {};
      setForm({
        name: profileUser?.name ?? user?.name ?? '',
        email: profileUser?.email ?? user?.email ?? '',
        phone: profileUser?.phone ?? profile?.phone ?? user?.phone ?? '',
      });
    }
  }, [profile, user]);

  if (isLoading) {
    return <Loading fullPage text="Loading profile..." />;
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  }

  async function handleSubmit() {
    try {
      await updateProfileMutation.mutateAsync({
        name: form.name,
        phone: form.phone,
      });

      // Update Redux state with new user info
      if (user) {
        dispatch(setUser({ ...user, name: form.name, phone: form.phone }));
      }

      // Invalidate profile query to refetch updated data
      queryClient.invalidateQueries({ queryKey: ['profile'] });

      modal.close();
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile. Please try again.');
    }
  }

  function handleStarRatingSelect(index: number) {
    setReviewRating(index + 1);

    const button = starButtonsRef.current[index];
    const rect = button?.getBoundingClientRect();
    const modalRect = button?.closest('[role="dialog"]')?.getBoundingClientRect();
    const leftOffset =
      rect && modalRect ? rect.left - modalRect.left + rect.width / 2 - 20 : (index - 2) * 53.08;
    const topOffset = rect && modalRect ? rect.top - modalRect.top + rect.height / 2 - 10 : 0;

    const newBursts = [
      {
        id: `${Date.now()}-left-${index}`,
        side: 'left' as const,
        leftOffset,
        topOffset,
      },
      {
        id: `${Date.now()}-right-${index}`,
        side: 'right' as const,
        leftOffset,
        topOffset,
      },
    ];

    setStarBursts((current) => [...current, ...newBursts]);

    window.setTimeout(() => {
      setStarBursts((current) =>
        current.filter((burst) => !newBursts.some((b) => b.id === burst.id))
      );
    }, 500);
  }

  async function handleReviewSubmit() {
    if (!reviewBookId) {
      return;
    }

    const payload = {
      bookId: reviewBookId,
      rating: reviewRating,
      comment: reviewComment.trim(),
    };

    try {
      await reviewMutation.mutateAsync(payload);

      queryClient.invalidateQueries({ queryKey: ['myReviews'] });
      reviewModal.close();
      setReviewBookId(null);
      setActiveTab('Reviews');
      setReviewRating(5);
      setReviewComment('');
    } catch (error) {
      console.error('Failed to submit review:', error);
      alert('Failed to submit review. Please try again.');
    }
  }

  function renderTabContent() {
    switch (activeTab) {
      case 'Borrowed List':
        const filteredLoans = loans.filter((loan) => {
          const matchesSearch =
            loan.book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            loan.book.author.toLowerCase().includes(searchQuery.toLowerCase());

          if (borrowFilter === 'All') return matchesSearch;

          const isOverdue = new Date(loan.dueDate) < new Date() && loan.status === 'BORROWED';
          if (borrowFilter === 'Overdue') return matchesSearch && isOverdue;
          if (borrowFilter === 'Active')
            return matchesSearch && !isOverdue && loan.status === 'BORROWED';
          if (borrowFilter === 'Returned') return matchesSearch && loan.status === 'RETURNED';

          return matchesSearch;
        });

        return (
          <div className="flex flex-col gap-6 w-full">
            {/* Search Bar */}
            <div className="flex items-center gap-2 w-full max-w-[544px] h-11 bg-white border border-[#D5D7DA] rounded-full px-4">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search book"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 outline-none bg-transparent text-sm text-[#535862] placeholder-[#535862]"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-3 items-center">
              {(['All', 'Active', 'Returned', 'Overdue'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setBorrowFilter(filter)}
                  className={`px-4 py-2 h-10 rounded-full font-semibold text-base transition-all ${
                    borrowFilter === filter
                      ? 'bg-[#F6F9FE] border border-[#1C65DA] text-[#1C65DA]'
                      : 'border border-[#D5D7DA] text-[#0A0D12] hover:bg-white'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* Borrowed List Items */}
            {loansLoading ? (
              <p className="text-[#535862]">Loading borrowed books...</p>
            ) : filteredLoans.length === 0 ? (
              <div className="rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)] flex items-center justify-center min-h-[300px]">
                <p className="text-[20px] font-semibold leading-[32px] text-[#535862] text-center">
                  {loans.length === 0 ? 'No books borrowed yet' : 'No results found'}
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
                      transition: {
                        staggerChildren: 0.1,
                        delayChildren: 0.05,
                      },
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

                    return (
                      <motion.div
                        key={loan.id}
                        variants={{
                          hidden: { opacity: 0, y: 20 },
                          visible: {
                            opacity: 1,
                            y: 0,
                            transition: {
                              duration: 0.4,
                              ease: 'easeOut',
                            },
                          },
                        }}
                        className="flex flex-col gap-5 w-full bg-white p-5 rounded-[16px] shadow-[0px_0px_20px_rgba(203,202,202,0.25)] borrowed-card"
                      >
                        {/* Header: Status and Due Date */}
                        <div className="flex justify-between items-start">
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
                              className="px-2 py-1 rounded text-sm font-bold text-[#EE1D52]"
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

                        {/* Divider */}
                        <div className="border-t border-[#D5D7DA]" />

                        {/* Body: Book Info and Button */}
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                          <div className="flex gap-4 items-start w-full md:w-auto">
                            {/* Book Image */}
                            <img
                              src={loan.book.cover}
                              alt={loan.book.title}
                              className="w-[92px] h-[138px] object-cover rounded"
                            />

                            {/* Book Info */}
                            <div className="flex flex-col gap-1">
                              <div className="inline-flex h-8 w-[96px] items-center justify-center overflow-hidden rounded border border-[#D5D7DA] px-2 text-sm font-bold text-[#0A0D12] truncate">
                                {loan.book.category}
                              </div>
                              <h3 className="text-xl font-bold text-[#0A0D12]">
                                {loan.book.title}
                              </h3>
                              <p className="text-base font-medium text-[#414651]">
                                {loan.book.author}
                              </p>
                              <div className="flex items-center gap-2 text-base font-bold text-[#0A0D12] mt-1">
                                <span>
                                  {new Date(loan.borrowDate).toLocaleDateString('en-GB', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  })}
                                </span>
                                <span className="w-1 h-1 bg-[#0A0D12] rounded-full" />
                                <span className="text-[#0A0D12]">
                                  Duration{' '}
                                  {Math.ceil(
                                    (new Date(loan.dueDate).getTime() -
                                      new Date(loan.borrowDate).getTime()) /
                                      (1000 * 60 * 60 * 24)
                                  )}{' '}
                                  Days
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Button */}
                          <Button
                            className="w-full md:w-auto px-6 rounded-full h-10"
                            variant="primary"
                            onClick={() => {
                              setReviewBookId(loan.book.id);
                              setReviewRating(5);
                              setReviewComment('');
                              reviewModal.open();
                            }}
                          >
                            Give Review
                          </Button>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        );
      case 'Reviews': {
        const loanBookMap = new Map(loans.map((loan) => [loan.book.id, loan.book]));
        const reviews = Array.isArray(myReviewsData)
          ? myReviewsData.map((review) => {
              const reviewWithBook = review as Review & { book?: Book };
              const resolvedBook =
                reviewWithBook.book ?? loanBookMap.get(reviewWithBook.bookId?.toString() ?? '');

              return {
                ...reviewWithBook,
                book: resolvedBook,
              };
            })
          : [];

        return (
          <div className="flex flex-col gap-6 w-full">
            <div className="flex items-center gap-2 w-full max-w-[544px] h-11 bg-white border border-[#D5D7DA] rounded-full px-4">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search Reviews"
                className="flex-1 outline-none bg-transparent text-sm text-[#535862] placeholder-[#535862]"
              />
            </div>

            <div className="rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)] reviews-card">
              <div className="grid gap-5">
                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <ReviewCard key={review.id} review={review} variant="profile" />
                  ))
                ) : myReviewsLoading ? (
                  <p className="text-[#535862]">Loading reviews...</p>
                ) : (
                  <p className="text-[20px] font-semibold leading-[32px] text-[#535862] text-center">
                    No reviews yet
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      }
      default:
        return (
          <div className="flex flex-col items-start p-5 gap-6 w-[557px] h-[298px] bg-white shadow-[0px_0px_20px_rgba(203,202,202,0.25)] rounded-[16px] profile-card">
            <div className="flex flex-col gap-3 w-full">
              <div className="h-16 w-16 rounded-full overflow-hidden bg-gray-200 profile-avatar">
                <img
                  src={profile?.avatar ?? JohnDoeImage}
                  alt={user?.name ?? 'John Doe'}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-row justify-between w-full profile-row">
                <div className="text-base font-medium text-[#0A0D12]">Name</div>
                <div className="text-base font-bold text-[#0A0D12]">{form.name}</div>
              </div>

              <div className="flex flex-row justify-between w-full profile-row">
                <div className="text-base font-medium text-[#0A0D12]">Email</div>
                <div className="text-base font-bold text-[#0A0D12]">{form.email}</div>
              </div>

              <div className="flex flex-row justify-between w-full profile-row">
                <div className="text-base font-medium text-[#0A0D12]">Nomor Handphone</div>
                <div className="text-base font-bold text-[#0A0D12]">{form.phone || '—'}</div>
              </div>
            </div>

            <Button
              onClick={modal.open}
              className="w-full rounded-full h-11 profile-button"
              variant="primary"
            >
              Update Profile
            </Button>
          </div>
        );
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFF] profile-page">
      <style>{`
        @media (max-width: 768px) {
          .profile-page {
            width: 393px !important;
            max-width: 393px !important;
            min-height: 100vh !important;
            margin: 0 auto !important;
            background: #FFFFFF !important;
            position: relative !important;
            overflow-x: hidden !important;
            overflow-y: visible !important;
          }

          .profile-page > div {
            width: 393px !important;
            max-width: 393px !important;
            margin: 0 auto !important;
            padding: 0 !important;
          }

          .profile-page .content-wrapper {
            padding: 80px 16px 0 !important;
            min-height: auto !important;
            overflow: visible !important;
          }

          .profile-page .profile-header {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 393px !important;
            height: 64px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            padding: 0 16px !important;
            gap: 215px !important;
            background: #FFFFFF !important;
            box-shadow: 0px 0px 20px rgba(203,202,202,0.25) !important;
            z-index: 10 !important;
          }

          .profile-page .profile-logo-mobile {
            display: block !important;
            width: 40px !important;
            height: 40px !important;
            margin: 0 auto !important;
          }

          .profile-page .profile-frame {
            position: static !important;
            top: auto !important;
            left: auto !important;
            width: 361px !important;
            max-width: 361px !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: flex-start !important;
            padding: 0 !important;
            gap: 15px !important;
            margin: 0 auto !important;
            overflow: visible !important;
          }

          .profile-page .tabs-container {
            width: 361px !important;
            max-width: 361px !important;
            background: #F5F5F5 !important;
            border-radius: 16px !important;
            padding: 8px !important;
            gap: 8px !important;
          }

          .profile-page .tab-button {
            width: 109.67px !important;
            height: 40px !important;
            border-radius: 12px !important;
          }

          .profile-page .profile-page-title {
            margin-bottom: 24px !important;
            font-size: 24px !important;
            line-height: 36px !important;
          }

          .profile-page .profile-card,
          .profile-page .profile-footer-card,
          .profile-page .borrowed-card,
          .profile-page .reviews-card {
            width: 361px !important;
            max-width: 361px !important;
            background: #FFFFFF !important;
            box-shadow: 0px 0px 20px rgba(203,202,202,0.25) !important;
            border-radius: 16px !important;
          }

          .profile-page .borrowed-card {
            width: 361px !important;
            max-width: 361px !important;
            padding: 20px !important;
          }

          .profile-page .profile-card {
            width: 361px !important;
            max-width: 361px !important;
            padding: 16px !important;
            gap: 16px !important;
          }

          .profile-page .profile-row {
            display: flex !important;
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: center !important;
            width: 100% !important;
            gap: 8px !important;
          }

          .profile-page .profile-avatar {
            width: 64px !important;
            height: 64px !important;
          }

          .profile-page .profile-button {
            width: 329px !important;
            height: 44px !important;
            border-radius: 100px !important;
          }

          .profile-page .profile-card .profile-avatar {
            width: 64px !important;
            height: 64px !important;
          }

          .profile-page .profile-card .profile-row,
          .profile-page .profile-card .profile-row span {
            font-size: 14px !important;
            line-height: 28px !important;
          }

          .profile-page .profile-card .profile-button {
            width: 329px !important;
            height: 44px !important;
            border-radius: 100px !important;
          }

          .profile-page .profile-footer {
            position: static !important;
            width: 393px !important;
            max-width: 393px !important;
            margin: 0 auto !important;
            padding: 40px 16px 80px !important;
            border-top: 1px solid #D5D7DA !important;
            background: #FFFFFF !important;
          }

          .profile-page .footer-container {
            width: 361px !important;
            max-width: 361px !important;
            margin: 0 auto !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            padding: 0 !important;
            gap: 24px !important;
          }

          .profile-page .footer-content {
            gap: 24px !important;
            width: 361px !important;
            max-width: 361px !important;
          }

          .profile-page .footer-logo {
            width: 141.4px !important;
            height: 42px !important;
          }

          .profile-page .footer-logo img {
            width: 141.4px !important;
            height: 42px !important;
            object-fit: contain !important;
          }

          .profile-page .footer-description {
            font-size: 14px !important;
            line-height: 28px !important;
          }
        }
      `}</style>
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-[48px] pb-[80px] xl:px-[120px] content-wrapper">
        <div className="w-full profile-frame">
          <div
            className="mb-[32px] rounded-[16px] bg-[#F5F5F5] inline-flex tabs-container"
            style={{
              height: 56,
              alignItems: 'center',
              gap: 8,
              padding: 8,
            }}
          >
            {tabs.map((tab) => {
              const isActive = tab === activeTab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`tab-button flex h-10 px-4 items-center justify-center rounded-[12px] transition-all duration-300 whitespace-nowrap ${
                    isActive
                      ? 'bg-white shadow-[0_0_20px_rgba(203,202,202,0.25)] font-semibold text-[#0A0D12]'
                      : 'bg-transparent text-[#535862] font-medium hover:bg-white/80 hover:text-[#0A0D12]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="mb-[110px]">
            <h1 className="mb-[24px] text-[28px] font-bold leading-[38px] text-[#0A0D12] profile-page-title">
              {activeTab}
            </h1>

            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              {renderTabContent()}
            </motion.div>
          </div>
        </div>

        <Modal
          isOpen={modal.isOpen}
          onClose={modal.close}
          title="Edit Profile"
          onConfirm={handleSubmit}
          confirmText={updateProfileMutation.isPending ? 'Submitting...' : 'Submit'}
          confirmDisabled={updateProfileMutation.isPending}
          hideCancel
          hideHeaderBorder
          hideFooterBorder
        >
          <div className="flex flex-col gap-4" style={{ width: 400 }}>
            <div>
              <p className="mb-2 text-base font-semibold text-[#0A0D12]">Update your profile</p>
              <p className="text-sm text-[#535862]">Perbarui nama dan nomor handphone Anda.</p>
            </div>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-[#0A0D12]">Name</span>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-[16px] border border-[#D5D7DA] bg-[#F9FAFB] px-4 py-3 text-sm text-[#0A0D12] outline-none focus:border-blue-500"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-[#0A0D12]">
                Email <span className="text-xs text-[#535862]">(Read-only)</span>
              </span>
              <input
                name="email"
                value={form.email}
                disabled
                className="w-full rounded-[16px] border border-[#D5D7DA] bg-[#F5F5F5] px-4 py-3 text-sm text-[#535862] outline-none cursor-not-allowed"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-[#0A0D12]">Nomor Handphone</span>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="w-full rounded-[16px] border border-[#D5D7DA] bg-[#F9FAFB] px-4 py-3 text-sm text-[#0A0D12] outline-none focus:border-blue-500"
              />
            </label>
          </div>
        </Modal>
      </div>

      <footer className="mt-[116px] border-t border-[#D5D7DA] bg-white profile-footer">
        <div className="footer-container mx-auto flex max-w-[1140px] flex-col items-center justify-center gap-[40px] px-4 py-[80px] xl:px-0">
          <div className="footer-content flex flex-col items-center gap-[22px] text-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="footer-logo flex items-center gap-[15px] cursor-pointer hover:opacity-80 transition"
            >
              <img src={BookyLogo} alt="Booky logo" className="h-[42px] w-[155px] object-contain" />
            </button>
            <p className="footer-description max-w-[1140px] text-center text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]">
              Discover inspiring stories & timeless knowledge, ready to borrow anytime. Explore
              online or visit our nearest library branch.
            </p>
          </div>

          <div className="flex w-full flex-col items-center justify-center gap-5">
            <div className="text-[16px] font-bold leading-[30px] text-[#0A0D12] footer-title">
              Follow on Social Media
            </div>
            <div className="flex items-center justify-center gap-3 social-icons">
              <a
                href="#"
                className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#D5D7DA] bg-white social-icon"
              >
                <img
                  src={FacebookIcon}
                  alt="Facebook"
                  className="h-[20px] w-[20px] object-contain"
                />
              </a>
              <a
                href="#"
                className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#D5D7DA] bg-white social-icon"
              >
                <img
                  src={InstagramIcon}
                  alt="Instagram"
                  className="h-[20px] w-[20px] object-contain"
                />
              </a>
              <a
                href="#"
                className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#D5D7DA] bg-white social-icon"
              >
                <img
                  src={LinkedinIcon}
                  alt="LinkedIn"
                  className="h-[20px] w-[20px] object-contain"
                />
              </a>
              <a
                href="#"
                className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#D5D7DA] bg-white social-icon"
              >
                <img src={TikTokIcon} alt="TikTok" className="h-[20px] w-[20px] object-contain" />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <Modal
        isOpen={reviewModal.isOpen}
        onClose={reviewModal.close}
        title=""
        hideHeader
        hideHeaderBorder
        hideFooterBorder
        hideCancel
        className="w-[439px] h-[518px] rounded-[16px] overflow-hidden"
      >
        <div className="flex flex-col items-center gap-3 p-6 h-full">
          <div className="flex w-full items-center justify-between">
            <h2 className="text-[24px] font-extrabold leading-[36px] text-[#0A0D12]">
              Give Review
            </h2>
            <button
              type="button"
              onClick={reviewModal.close}
              className="flex h-6 w-6 items-center justify-center"
            >
              <img src={CloseIcon} alt="Close review modal" className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col items-center justify-center gap-2 w-full">
            <p className="text-[16px] font-extrabold leading-[30px] text-center text-[#0A0D12]">
              Give Rating
            </p>
            <div className="relative flex items-center justify-center gap-[4.08px] w-full">
              {Array.from({ length: 5 }).map((_, index) => (
                <button
                  key={index}
                  ref={(element) => {
                    starButtonsRef.current[index] = element;
                  }}
                  type="button"
                  onClick={() => handleStarRatingSelect(index)}
                  className="relative h-[49px] w-[49px]"
                >
                  <img
                    src={index < reviewRating ? StarReviewFillIcon : StarReviewEmptyIcon}
                    alt={index < reviewRating ? 'Filled star' : 'Empty star'}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}

              <AnimatePresence>
                {starBursts.map((burst) => (
                  <motion.img
                    key={burst.id}
                    src={StarReviewFillIcon}
                    alt="Falling star"
                    className="absolute h-6 w-6 opacity-90"
                    initial={{
                      opacity: 0,
                      y: burst.topOffset,
                      x: burst.leftOffset,
                      rotate: burst.side === 'left' ? -15 : 15,
                    }}
                    animate={{
                      opacity: [0, 1, 0],
                      y: burst.topOffset + 80,
                      x: burst.side === 'left' ? burst.leftOffset - 35 : burst.leftOffset + 35,
                      rotate: burst.side === 'left' ? -45 : 45,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    style={{ left: '0', top: 0 }}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>

          <textarea
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder="Please share your thoughts about this book"
            className="w-full h-[190px] rounded-[12px] border border-[#D5D7DA] bg-white px-3 py-3 text-[16px] font-medium leading-[30px] text-[#0A0D12] outline-none resize-none"
          />

          <Button
            className="w-full h-[48px] rounded-[200px]"
            variant="primary"
            onClick={handleReviewSubmit}
            disabled={reviewMutation.isPending}
          >
            Send
          </Button>
        </div>
      </Modal>
    </div>
  );
}

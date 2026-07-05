import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { clearCart } from '../store/slices/cartSlice';
import { useProfile, useBorrowCart, useBorrowBook } from '../hooks/useAPI';
import BookyLogo from '../assets/Design System/Components/Booky.png';
import FacebookIcon from '../assets/Design System/Components/Icon Social Media/Facebook.png';
import InstagramIcon from '../assets/Design System/Components/Icon Social Media/Instagram.png';
import LinkedinIcon from '../assets/Design System/Components/Icon Social Media/Linkedin.png';
import TikTokIcon from '../assets/Design System/Components/Icon Social Media/Tiktok.png';
import CheckboxIcon from '../assets/Design System/Components/Iconify/Checkbox.png';
import CheckboxFillIcon from '../assets/Design System/Components/Iconify/Checkbox-fill.png';
import CheckcircleIcon from '../assets/Design System/Components/Iconify/Checkcircle.png';
import CheckcircleFillIcon from '../assets/Design System/Components/Iconify/Checkcircle-fill.png';
import CalendarIcon from '../assets/Design System/Components/Iconify/calendar.png';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  const user = useAppSelector((state) => state.auth.user);
  const { data: profile } = useProfile();
  const queryClient = useQueryClient();
  const borrowCartMutation = useBorrowCart();
  const borrowBookMutation = useBorrowBook();
  const [selectedDuration, setSelectedDuration] = useState(3);
  const [agreeReturn, setAgreeReturn] = useState(false);
  const [agreePolicy, setAgreePolicy] = useState(false);

  const state = location.state as {
    selectedItemIds?: string[];
    selectedBooks?: Array<{
      id: string;
      title: string;
      author: string;
      category: string;
      cover: string;
    }>;
  } | null;

  const selectedBooks = useMemo(() => {
    if (state?.selectedBooks && state.selectedBooks.length > 0) {
      return state.selectedBooks;
    }

    const selectedItemIds = state?.selectedItemIds;
    if (selectedItemIds && selectedItemIds.length > 0) {
      return cartItems.filter((item) => selectedItemIds.includes(item.id));
    }

    return cartItems;
  }, [state, cartItems]);

  const currentDate = new Date();
  const borrowDate = useMemo(() => currentDate.toISOString().split('T')[0], [currentDate]);

  const returnDate = useMemo(() => {
    const date = new Date(currentDate);
    date.setDate(date.getDate() + selectedDuration);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }, [currentDate, selectedDuration]);

  const profileUser = profile?.user ?? profile ?? {};
  const userName = profileUser?.name ?? user?.name ?? '';
  const userEmail = profileUser?.email ?? user?.email ?? '';
  const userPhone = profileUser?.phone ?? profile?.phone ?? user?.phone ?? '';

  const canSubmit = selectedBooks.length > 0 && agreeReturn && agreePolicy;

  const handleConfirm = async () => {
    if (!canSubmit) return;

    try {
      const itemIds = selectedBooks.map((book) => book.id);
      const allItemsInCart = selectedBooks.every((book) =>
        cartItems.some((cartItem) => cartItem.id === book.id)
      );

      if (allItemsInCart && selectedBooks.length > 0) {
        await borrowCartMutation.mutateAsync({
          itemIds,
          borrowDate,
          duration: selectedDuration,
        });
        dispatch(clearCart());
      } else if (itemIds.length === 1) {
        await borrowBookMutation.mutateAsync(itemIds[0]);
      } else {
        await Promise.all(itemIds.map((bookId) => borrowBookMutation.mutateAsync(bookId)));
      }

      await queryClient.invalidateQueries({ queryKey: ['loans'] });
      navigate('/success', { state: { borrowDate, returnDate } });
    } catch (error: unknown) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      const message =
        axiosError.response?.data?.message || 'Failed to complete borrowing. Please try again.';
      alert(message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFF] checkout-page">
      <style>{`
        @media (max-width: 768px) {
          .checkout-page .page-wrapper {
            width: 393px !important;
            max-width: 393px !important;
            margin: 0 auto !important;
            padding-left: 0 !important;
            padding-right: 0 !important;
          }

          .checkout-page .page-inner {
            width: 393px !important;
            max-width: 393px !important;
            margin: 0 auto !important;
            padding: 48px 0 80px !important;
          }

          .checkout-page .user-info-card,
          .checkout-page .book-list-card,
          .checkout-page .request-card {
            width: 361px !important;
            max-width: 361px !important;
            margin: 0 auto !important;
            padding: 24px !important;
          }

          .checkout-page .user-info-card,
          .checkout-page .book-list-card,
          .checkout-page .request-card {
            box-shadow: 0px 0px 20px rgba(203,202,202,0.25) !important;
            border-radius: 20px !important;
          }

          .checkout-page .book-list-card .selected-book {
            gap: 12px !important;
          }

          .checkout-page .book-list-card .book-cover {
            width: 70px !important;
            height: 106px !important;
          }

          .checkout-page .desktop-book-list-divider {
            display: none !important;
          }

          .checkout-page .mobile-book-list-divider {
            display: block !important;
            width: 361px !important;
            margin-bottom: 16px !important;
          }

          .checkout-page .book-count {
            display: none !important;
          }

          .checkout-page .request-card .borrow-date,
          .checkout-page .request-card .borrow-duration,
          .checkout-page .request-card .return-date,
          .checkout-page .request-card .checkbox-group,
          .checkout-page .request-card .submit-button {
            width: 329px !important;
            max-width: 329px !important;
          }

          .checkout-page footer .footer-inner {
            width: 393px !important;
            max-width: 393px !important;
            margin: 0 auto !important;
            padding-left: 16px !important;
            padding-right: 16px !important;
          }
        }

        @media (min-width: 1024px) {
          .checkout-page .page-wrapper {
            max-width: 1002px !important;
            margin: 0 auto !important;
            padding-left: 0 !important;
            padding-right: 0 !important;
          }

          .checkout-page .page-inner {
            width: 1002px !important;
            max-width: 1002px !important;
            gap: 32px !important;
          }

          .checkout-page .checkout-title {
            width: 1002px !important;
            height: 44px !important;
          }

          .checkout-page .desktop-layout {
            display: flex !important;
            flex-direction: row !important;
            justify-content: center !important;
            align-items: flex-start !important;
            gap: 58px !important;
            width: 1002px !important;
            height: 640px !important;
          }

          .checkout-page .checkout-left-col {
            width: 466px !important;
            max-width: 466px !important;
          }

          .checkout-page .checkout-left-col .user-info-card,
          .checkout-page .checkout-left-col .book-list-card {
            width: 466px !important;
          }

          .checkout-page .checkout-right-card {
            width: 478px !important;
            max-width: 478px !important;
            height: 640px !important;
          }

          .checkout-page .checkout-right-card .borrow-date,
          .checkout-page .checkout-right-card .borrow-duration,
          .checkout-page .checkout-right-card .return-date,
          .checkout-page .checkout-right-card .checkbox-group,
          .checkout-page .checkout-right-card .submit-button {
            width: 438px !important;
            max-width: 438px !important;
          }

          .checkout-page .checkout-right-card .submit-button {
            width: 438px !important;
          }

          .checkout-page .desktop-book-list-divider {
            display: block !important;
            width: 466px !important;
            margin-top: 32px !important;
          }

          .checkout-page .desktop-hide {
            display: none !important;
          }

          .checkout-page .book-count {
            display: none !important;
          }

          .checkout-page .desktop-user-info-divider {
            display: block !important;
            width: 466px !important;
            height: 1px !important;
            background: #D5D7DA !important;
            margin-top: 16px !important;
            margin-bottom: 32px !important;
          }

          .checkout-page .desktop-book-list-divider {
            display: none !important;
          }

          .checkout-page .borrow-date-field {
            width: 438px !important;
            max-width: 438px !important;
            border-radius: 12px !important;
          }
        }
      `}</style>
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-[48px] pb-[80px] xl:px-[120px] page-wrapper">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 page-inner">
          <div className="flex flex-col gap-4">
            <h1 className="checkout-title text-[36px] font-bold leading-[44px] text-[#0A0D12]">
              Checkout
            </h1>
          </div>

          <div className="grid gap-10 lg:grid-cols-[466px_478px] desktop-layout">
            <div className="flex flex-col gap-8 checkout-left-col">
              <div className="flex flex-col gap-4 rounded-[20px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.25)] user-info-card">
                <div className="flex flex-col gap-4">
                  <h2 className="text-[24px] font-bold leading-[36px] text-[#0A0D12]">
                    User Information
                  </h2>
                </div>
                <div className="flex flex-col gap-4 pt-4">
                  <div className="flex justify-between text-[16px] font-medium text-[#0A0D12]">
                    <span>Name</span>
                    <span className="font-bold">{userName}</span>
                  </div>
                  <div className="flex justify-between text-[16px] font-medium text-[#0A0D12]">
                    <span>Email</span>
                    <span className="font-bold">{userEmail || '—'}</span>
                  </div>
                  <div className="flex justify-between text-[16px] font-medium text-[#0A0D12]">
                    <span>Nomor Handphone</span>
                    <span className="font-bold">{userPhone || '—'}</span>
                  </div>
                  <div className="hidden desktop-user-info-divider" />
                </div>
              </div>

              <div className="flex flex-col gap-4 rounded-[20px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.25)] book-list-card">
                <div className="flex flex-col gap-4">
                  <div className="mobile-book-list-divider hidden h-px bg-[#D5D7DA]" />
                  <div className="flex items-center justify-between">
                    <h2 className="text-[24px] font-bold leading-[36px] text-[#0A0D12]">
                      Book List
                    </h2>
                    <span className="book-count text-[16px] font-semibold text-[#0A0D12]">
                      {selectedBooks.length} Books
                    </span>
                  </div>
                  <div className="desktop-book-list-divider h-px bg-[#D5D7DA]" />
                </div>

                <div className="flex flex-col gap-4">
                  {selectedBooks.length === 0 ? (
                    <div className="rounded-[16px] bg-[#F5F5F5] p-6 text-center text-[16px] font-medium text-[#535862]">
                      No books selected. Please select books in your cart first.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4 overflow-y-auto max-h-[430px] pb-2 seamless-scrollbar">
                      {selectedBooks.map((book) => (
                        <div key={book.id} className="flex items-start gap-4 p-0 selected-book">
                          <img
                            src={book.cover}
                            alt={book.title}
                            className="h-[138px] w-[92px] flex-shrink-0 object-cover book-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://via.placeholder.com/92x138?text=Book';
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="mb-2 inline-flex rounded-[6px] border border-[#D5D7DA] px-3 py-1 text-[14px] font-bold leading-[28px] text-[#0A0D12]">
                              {book.category}
                            </div>
                            <h3 className="truncate text-[20px] font-bold leading-[34px] text-[#0A0D12]">
                              {book.title}
                            </h3>
                            <p className="text-[16px] font-medium leading-[30px] text-[#414651]">
                              {book.author}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6 rounded-[20px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.25)] request-card checkout-right-card">
              <h2 className="text-[28px] font-bold leading-[38px] text-[#0A0D12]">
                Complete Your Borrow Request
              </h2>

              <div className="flex flex-col gap-4 rounded-[16px] bg-[#F5F5F5] p-4 borrow-date">
                <div className="text-[16px] font-semibold text-[#0A0D12]">Borrow Date</div>
                <div className="borrow-date-field flex h-[44px] items-center justify-between rounded-[12px] bg-white px-4 text-[16px] font-semibold text-[#0A0D12]">
                  <span>{borrowDate}</span>
                  <img src={CalendarIcon} alt="Calendar" className="h-[20px] w-[20px]" />
                </div>
              </div>

              <div className="flex flex-col gap-4 rounded-[16px] bg-[#F5F9FF] p-4 borrow-duration">
                <div className="text-[16px] font-semibold text-[#0A0D12]">Borrow Duration</div>
                <div className="flex flex-col gap-3">
                  {[3, 5, 10].map((duration) => (
                    <button
                      key={duration}
                      type="button"
                      onClick={() => setSelectedDuration(duration)}
                      className={`flex items-center gap-3 rounded-[16px] bg-white px-4 py-4 text-[16px] font-semibold transition ${
                        selectedDuration === duration
                          ? 'text-[#0A0D12]'
                          : 'text-[#0A0D12] hover:bg-[#F5F5F5]'
                      }`}
                    >
                      <img
                        src={selectedDuration === duration ? CheckcircleFillIcon : CheckcircleIcon}
                        alt={selectedDuration === duration ? 'Selected' : 'Unselected'}
                        className="h-[20px] w-[20px]"
                      />
                      <span>{duration} Days</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-[16px] bg-[#F6F9FE] p-4 return-date">
                <div className="text-[16px] font-semibold text-[#0A0D12]">Return Date</div>
                <p className="text-[16px] font-medium leading-[30px] text-[#0A0D12]">
                  Please return the book no later than{' '}
                  <span className="font-bold text-[#EE1D52]">{returnDate}</span>
                </p>
              </div>

              <div className="flex flex-col gap-3 p-0 checkbox-group">
                <button
                  type="button"
                  onClick={() => setAgreeReturn((prev) => !prev)}
                  className="inline-flex items-center gap-3 text-[16px] font-semibold text-[#0A0D12]"
                >
                  <img
                    src={agreeReturn ? CheckboxFillIcon : CheckboxIcon}
                    alt={agreeReturn ? 'Checked' : 'Unchecked'}
                    className="h-[20px] w-[20px]"
                  />
                  I agree to return the book(s) before the due date.
                </button>
                <button
                  type="button"
                  onClick={() => setAgreePolicy((prev) => !prev)}
                  className="inline-flex items-center gap-3 text-[16px] font-semibold text-[#0A0D12]"
                >
                  <img
                    src={agreePolicy ? CheckboxFillIcon : CheckboxIcon}
                    alt={agreePolicy ? 'Checked' : 'Unchecked'}
                    className="h-[20px] w-[20px]"
                  />
                  I accept the library borrowing policy.
                </button>
              </div>

              <button
                type="button"
                disabled={
                  !canSubmit || borrowCartMutation.isPending || borrowBookMutation.isPending
                }
                onClick={handleConfirm}
                className={`submit-button h-[48px] w-[438px] rounded-full text-[16px] font-bold leading-[30px] tracking-[-0.02em] transition ${
                  canSubmit && !borrowCartMutation.isPending && !borrowBookMutation.isPending
                    ? 'bg-[#1C65DA] text-white hover:opacity-90'
                    : 'cursor-not-allowed bg-[#A4A7AE] text-white'
                }`}
              >
                {borrowCartMutation.isPending || borrowBookMutation.isPending
                  ? 'Borrowing...'
                  : 'Confirm & Borrow'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-[116px] border-t border-[#D5D7DA] bg-white">
        <div className="mx-auto flex max-w-[1140px] flex-col items-center justify-center gap-[40px] px-4 py-[80px] xl:px-0 footer-inner">
          <div className="flex flex-col items-center gap-[22px] text-center">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-[15px] cursor-pointer hover:opacity-80 transition"
            >
              <img src={BookyLogo} alt="Booky logo" className="h-[42px] w-[155px] object-contain" />
            </button>
            <p className="max-w-[1140px] text-center text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]">
              Discover inspiring stories & timeless knowledge, ready to borrow anytime. Explore
              online or visit our nearest library branch.
            </p>
          </div>

          <div className="flex w-full flex-col items-center justify-center gap-5">
            <div className="text-[16px] font-bold leading-[30px] text-[#0A0D12]">
              Follow on Social Media
            </div>
            <div className="flex items-center justify-center gap-3">
              <a
                href="#"
                className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#D5D7DA] bg-white"
              >
                <img
                  src={FacebookIcon}
                  alt="Facebook"
                  className="h-[20px] w-[20px] object-contain"
                />
              </a>
              <a
                href="#"
                className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#D5D7DA] bg-white"
              >
                <img
                  src={InstagramIcon}
                  alt="Instagram"
                  className="h-[20px] w-[20px] object-contain"
                />
              </a>
              <a
                href="#"
                className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#D5D7DA] bg-white"
              >
                <img
                  src={LinkedinIcon}
                  alt="LinkedIn"
                  className="h-[20px] w-[20px] object-contain"
                />
              </a>
              <a
                href="#"
                className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#D5D7DA] bg-white"
              >
                <img src={TikTokIcon} alt="TikTok" className="h-[20px] w-[20px] object-contain" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

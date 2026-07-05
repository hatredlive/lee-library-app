import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useBook, useBooks, useCreateReview, useBookReviews } from '../hooks/useAPI';
import { useAppDispatch } from '../hooks/useRedux';
import { addToCart } from '../store/slices/cartSlice';
import { showToast } from '../store/slices/toastSlice';
import { Button, Loading, Modal, useModal } from '../components/ui';
import { BookCard, ReviewCard } from '../components/book';
import StarIcon from '../assets/Design System/Components/Iconify/Star.png';
import JohnDoeImage from '../assets/Design System/Components/John Doe.png';
import BookyLogo from '../assets/Design System/Components/Booky.png';
import FacebookIcon from '../assets/Design System/Components/Icon Social Media/Facebook.png';
import InstagramIcon from '../assets/Design System/Components/Icon Social Media/Instagram.png';
import LinkedinIcon from '../assets/Design System/Components/Icon Social Media/Linkedin.png';
import TikTokIcon from '../assets/Design System/Components/Icon Social Media/Tiktok.png';

const REVIEW_NAMES = [
  'John Doe',
  'Jane Doe',
  'Alex Morgan',
  'Mia Archer',
  'Noah Bennett',
  'Lily Banks',
  'Evan Blair',
  'Sara Cole',
  'Leo Hart',
  'Zoe Kim',
];

const REVIEW_COMMENTS = [
  'Amazing storytelling with a smooth pace. The characters felt very real and relatable.',
  'This book kept me hooked from page one. The ending was satisfying and emotional.',
  'A beautifully written novel with great depth and memorable scenes.',
  'I enjoyed the character development and the thoughtful themes presented.',
  'The writing style is strong and the plot twists were unexpected in a good way.',
  'A great read with a perfect balance of drama and humor.',
  'Very engaging, I finished this book faster than I expected.',
  'The dialogue felt natural and the pacing was excellent throughout.',
  'Strong recommendation for anyone who loves character-driven stories.',
  'An enjoyable read with a compelling narrative and vivid imagery.',
];

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { data: book, isLoading } = useBook(id ?? '');
  const reviewMutation = useCreateReview();
  const reviewModal = useModal();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [visibleReviewCount, setVisibleReviewCount] = useState(6);

  const mapCategory = (raw?: string | null) => {
    if (!raw) return 'Unknown';
    const s = raw.toLowerCase();
    if (
      s.includes('non') ||
      s.includes('non-fiction') ||
      s.includes('non fiction') ||
      s.includes('nonfiction')
    )
      return 'Non-fiction';
    if (s.includes('fiction')) return 'Fiction';
    if (s.includes('self') || s.includes('improve') || s.includes('self-improvement'))
      return 'Self-Improve';
    if (s.includes('finance') || s.includes('business')) return 'Finance';
    if (s.includes('science') || s.includes('technology')) return 'Science';
    if (s.includes('education') || s.includes('reference')) return 'Education';
    return 'Fiction';
  };

  const { data: relatedBooksData = [] } = useBooks({
    limit: 6,
    category: book ? mapCategory(book.category) : undefined,
  });

  const { data: bookReviewsData } = useBookReviews(book?.id ?? '');

  const relatedBooks = useMemo(
    () => relatedBooksData.filter((related) => related.id !== book?.id).slice(0, 5),
    [relatedBooksData, book?.id]
  );

  const displayCategory = mapCategory(book?.category);

  const reviews = useMemo(() => {
    if (Array.isArray(bookReviewsData) && bookReviewsData.length > 0) {
      return bookReviewsData.map((review) => ({
        ...review,
        book: book,
      }));
    }

    return REVIEW_NAMES.map((name, index) => ({
      id: `review-${index}`,
      bookId: book?.id ?? id ?? 'unknown',
      userId: name,
      userName: name,
      avatar: JohnDoeImage,
      rating: [5, 4, 5, 3, 5, 4, 5, 4, 5, 4][index],
      comment: REVIEW_COMMENTS[index],
      createdAt: new Date(Date.now() - index * 86400000).toISOString(),
      book,
    }));
  }, [bookReviewsData, book, id]);

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  const displayedReviews = reviews.slice(0, visibleReviewCount);
  const hasMoreReviews = visibleReviewCount < reviews.length;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [book?.id]);

  if (isLoading) {
    return (
      <div className="bg-[#F8FAFF] min-h-screen">
        <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-[1200px] items-center justify-center px-4 py-[80px]">
          <div className="w-full rounded-[24px] bg-[#F8FAFF] p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)]">
            <Loading text="Loading book details..." />
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="mx-auto w-full max-w-[1200px] px-4 pt-[48px] pb-[118px]">
        <div className="rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.25)]">
          <p className="mb-4 text-xl font-semibold text-[#181D27]">Book not found</p>
          <Button onClick={() => navigate('/books')}>Back to Books</Button>
        </div>
      </div>
    );
  }

  const reviewValue = book.reviews;
  const reviewCount = typeof reviewValue === 'number' ? reviewValue : 0;

  const handleBorrow = () => {
    navigate('/checkout', {
      state: {
        selectedBooks: [
          {
            id: book.id,
            title: book.title,
            author: book.author,
            category: displayCategory,
            cover: book.cover,
          },
        ],
        selectedItemIds: [book.id],
      },
    });
  };

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        id: book.id,
        title: book.title,
        author: book.author,
        category: displayCategory,
        cover: book.cover,
      })
    );
    dispatch(
      showToast({
        message: 'Book Successfully Added to Cart',
        type: 'success',
        duration: 3000,
      })
    );
  };

  const handleReviewSubmit = () => {
    if (!comment.trim()) {
      dispatch(
        showToast({
          message: 'Please enter a review',
          type: 'warning',
          duration: 3000,
        })
      );
      return;
    }

    reviewMutation.mutate(
      { bookId: id ?? '', rating, comment },
      {
        onSuccess: () => {
          setComment('');
          setRating(5);
          reviewModal.close();
          dispatch(
            showToast({
              message: 'Review submitted successfully!',
              type: 'success',
              duration: 3000,
            })
          );
        },
        onError: () => {
          dispatch(
            showToast({
              message: 'Failed to submit review. Please try again.',
              type: 'error',
              duration: 3000,
            })
          );
        },
      }
    );
  };

  return (
    <div className="bg-[#F8FAFF] min-h-[calc(100vh-198px)] book-detail-page">
      <style>{`
        .book-author{
          display: inline-block;
          transition: transform 180ms ease, opacity 180ms ease;
          will-change: transform, opacity;
        }

        .book-author:hover{
          transform: translateY(-2px) scale(1.02);
          opacity: 0.95;
        }

        .book-author:active{
          transform: translateY(0) scale(0.995);
        }

        @media (max-width: 768px) {
          .book-detail-container {
            max-width: 393px !important;
            padding-left: 16px !important;
            padding-right: 16px !important;
            padding-top: 16px !important;
            padding-bottom: 80px !important;
          }

          .book-main {
            flex-direction: column !important;
            gap: 16px !important;
            align-items: center !important;
            height: auto !important;
          }

          .book-cover-container {
            width: 222.75px !important;
            height: 328.83px !important;
            padding: 5.285px !important;
            background: #E9EAEB !important;
            border-radius: 0 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
          }

          .book-cover-image {
            width: 212.18px !important;
            height: 318.26px !important;
            object-fit: cover !important;
            border-radius: 12px !important;
          }

          .book-meta {
            width: 100% !important;
          }

          .book-meta h1 {
            font-size: 24px !important;
            line-height: 36px !important;
          }

          .book-meta .text-[16px] {
            font-size: 14px !important;
            line-height: 28px !important;
          }

          .book-stats .text-[24px] {
            font-size: 18px !important;
          }

          .book-actions button {
            width: 160px !important;
            height: 40px !important;
            font-size: 14px !important;
          }

          .review-section h2 {
            font-size: 24px !important;
            line-height: 36px !important;
          }

          .review-cards {
            display: grid !important;
            grid-template-columns: 1fr !important;
            gap: 16px !important;
          }

          /* Breadcrumb: single-line truncate on mobile */
          .book-breadcrumb {
            width: 100% !important;
            display: flex !important;
            gap: 8px !important;
            align-items: center !important;
            overflow: hidden !important;
            white-space: nowrap !important;
          }

          .book-breadcrumb .breadcrumb-title {
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            white-space: nowrap !important;
            display: inline-block !important;
            max-width: 100% !important;
            flex: 1 1 auto !important;
            min-width: 0 !important;
          }

          /* Related books: grid on mobile (2 columns like home) */
          .related-books-list {
            display: grid !important;
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 16px !important;
            align-items: start !important;
          }

          .related-books-list .flex-shrink-0 {
            width: auto !important;
          }

          /* Match HomePage mobile BookCard sizes for Related Books */
          .related-books-list .book-card {
            width: 160px !important;
            height: 340px !important;
            border-radius: 12px !important;
            box-shadow: 0px 0px 20px rgba(203, 202, 202, 0.25) !important;
            overflow: hidden !important;
          }

          .related-books-list .book-image {
            width: 160px !important;
            height: 240px !important;
            border-top-left-radius: 12px !important;
            border-top-right-radius: 12px !important;
            object-fit: cover !important;
            display: flex !important;
            justify-content: center !important;
            align-items: center !important;
          }

          .related-books-list .book-card-content {
            padding: 12px !important;
            width: 160px !important;
            gap: 2px !important;
          }

          .related-books-list .book-name {
            width: 136px !important;
            height: 28px !important;
            font-size: 14px !important;
            line-height: 28px !important;
            font-weight: 700 !important;
            color: #181D27 !important;
            letter-spacing: -0.02em !important;
          }

          .related-books-list .book-author {
            width: 136px !important;
            height: 28px !important;
            font-size: 14px !important;
            line-height: 28px !important;
            font-weight: 500 !important;
            color: #414651 !important;
            letter-spacing: -0.03em !important;
          }

          .related-books-list .book-card img[alt="Star"],
          .related-books-list .book-card .h-6.w-6 {
            width: 24px !important;
            height: 24px !important;
          }

          .related-books-list .book-rating {
            width: 19px !important;
            height: 28px !important;
            font-size: 14px !important;
            line-height: 28px !important;
            font-weight: 600 !important;
            color: #181D27 !important;
          }

          footer .h-[42px].w-[155px] img,
          footer .h-[42px].w-[155px] {
            width: 141.4px !important;
            height: 42px !important;
          }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[1200px] px-4 pt-[48px] pb-[118px] book-detail-container">
        <motion.div
          className="flex flex-col gap-6"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.08,
                delayChildren: 0.08,
              },
            },
          }}
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
            }}
            className="mx-auto flex w-full max-w-[1200px] flex-col gap-[24px] rounded-[24px] bg-white p-6 shadow-[0_0_20px_rgba(203,202,202,0.25)]"
          >
            <div className="flex flex-col gap-[24px]">
              <div className="flex items-center gap-4 text-[14px] font-semibold text-[#0A0D12] book-breadcrumb">
                <Link to="/" className="text-[#1C65DA]">
                  Home
                </Link>
                <span className="text-[#0A0D12]">›</span>
                <Link
                  to={
                    book.category
                      ? `/category?category=${encodeURIComponent(book.category)}`
                      : '/category'
                  }
                  className="text-[#1C65DA]"
                >
                  {displayCategory}
                </Link>
                <span className="text-[#0A0D12]">›</span>
                <span className="text-[#0A0D12] breadcrumb-title">{book.title}</span>
              </div>
            </div>

            <div className="flex h-[498px] w-full gap-[36px] book-main">
              <div className="flex h-[498px] w-[337px] items-center justify-center rounded-[16px] bg-[#E9EAEB] p-2 book-cover-container">
                <img
                  src={book.cover}
                  alt={book.title}
                  className="h-[482px] w-[321px] rounded-[12px] object-cover book-cover-image"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://via.placeholder.com/321x482?text=' + encodeURIComponent(book.title);
                  }}
                />
              </div>

              <div className="flex w-[827px] flex-col gap-[20px] book-meta">
                <div className="flex flex-col gap-[4px]">
                  <div className="flex h-[28px] w-[158px] items-center justify-center rounded-[6px] border border-[#D5D7DA] bg-transparent px-[8px] text-[14px] font-bold leading-[28px] tracking-[-0.02em] text-[#0A0D12]">
                    {displayCategory}
                  </div>
                  <h1 className="text-[28px] font-bold leading-[38px] text-[#0A0D12]">
                    {book.title}
                  </h1>
                </div>

                <div className="flex flex-col gap-[4px]">
                  <button
                    type="button"
                    onClick={() => navigate(`/author/${encodeURIComponent(book.author)}`)}
                    className="text-left text-[16px] font-semibold leading-[30px] text-[#0A0D12] transition cursor-pointer book-author"
                  >
                    {book.author}
                  </button>
                  <div className="flex items-center gap-2 text-[16px] font-bold text-[#181D27]">
                    <img src={StarIcon} alt="Rating" className="h-4 w-4 object-contain" />
                    <span>{book.rating.toFixed(1)}</span>
                  </div>
                </div>

                <div className="flex h-[66px] gap-[20px]">
                  <div className="flex w-[102px] flex-col gap-1">
                    <span className="text-[24px] font-bold text-[#0A0D12]">{book.stock ?? 0}</span>
                    <span className="text-[16px] font-medium text-[#0A0D12]">Stock</span>
                  </div>
                  <div className="h-full w-px bg-[#D5D7DA]" />
                  <div className="flex w-[102px] flex-col gap-1">
                    <span className="text-[24px] font-bold text-[#0A0D12]">
                      {book.rating.toFixed(1)}
                    </span>
                    <span className="text-[16px] font-medium text-[#0A0D12]">Rating</span>
                  </div>
                  <div className="h-full w-px bg-[#D5D7DA]" />
                  <div className="flex w-[102px] flex-col gap-1">
                    <span className="text-[24px] font-bold text-[#0A0D12]">{reviewCount}</span>
                    <span className="text-[16px] font-medium text-[#0A0D12]">Reviews</span>
                  </div>
                </div>

                <div className="h-[1px] w-full bg-[#D5D7DA]" />

                <div className="flex flex-col gap-4">
                  <div>
                    <h2 className="text-[20px] font-bold leading-[34px] text-[#0A0D12]">
                      Description
                    </h2>
                  </div>
                  <p
                    className="text-[16px] font-medium leading-[30px] tracking-[-0.03em] text-[#0A0D12]"
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {book.description}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="h-[48px] w-[200px] rounded-full border border-[#D5D7DA] bg-white text-[16px] font-bold text-[#0A0D12] transform transition duration-200 ease-out hover:bg-[#F8FAFF] hover:-translate-y-1 hover:shadow-md"
                  >
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={handleBorrow}
                    disabled={book.stock === 0}
                    className="h-[48px] w-[200px] rounded-full bg-[#1C65DA] text-[16px] font-bold text-white transform transition duration-200 ease-out hover:bg-[#1550B5] hover:-translate-y-1 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Borrow Book
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <div className="mt-12 border-t border-b border-[#D5D7DA] pt-[64px] pb-[64px]">
          <div className="flex flex-col gap-[18px]">
            <div className="flex flex-col gap-4">
              <h2 className="text-[36px] font-bold leading-[44px] text-[#0A0D12]">Review</h2>
              <div className="flex items-center gap-4 text-[20px] font-bold leading-[34px] text-[#0A0D12]">
                <img src={StarIcon} alt="Rating" className="h-[34px] w-[34px] object-contain" />
                <span>
                  {averageRating.toFixed(1)} ({reviews.length} ulasan)
                </span>
              </div>
            </div>

            <div className="grid gap-[20px] lg:grid-cols-2">
              {displayedReviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>

            {hasMoreReviews && (
              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleReviewCount((current) => Math.min(current + 4, reviews.length))
                  }
                  className="h-[48px] w-[200px] rounded-[100px] border border-[#D5D7DA] bg-white text-[16px] font-bold text-[#0A0D12] transition duration-200 ease-out hover:bg-[#F8FAFF] hover:-translate-y-1 hover:shadow-md"
                >
                  Load More
                </button>
              </div>
            )}
          </div>
        </div>

        <motion.div
          className="mt-[64px] mx-auto w-full max-w-[1200px] px-4"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { delay: 0.15, duration: 0.35 } },
          }}
        >
          <div className="flex flex-col gap-[40px]">
            <div>
              <h2 className="text-[36px] font-bold leading-[44px] text-[#0A0D12]">Related Books</h2>
            </div>
            <div className="flex flex-row gap-[20px] justify-start related-books-list">
              {relatedBooks.map((relatedBook, index) => (
                <motion.div
                  key={relatedBook.id}
                  className="flex-shrink-0 w-[224px]"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: index * 0.05, ease: 'easeOut' }}
                >
                  <BookCard
                    book={relatedBook}
                    onClick={() => navigate(`/books/${relatedBook.id}`)}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <footer className="mt-[118px] border-t border-[#D5D7DA] bg-white">
        <div className="mx-auto flex max-w-[1140px] flex-col items-center justify-center gap-[40px] px-4 py-[80px] xl:px-0">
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

      <Modal
        isOpen={reviewModal.isOpen}
        onClose={reviewModal.close}
        title="Write a Review"
        onConfirm={handleReviewSubmit}
        confirmText={reviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
      >
        <div className="space-y-4">
          <div>
            <label className="mb-2 block font-semibold text-[#0A0D12]">Rating</label>
            <div className="flex gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setRating(i + 1)}
                  className={`text-3xl transition ${i < rating ? 'text-[#FFAB0D]' : 'text-[#D5D7DA]'}`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block font-semibold text-[#0A0D12]">Your Review</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts about this book..."
              rows={4}
              className="w-full rounded-[12px] border border-[#D5D7DA] bg-[#F8FAFF] px-4 py-3 text-[16px] text-[#0A0D12] outline-none"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

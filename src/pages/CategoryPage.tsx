import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookCard } from '../components/book';
import { Loading } from '../components/ui';
import { useBooks } from '../hooks/useAPI';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { setSearchQuery, setSelectedCategory } from '../store/slices/uiSlice';
import BookyLogo from '../assets/Design System/Components/Booky.png';
import FacebookIcon from '../assets/Design System/Components/Icon Social Media/Facebook.png';
import InstagramIcon from '../assets/Design System/Components/Icon Social Media/Instagram.png';
import LinkedinIcon from '../assets/Design System/Components/Icon Social Media/Linkedin.png';
import TikTokIcon from '../assets/Design System/Components/Icon Social Media/Tiktok.png';
import CheckboxIcon from '../assets/Design System/Components/Iconify/Checkbox.png';
import CheckboxFillIcon from '../assets/Design System/Components/Iconify/Checkbox-fill.png';
import FilterLinesIcon from '../assets/Design System/Components/Iconify/filter-lines.png';
import StarIcon from '../assets/Design System/Components/Iconify/Star.png';

const categories = ['Fiction', 'Non-fiction', 'Self-Improve', 'Finance', 'Science', 'Education'];
const ratings = [5, 4, 3, 2, 1];

export default function CategoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector((state) => state.ui.searchQuery);
  const selectedCategory = useAppSelector((state) => state.ui.selectedCategory);

  const paramSearch = searchParams.get('search') ?? '';
  const paramCategory = searchParams.get('category');

  const mapCategory = (raw?: string | null) => {
    if (!raw) return null;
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

  useEffect(() => {
    if (searchQuery !== paramSearch) {
      dispatch(setSearchQuery(paramSearch));
    }

    const categoryValue = mapCategory(paramCategory) ?? null;
    if (selectedCategory !== categoryValue) {
      dispatch(setSelectedCategory(categoryValue));
    }
  }, [dispatch, paramSearch, paramCategory, searchQuery, selectedCategory]);

  const { data: books = [], isLoading } = useBooks({
    search: paramSearch || undefined,
  });

  const navigate = useNavigate();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const filteredBooks = useMemo(() => {
    const normalizedSearch = paramSearch.trim().toLowerCase();
    const activeCategory = selectedCategory ? selectedCategory.trim() : null;

    const mapCategoryLocal = (raw?: string | null) => {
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
      return 'Unknown';
    };

    return books.filter((book) => {
      const bookCat = mapCategoryLocal(book.category);
      const matchesCategory = !activeCategory || bookCat === activeCategory;
      const matchesRating = selectedRating === null || Math.round(book.rating) >= selectedRating;
      const matchesSearch =
        !normalizedSearch ||
        [book.title, book.author, book.category].some((value) =>
          value?.toLowerCase().includes(normalizedSearch)
        );

      return matchesCategory && matchesRating && matchesSearch;
    });
  }, [books, paramSearch, selectedCategory, selectedRating]);

  const handleCategoryChange = (category: string | null) => {
    const params = new URLSearchParams(searchParams);

    if (category) {
      params.set('category', category);
      dispatch(setSelectedCategory(mapCategory(category)));
    } else {
      params.delete('category');
      dispatch(setSelectedCategory(null));
    }

    if (paramSearch) {
      params.set('search', paramSearch);
    }

    setSearchParams(params);
  };

  return (
    <div className="bg-[#F8FAFF] min-h-screen flex flex-col category-page">
      <style>{`
        .category-page .filter-card {
          display: none !important;
        }

        .category-page .mobile-filter-dropdown {
          display: none !important;
        }

        @media (max-width: 768px) {
          .category-page .mobile-filter-dropdown {
            display: block !important;
          }
          .category-page .category-container {
            position: relative;
            width: 393px !important;
            margin: 0 auto !important;
            padding-left: 16px !important;
            padding-right: 16px !important;
            padding-top: 16px !important;
            padding-bottom: 80px !important;
            background: #FFFFFF !important;
          }

          /* Header */
          .category-page .category-header {
            display: flex !important;
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: center !important;
            padding: 0 16px !important;
            gap: 16px !important;
            width: 393px !important;
            height: 64px !important;
            background: #FFFFFF !important;
            box-shadow: 0px 0px 20px rgba(203, 202, 202, 0.25) !important;
            border-radius: 0 !important;
          }

          .category-page .category-logo {
            width: 40px !important;
            height: 40px !important;
            margin: 0 !important;
          }

          /* Main content layout -> single column, hide sidebar */
          .category-page .category-layout {
            display: flex !important;
            flex-direction: column !important;
            gap: 16px !important;
            align-items: center !important;
          }

          .category-page .category-sidebar {
            display: none !important;
          }

          /* Ensure mobile filter card stays visible */
          .category-page .filter-card {
            display: flex !important;
          }

          /* Content area width matches spec */
          .category-page .category-content {
            width: 361px !important;
            max-width: 361px !important;
            padding: 0 !important;
            gap: 16px !important;
          }

          .category-page .category-title {
            font-size: 24px !important;
            line-height: 36px !important;
            font-weight: 700 !important;
            color: #0A0D12 !important;
            width: 361px !important;
          }

          .category-page .filter-card {
            width: 361px !important;
            height: 52px !important;
            padding: 12px !important;
            background: #FFFFFF !important;
            box-shadow: 0px 0px 20px rgba(203,202,202,0.25) !important;
            border-radius: 12px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
          }

          /* Mobile filter dropdown animation */
          .category-page .mobile-filter-dropdown {
            max-height: 0px !important;
            opacity: 0 !important;
            transform-origin: top center !important;
            transform: translateY(-6px) scaleY(0.98) !important;
            overflow: hidden !important;
            transition: max-height 260ms cubic-bezier(.2,.9,.2,1), opacity 200ms ease, transform 200ms ease !important;
          }

          .category-page .mobile-filter-dropdown.open {
            max-height: 1000px !important;
            opacity: 1 !important;
            transform: translateY(0) scaleY(1) !important;
          }

          /* Book grid: wrap to rows of 2 columns with card sizes 172x390 */
          .category-page .books-wrapper,
          .category-page .books-wrapper .flex-row {
            width: 361px !important;
            display: flex !important;
            flex-wrap: wrap !important;
            gap: 16px !important;
          }

          .category-page .books-wrapper .book-card,
          .category-page .books-wrapper .book-card .book-card {
            width: 172px !important;
            height: 390px !important;
            box-shadow: 0px 0px 20px rgba(203,202,202,0.25) !important;
            border-radius: 12px !important;
            overflow: hidden !important;
          }

          .category-page .books-wrapper .book-image {
            width: 172px !important;
            height: 258px !important;
            border-top-left-radius: 12px !important;
            border-top-right-radius: 12px !important;
            object-fit: cover !important;
          }

          .category-page .books-wrapper .book-card-content {
            padding: 16px !important;
            width: 172px !important;
            gap: 4px !important;
          }

          .category-page .book-name {
            font-size: 18px !important;
            line-height: 32px !important;
            width: 140px !important;
          }

          .category-page .book-author {
            font-size: 16px !important;
            line-height: 30px !important;
            width: 140px !important;
            color: #414651 !important;
          }

          /* Footer adjustments */
          .category-page footer .mx-auto {
            padding-left: 16px !important;
            padding-right: 16px !important;
          }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[1200px] px-4 pt-[48px] pb-[96px] flex-1 category-container">
        {/* Title */}
        <div className="text-[36px] font-bold leading-[44px] text-[#0A0D12] mb-[32px] category-title">
          Book List
        </div>

        {/* Content Layout */}
        <div className="flex flex-row gap-[40px] category-layout">
          {/* Sidebar - Filter */}
          <div className="flex flex-col gap-[24px] py-[16px] w-[266px] bg-white rounded-[12px] shadow-[0_0_20px_rgba(203,202,202,0.25)] flex-shrink-0 h-fit category-sidebar">
            {/* Category Filter Section */}
            <div className="flex flex-col gap-[10px] px-[16px]">
              <div className="text-[16px] font-bold text-[#0A0D12]">FILTER</div>
              <div className="text-[18px] font-bold text-[#0A0D12]">Category</div>
              {categories.map((category) => {
                const isChecked = selectedCategory === mapCategory(category);
                return (
                  <label
                    key={category}
                    className="flex flex-row items-center gap-[8px] cursor-pointer h-[30px]"
                  >
                    <img
                      src={isChecked ? CheckboxFillIcon : CheckboxIcon}
                      alt="checkbox"
                      className="w-[20px] h-[20px] flex-shrink-0"
                      onClick={() => handleCategoryChange(isChecked ? null : category)}
                      style={{ cursor: 'pointer' }}
                    />
                    <span
                      className="text-[16px] font-medium text-[#0A0D12]"
                      onClick={() => handleCategoryChange(isChecked ? null : category)}
                    >
                      {category}
                    </span>
                  </label>
                );
              })}
            </div>

            {/* Divider */}
            <div className="w-full h-px bg-[#D5D7DA]" />

            {/* Rating Filter Section */}
            <div className="flex flex-col gap-[10px] px-[16px]">
              <div className="text-[18px] font-bold text-[#0A0D12]">Rating</div>
              {ratings.map((rating) => (
                <div key={rating} className="flex flex-col gap-[8px] py-[8px]">
                  <label className="flex flex-row items-center gap-[8px] cursor-pointer">
                    <img
                      src={selectedRating === rating ? CheckboxFillIcon : CheckboxIcon}
                      alt="checkbox"
                      className="w-[20px] h-[20px] flex-shrink-0"
                      onClick={() => setSelectedRating(selectedRating === rating ? null : rating)}
                      style={{ cursor: 'pointer' }}
                    />
                    <div
                      className="flex flex-row items-center gap-[2px]"
                      onClick={() => setSelectedRating(selectedRating === rating ? null : rating)}
                      style={{ cursor: 'pointer' }}
                    >
                      <img src={StarIcon} alt="star" className="w-[24px] h-[24px]" />
                      <span className="text-[16px] font-medium text-[#0A0D12]">{rating}</span>
                    </div>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Book Grid */}
          <div className="flex-1 category-content">
            {/* Mobile-only filter card (visible on small screens) */}
            <div className="filter-card md:hidden mb-4 flex items-center justify-between">
              <div className="text-[14px] font-extrabold">FILTER</div>
              <button
                type="button"
                onClick={() => setMobileFilterOpen((v) => !v)}
                aria-expanded={mobileFilterOpen}
                aria-label="Toggle filters"
                className="p-2"
              >
                <img src={FilterLinesIcon} alt="filter" className="w-[20px] h-[20px]" />
              </button>
            </div>

            <div
              className={`mb-4 w-full mobile-filter-dropdown ${mobileFilterOpen ? 'open' : ''}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full bg-white shadow-[0_0_20px_rgba(203,202,202,0.25)] rounded-[12px] p-4">
                <div className="text-[16px] font-bold mb-2">Category</div>
                <div className="flex flex-col gap-2 mb-4">
                  {categories.map((category) => {
                    const isChecked = selectedCategory === mapCategory(category);
                    return (
                      <label
                        key={category}
                        className="flex flex-row items-center gap-[8px] cursor-pointer h-[30px]"
                      >
                        <img
                          src={isChecked ? CheckboxFillIcon : CheckboxIcon}
                          alt="checkbox"
                          className="w-[20px] h-[20px] flex-shrink-0"
                          onClick={() => handleCategoryChange(isChecked ? null : category)}
                          style={{ cursor: 'pointer' }}
                        />
                        <span
                          className="text-[16px] font-medium text-[#0A0D12]"
                          onClick={() => handleCategoryChange(isChecked ? null : category)}
                        >
                          {category}
                        </span>
                      </label>
                    );
                  })}
                </div>

                <div className="text-[16px] font-bold mb-2">Rating</div>
                <div className="flex flex-col gap-2">
                  {ratings.map((rating) => (
                    <label
                      key={rating}
                      className="flex flex-row items-center gap-[8px] cursor-pointer h-[30px]"
                    >
                      <img
                        src={selectedRating === rating ? CheckboxFillIcon : CheckboxIcon}
                        alt="checkbox"
                        className="w-[20px] h-[20px] flex-shrink-0"
                        onClick={() => setSelectedRating(selectedRating === rating ? null : rating)}
                        style={{ cursor: 'pointer' }}
                      />
                      <div
                        className="flex flex-row items-center gap-[6px]"
                        onClick={() => setSelectedRating(selectedRating === rating ? null : rating)}
                      >
                        <img src={StarIcon} alt="star" className="w-[20px] h-[20px]" />
                        <span className="text-[16px] font-medium text-[#0A0D12]">{rating}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            {isLoading ? (
              <Loading fullPage={false} text="Loading books..." />
            ) : filteredBooks.length === 0 ? (
              <div className="w-full md:w-[879px] rounded-[12px] border border-[#D5D7DA] bg-white p-6 text-center text-[16px] font-medium text-[#0A0D12] shadow-[0_0_20px_rgba(203,202,202,0.12)]">
                No books found for the selected filter.
              </div>
            ) : (
              <motion.div
                className="w-[879px] flex flex-col gap-[20px] books-wrapper"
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
                <div className="flex flex-row flex-wrap gap-[20px]">
                  {filteredBooks.slice(0, 4).map((book, index) => (
                    <motion.div
                      key={book.id}
                      onClick={() => navigate(`/books/${book.id}`)}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: index * 0.05, ease: 'easeOut' }}
                    >
                      <BookCard book={book} onClick={() => navigate(`/books/${book.id}`)} />
                    </motion.div>
                  ))}
                </div>
                <div className="flex flex-row flex-wrap gap-[20px]">
                  {filteredBooks.slice(4, 8).map((book, index) => (
                    <motion.div
                      key={book.id}
                      onClick={() => navigate(`/books/${book.id}`)}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: (index + 4) * 0.05, ease: 'easeOut' }}
                    >
                      <BookCard book={book} onClick={() => navigate(`/books/${book.id}`)} />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <footer className="border-t border-[#D5D7DA] bg-white">
        <div className="mx-auto flex max-w-[1140px] flex-col items-center justify-center gap-[40px] px-[150px] py-[80px]">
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

import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooks } from '../hooks/useAPI';
import { Loading } from '../components/ui';
import { BookGrid } from '../components/book';
import HeroImage1 from '../assets/Design System/Components/Biru dan Krem Ilustratif Acara Hari Literasi Sedunia Banner 1.png';
import HeroImage2 from '../assets/Design System/Components/Biru dan Krem Ilustratif Acara Hari Literasi Sedunia Banner 2.png';
import HeroImage3 from '../assets/Design System/Components/Biru dan Krem Ilustratif Acara Hari Literasi Sedunia Banner 3.png';
import FiksiIcon from '../assets/Design System/Components/Icon Category/Property 1=Fiksi.png';
import NonFictionIcon from '../assets/Design System/Components/Icon Category/Property 1=Non-Fiction.png';
import SelfImprovementIcon from '../assets/Design System/Components/Icon Category/Property 1=Self-Improvement.png';
import FinanceIcon from '../assets/Design System/Components/Icon Category/Property 1=Finance & Business.png';
import ScienceIcon from '../assets/Design System/Components/Icon Category/Property 1=Science & Technology.png';
import EducationIcon from '../assets/Design System/Components/Icon Category/Property 1=Education & Reference.png';
import AuthorAvatar from '../assets/Design System/Components/John Doe.png';
import BookBlueIcon from '../assets/Design System/Components/Iconify/Book Blue.png';
import BookyLogo from '../assets/Design System/Components/Booky.png';
import FacebookIcon from '../assets/Design System/Components/Icon Social Media/Facebook.png';
import InstagramIcon from '../assets/Design System/Components/Icon Social Media/Instagram.png';
import LinkedinIcon from '../assets/Design System/Components/Icon Social Media/Linkedin.png';
import TikTokIcon from '../assets/Design System/Components/Icon Social Media/Tiktok.png';

const categoryData = [
  { label: 'Fiction', icon: FiksiIcon },
  { label: 'Non-fiction', icon: NonFictionIcon },
  { label: 'Self-Improve', icon: SelfImprovementIcon },
  { label: 'Finance', icon: FinanceIcon },
  { label: 'Science', icon: ScienceIcon },
  { label: 'Education', icon: EducationIcon },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { data: books = [], isLoading, error } = useBooks({ limit: 50 });
  const [activeSlide, setActiveSlide] = useState(0);
  const [prevSlide, setPrevSlide] = useState(0);
  const activeSlideRef = useRef(0);
  const [visibleCount, setVisibleCount] = useState(10);

  const recommendationBooks = useMemo(() => books.slice(0, visibleCount), [books, visibleCount]);
  const heroSlides = [HeroImage1, HeroImage2, HeroImage3];

  // Calculate trending authors from actual books
  const trendingAuthors = useMemo(() => {
    const authorMap = new Map<string, number>();

    books.forEach((book) => {
      if (book.author) {
        authorMap.set(book.author, (authorMap.get(book.author) || 0) + 1);
      }
    });

    // Convert to array, sort by book count (descending), and take top 4
    return Array.from(authorMap.entries())
      .map(([name, count]) => ({ name, books: count }))
      .sort((a, b) => b.books - a.books)
      .slice(0, 4);
  }, [books]);

  const nextSlide = () => {
    const nextIndex = (activeSlideRef.current + 1) % heroSlides.length;
    setPrevSlide(activeSlideRef.current);
    setActiveSlide(nextIndex);
    activeSlideRef.current = nextIndex;
  };

  useEffect(() => {
    const timer = window.setInterval(nextSlide, 8000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <div className="min-h-screen bg-[#F8FAFF]">
      <style>{`
        @media (max-width: 768px) {
          .home-container {
            padding-top: 16px !important;
            padding-bottom: 80px !important;
            padding-left: 16px !important;
            padding-right: 16px !important;
          }

          .home-content {
            max-width: 361px !important;
          }

          .hero-section {
            gap: 8px !important;
          }

          .hero-image {
            height: 132.67px !important;
          }

          .category-grid {
            grid-template-columns: repeat(3, 1fr) !important;
            gap: 12px !important;
            width: 361px !important;
          }

          .category-card {
            width: 112.33px !important;
            height: 132px !important;
            padding: 8px !important;
            gap: 12px !important;
            border-radius: 16px !important;
            box-shadow: 0px 0px 20px rgba(203, 202, 202, 0.25) !important;
          }

          .category-icon-container {
            width: 96.33px !important;
            height: 56px !important;
            padding: 5.6px !important;
            border-radius: 10.5px !important;
            background: #E0ECFF !important;
            justify-content: center !important;
            align-items: center !important;
          }

          .category-icon {
            width: 44.8px !important;
            height: 44.8px !important;
          }

          .category-label {
            width: 96.33px !important;
            height: 24px !important;
            font-size: 12px !important;
            line-height: 24px !important;
            font-weight: 600 !important;
            color: #0A0D12 !important;
          }

          .recommendation-title {
            font-size: 24px !important;
            line-height: 36px !important;
          }

          .book-grid {
            gap: 16px !important;
            width: 361px !important;
            grid-template-columns: repeat(2, 160px) !important;
            grid-auto-rows: 340px !important;
            row-gap: 16px !important;
            max-height: 1764px !important; /* 5 rows x 340px + 4 gaps (16px) = 1764px */
            overflow: hidden !important;
            justify-content: center !important;
          }

          /* Book card layout for mobile (smaller to fit 2x5) */
          .book-card {
            width: 160px !important;
            height: 340px !important;
            border-radius: 12px !important;
            box-shadow: 0px 0px 20px rgba(203, 202, 202, 0.25) !important;
            overflow: hidden !important;
          }

          .book-image {
            width: 160px !important;
            height: 240px !important;
            border-top-left-radius: 12px !important;
            border-top-right-radius: 12px !important;
            object-fit: cover !important;
            display: flex !important;
            justify-content: center !important;
            align-items: center !important;
          }

          .book-card-content {
            padding: 12px !important;
            width: 160px !important;
            gap: 2px !important;
          }

          .book-name {
            width: 136px !important;
            height: 28px !important;
            font-size: 14px !important;
            line-height: 28px !important;
            font-weight: 700 !important;
            color: #181D27 !important;
            letter-spacing: -0.02em !important;
          }

          .book-author {
            width: 136px !important;
            height: 28px !important;
            font-size: 14px !important;
            line-height: 28px !important;
            font-weight: 500 !important;
            color: #414651 !important;
            letter-spacing: -0.03em !important;
          }

          .book-card .h-6.w-6, .book-card img[alt="Star"] {
            width: 24px !important;
            height: 24px !important;
          }

          .book-rating {
            width: 19px !important;
            height: 28px !important;
            font-size: 14px !important;
            line-height: 28px !important;
            font-weight: 600 !important;
            color: #181D27 !important;
          }

          /* Target internal grid rendered by BookGrid component */
          .book-grid > .grid {
            display: grid !important;
            grid-template-columns: repeat(2, 160px) !important;
            grid-template-rows: repeat(5, 340px) !important;
            gap: 16px !important;
            width: 361px !important;
            overflow: hidden !important;
          }

          .borrow-button {
            box-sizing: border-box !important;
            display: flex !important;
            flex-direction: row !important;
            justify-content: center !important;
            align-items: center !important;
            padding: 8px !important;
            gap: 8px !important;
            width: 150px !important;
            height: 40px !important;
            border: 1px solid #D5D7DA !important;
            border-radius: 100px !important;
            background: #1C65DA !important;
            font-weight: 700 !important;
            font-size: 14px !important;
            color: #FDFDFD !important;
          }

          .load-more-button {
            width: 150px !important;
            height: 40px !important;
            font-size: 14px !important;
            white-space: nowrap !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
          }

          .authors-title {
            font-size: 24px !important;
            line-height: 36px !important;
          }

          .author-card {
            height: 84px !important;
            padding: 12px !important;
          }

          .author-avatar {
            width: 60px !important;
            height: 60px !important;
          }

          .author-name {
            font-size: 16px !important;
            line-height: 30px !important;
          }

          .footer-container {
            padding-left: 16px !important;
            padding-right: 16px !important;
            padding-top: 40px !important;
            padding-bottom: 80px !important;
          }

          .footer-logo {
            width: 141.4px !important;
            height: 42px !important;
          }

          .footer-logo img {
            width: 141.4px !important;
            height: 42px !important;
            object-fit: contain !important;
          }

          .footer-description {
            font-size: 14px !important;
            line-height: 28px !important;
          }

          .footer-content {
            gap: 24px !important;
          }
        }
      `}</style>
      <div className="home-container mx-auto w-full max-w-[1440px] px-4 pt-[128px] pb-[120px] xl:px-[120px]">
        <div className="home-content mx-auto flex w-full max-w-[1200px] flex-col gap-12">
          <section className="hero-section flex flex-col items-center gap-4">
            <div className="relative h-[441px] w-full overflow-hidden rounded-[24px] bg-[#F4F8FF] shadow-[0_0_20px_rgba(203,202,202,0.25)] hero-image">
              {heroSlides.map((slide, index) => {
                const isActive = index === activeSlide;
                const isPrev = index === prevSlide;
                const translateClass = isActive
                  ? 'translate-x-0 opacity-100'
                  : isPrev
                    ? '-translate-x-full opacity-0'
                    : 'translate-x-full opacity-0';

                return (
                  <img
                    key={index}
                    src={slide}
                    alt={`Hero banner ${index + 1}`}
                    className={`absolute inset-0 h-full w-auto object-contain transition-all duration-700 ease-out ${translateClass}`}
                  />
                );
              })}
            </div>
            <div className="flex items-center gap-[6px]">
              {heroSlides.map((_, index) => (
                <span
                  key={index}
                  className={`h-[10px] w-[10px] rounded-full ${
                    index === activeSlide ? 'bg-[#1C65DA]' : 'bg-[#D5D7DA]'
                  }`}
                />
              ))}
            </div>
          </section>

          <section className="mt-[48px] grid gap-5 category-grid sm:grid-cols-2 xl:grid-cols-6">
            {categoryData.map((category) => (
              <button
                key={category.label}
                type="button"
                onClick={() => navigate(`/category?category=${encodeURIComponent(category.label)}`)}
                className="category-card group flex h-[130px] w-full max-w-[186.67px] flex-col items-start justify-center gap-[12px] rounded-[16px] border border-[#E8EDF6] bg-white p-[12px] shadow-[0_0_20px_rgba(203,202,202,0.25)] transition hover:-translate-y-1 hover:border-[#1C65DA] hover:bg-[#F4F8FF]"
              >
                <div className="category-icon-container flex h-[64px] w-[162.67px] items-center justify-center rounded-[12px] bg-[#E0ECFF] p-[6.4px] transition group-hover:bg-[#D8E8FF]">
                  <img
                    src={category.icon}
                    alt={category.label}
                    className="category-icon h-[51.2px] w-[51.2px] object-contain"
                  />
                </div>
                <p className="category-label h-[30px] w-[162.67px] text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]">
                  {category.label}
                </p>
              </button>
            ))}
          </section>

          <section className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="recommendation-title text-[36px] font-bold leading-[44px] text-[#0A0D12]">
                  Recommendation
                </h2>
              </div>
            </div>

            {isLoading ? (
              <Loading fullPage={false} text="Loading books..." />
            ) : error ? (
              <div className="rounded-[24px] bg-white p-8 text-center shadow-[0_0_20px_rgba(203,202,202,0.15)]">
                <p className="text-lg font-semibold text-[#181D27]">Unable to load books.</p>
                <p className="mt-2 text-sm text-[#6F7A8A]">
                  There was an issue fetching recommendations. Please refresh the page.
                </p>
              </div>
            ) : (
              <div className="book-grid">
                <BookGrid
                  books={recommendationBooks}
                  isLoading={isLoading}
                  onBookClick={(book) => navigate(`/books/${book.id}`)}
                  columns={5}
                  hideBorrowButton={true}
                />
              </div>
            )}

            <div className="flex justify-center">
              <button
                type="button"
                disabled={visibleCount >= books.length}
                onClick={() => setVisibleCount((current) => Math.min(current + 10, books.length))}
                className="load-more-button h-[48px] w-[200px] rounded-full border border-[#D5D7DA] bg-white px-10 py-3 text-sm font-semibold text-[#0A0D12] shadow-sm transform transition duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-40 enabled:hover:bg-[#F8FAFF] enabled:hover:-translate-y-1 enabled:hover:shadow-md"
              >
                Load More
              </button>
            </div>
          </section>

          <section className="space-y-6 pb-6">
            <div>
              <h2 className="authors-title text-[36px] font-bold leading-[44px] text-[#0A0D12]">
                Popular Authors
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {trendingAuthors.map((author) => (
                <button
                  key={author.name}
                  type="button"
                  onClick={() => navigate(`/author/${encodeURIComponent(author.name)}`)}
                  className="author-card flex h-[113px] items-center gap-4 rounded-[12px] bg-white p-4 shadow-[0_0_20px_rgba(203,202,202,0.25)] cursor-pointer transform transition duration-200 ease-out hover:-translate-y-1 hover:scale-102 hover:shadow-[0_0_30px_rgba(203,202,202,0.35)] text-left"
                >
                  <div className="author-avatar h-[81px] w-[81px] overflow-hidden rounded-full bg-[#EEF3FF] flex-shrink-0">
                    <img
                      src={AuthorAvatar}
                      alt={author.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <p className="author-name text-[18px] font-bold leading-[32px] tracking-[-0.03em] text-[#181D27]">
                      {author.name}
                    </p>
                    <div className="flex items-center gap-2 text-[16px] font-medium leading-[30px] text-[#0A0D12]">
                      <img src={BookBlueIcon} alt="Book icon" className="h-[24px] w-[24px]" />
                      <span>{author.books} books</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      <footer className="mt-[116px] border-t border-[#D5D7DA] bg-white">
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

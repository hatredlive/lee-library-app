import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBooks } from '../hooks/useAPI';
import { Loading } from '../components/ui';
import { BookCard } from '../components/book';
import BookBlueIcon from '../assets/Design System/Components/Iconify/Book Blue.png';
import BookyLogo from '../assets/Design System/Components/Booky.png';
import AuthorAvatar from '../assets/Design System/Components/John Doe.png';
import FacebookIcon from '../assets/Design System/Components/Icon Social Media/Facebook.png';
import InstagramIcon from '../assets/Design System/Components/Icon Social Media/Instagram.png';
import LinkedinIcon from '../assets/Design System/Components/Icon Social Media/Linkedin.png';
import TikTokIcon from '../assets/Design System/Components/Icon Social Media/Tiktok.png';

export default function BookByAuthorPage() {
  const { authorName } = useParams<{ authorName: string }>();
  const navigate = useNavigate();
  const decodedAuthorName = authorName ? decodeURIComponent(authorName) : '';

  const { data: books = [], isLoading } = useBooks({
    limit: 50,
  });

  const authorBooks = useMemo(() => {
    return books
      .filter((book) => book.author?.toLowerCase() === decodedAuthorName.toLowerCase())
      .slice(0, 5);
  }, [books, decodedAuthorName]);

  const totalBooks = useMemo(() => {
    return books.filter((book) => book.author?.toLowerCase() === decodedAuthorName.toLowerCase())
      .length;
  }, [books, decodedAuthorName]);

  if (isLoading) {
    return (
      <div className="bg-[#F8FAFF] min-h-screen">
        <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-[1200px] items-center justify-center px-4 py-[80px]">
          <Loading text="Loading author books..." />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFF] author-page">
      <style>{`
        @media (max-width: 768px) {
          .author-page .author-container {
            width: 393px !important;
            margin: 0 auto !important;
            padding-left: 16px !important;
            padding-right: 16px !important;
            padding-top: 16px !important;
            padding-bottom: 80px !important;
            background: #FFFFFF !important;
          }

          .author-page .author-header {
            display: flex !important;
            flex-direction: row !important;
            justify-content: space-between !important;
            align-items: center !important;
            padding: 0 16px !important;
            width: 393px !important;
            height: 64px !important;
            background: #FFFFFF !important;
            box-shadow: 0px 0px 20px rgba(203,202,202,0.25) !important;
          }

          .author-page .author-card {
            width: 361px !important;
            height: 84px !important;
            padding: 12px !important;
            gap: 12px !important;
            border-radius: 16px !important;
            box-shadow: 0px 0px 20px rgba(203,202,202,0.25) !important;
            display: flex !important;
            align-items: center !important;
          }

          .author-page .author-avatar {
            width: 60px !important;
            height: 60px !important;
            border-radius: 9999px !important;
            overflow: hidden !important;
          }

          .author-page .author-meta h2 {
            font-size: 16px !important;
            line-height: 30px !important;
          }

          .author-page .author-meta .book-count {
            font-size: 14px !important;
            line-height: 28px !important;
          }

          /* Book list title */
          .author-page .book-list-title {
            font-size: 24px !important;
            line-height: 36px !important;
            width: 361px !important;
          }

          /* Books grid: 2 columns mobile, match CategoryPage card sizing */
          .author-page .author-books {
            width: 361px !important;
            display: grid !important;
            grid-template-columns: repeat(2, 172px) !important;
            gap: 16px !important;
            justify-content: center !important;
          }

          .author-page .author-book-item {
            width: 172px !important;
          }

          .author-page .author-books .book-card,
          .author-page .author-books .book-card .book-card {
            width: 172px !important;
            height: 390px !important;
            border-radius: 12px !important;
            overflow: hidden !important;
            box-shadow: 0px 0px 20px rgba(203,202,202,0.25) !important;
          }

          .author-page .author-books .book-image {
            width: 172px !important;
            height: 258px !important;
            object-fit: cover !important;
          }

          .author-page footer .mx-auto {
            padding-left: 16px !important;
            padding-right: 16px !important;
          }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[1200px] px-[30px] pt-[48px] pb-[118px] flex flex-col gap-[40px] author-container">
        {/* Author Card */}
        <div className="flex flex-row items-center gap-[16px] rounded-[16px] bg-white p-[16px] shadow-[0_0_20px_rgba(203,202,202,0.25)] author-card">
          <div className="h-[81px] w-[81px] flex-shrink-0 rounded-full bg-[#E9EAEB] overflow-hidden">
            <img
              src={AuthorAvatar}
              alt={decodedAuthorName}
              className="h-full w-full object-cover author-avatar"
            />
          </div>
          <div className="flex flex-col gap-[2px]">
            <h2 className="text-[18px] font-bold leading-[32px] tracking-[-0.03em] text-[#181D27]">
              {decodedAuthorName}
            </h2>
            <div className="flex items-center gap-[6px]">
              <img src={BookBlueIcon} alt="Books" className="h-[24px] w-[24px]" />
              <span className="text-[16px] font-medium leading-[30px] tracking-[-0.03em] text-[#0A0D12] book-count">
                {totalBooks} {totalBooks === 1 ? 'book' : 'books'}
              </span>
            </div>
          </div>
        </div>

        {/* Books Section */}
        <div className="flex flex-col gap-[32px]">
          <h2 className="text-[36px] font-bold leading-[44px] tracking-[-0.02em] text-[#0A0D12]">
            Book List
          </h2>

          {authorBooks.length > 0 ? (
            <div className="author-books flex flex-row gap-[20px] justify-start">
              {authorBooks.map((book) => (
                <div key={book.id} className="flex-shrink-0 w-[224px] author-book-item">
                  <BookCard book={book} onClick={() => navigate(`/books/${book.id}`)} />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-12">
              <p className="text-lg text-gray-600">No books found for this author</p>
            </div>
          )}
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

import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loading } from '../components/ui';
import { useBook } from '../hooks/useAPI';
import StarIcon from '../assets/Design System/Components/Iconify/Star.png';
import ArrowIcon from '../assets/Design System/Components/Iconify/Arrow.png';
import ShareIcon from '../assets/Design System/Components/Iconify/Share.png';
import BookyLogo from '../assets/Design System/Components/Booky.png';

export default function AdminBookPreviewPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: book, isLoading } = useBook(id ?? '');

  const reviewCount = useMemo(() => {
    if (!book) return 0;
    return typeof book.reviews === 'number' ? book.reviews : 0;
  }, [book]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFF]">
        <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-[1440px] items-center justify-center px-4 py-[80px]">
          <div className="w-full rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)]">
            <Loading text="Loading book preview..." />
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-[#F8FAFF]">
        <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-[1440px] items-center justify-center px-4 py-[80px]">
          <div className="w-full rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)]">
            <p className="text-center text-xl font-semibold text-[#0A0D12]">Book not found.</p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => navigate('/admin/books')}
                className="rounded-full border border-[#D5D7DA] bg-white px-6 py-3 text-sm font-semibold text-[#0A0D12] hover:bg-[#F8FAFF]"
              >
                Back to Book List
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#FFFFFF] overflow-x-hidden">
      <div className="absolute inset-x-0 top-0 flex h-[64px] items-center justify-between bg-white px-4 shadow-[0_0_20px_rgba(203,202,202,0.25)] md:h-[80px] md:px-[120px]">
        <div className="flex items-center gap-3">
          <div className="h-[42px] w-[42px] overflow-hidden rounded-full bg-[#1C65DA]">
            <img src={BookyLogo} alt="Booky logo" className="h-full w-full object-cover" />
          </div>
          <span className="font-['Quicksand'] text-[32px] font-bold leading-[42px] text-[#0A0D12]">
            Booky
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex h-[48px] w-[48px] items-center justify-center rounded-full bg-[#E9EAEB]">
            <span className="block h-[24px] w-[24px] rounded-full border-2 border-[#0A0D12]" />
          </span>
          <span className="font-['Quicksand'] text-[18px] font-semibold leading-[32px] text-[#0A0D12]">
            John Doe
          </span>
          <span className="h-[24px] w-[24px] rounded-full border border-[#0A0D12]" />
        </div>
      </div>

      <div className="mx-auto flex w-full flex-col gap-[48px] px-4 pt-[64px] pb-[16px] md:px-[120px] md:pt-[80px]">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-[48px]">
          <div className="flex w-full max-w-[217px] items-center gap-[12px] whitespace-nowrap">
            <button
              type="button"
              onClick={() => navigate('/admin/books')}
              className="inline-flex h-[32px] w-[32px] items-center justify-center rounded-full bg-transparent"
            >
              <img src={ArrowIcon} alt="Back" className="h-[24px] w-[24px]" />
            </button>
            <span className="font-['Quicksand'] text-[28px] font-bold leading-[38px] text-[#0A0D12]">
              Preview Book
            </span>
          </div>

          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-[36px] md:flex-row md:h-[498px]">
            <div className="flex h-[498px] w-[337px] items-center justify-center rounded-[16px] bg-[#E9EAEB] p-2">
              <img
                src={book.cover || ''}
                alt={book.title}
                className="h-[482px] w-[321px] object-cover"
              />
            </div>

            <div className="flex w-full flex-col gap-8 md:w-[827px]">
              <div className="flex items-center gap-4">
                <span className="inline-flex h-[28px] items-center rounded border border-[#D5D7DA] px-3 text-[14px] font-bold text-[#0A0D12]">
                  {book.category || 'Uncategorized'}
                </span>
              </div>

              <div className="space-y-2">
                <h1 className="font-['Quicksand'] text-[28px] font-bold leading-[38px] text-[#0A0D12]">
                  {book.title}
                </h1>
                <p className="font-['Quicksand'] text-[16px] font-semibold leading-[30px] text-[#414651]">
                  {book.author}
                </p>
                <div className="flex items-center gap-2 text-[16px] font-bold text-[#181D27]">
                  <img src={StarIcon} alt="Star" className="h-6 w-6" />
                  <span>{typeof book.rating === 'number' ? book.rating.toFixed(1) : '-'}</span>
                </div>
              </div>

              <div className="flex gap-6 border-t border-[#D5D7DA] pt-6">
                <div className="flex w-[102px] flex-col gap-1">
                  <span className="font-['Quicksand'] text-[24px] font-bold text-[#0A0D12]">
                    {book.stock ?? 0}
                  </span>
                  <span className="font-['Quicksand'] text-[16px] font-medium text-[#0A0D12]">
                    Stock
                  </span>
                </div>
                <div className="h-full w-px bg-[#D5D7DA]" />
                <div className="flex w-[102px] flex-col gap-1">
                  <span className="font-['Quicksand'] text-[24px] font-bold text-[#0A0D12]">
                    {typeof book.rating === 'number' ? book.rating.toFixed(1) : '-'}
                  </span>
                  <span className="font-['Quicksand'] text-[16px] font-medium text-[#0A0D12]">
                    Rating
                  </span>
                </div>
                <div className="h-full w-px bg-[#D5D7DA]" />
                <div className="flex w-[102px] flex-col gap-1">
                  <span className="font-['Quicksand'] text-[24px] font-bold text-[#0A0D12]">
                    {reviewCount}
                  </span>
                  <span className="font-['Quicksand'] text-[16px] font-medium text-[#0A0D12]">
                    Reviews
                  </span>
                </div>
              </div>

              <div className="border-t border-[#D5D7DA] pt-6">
                <h2 className="font-['Quicksand'] text-[20px] font-bold leading-[34px] text-[#0A0D12]">
                  Description
                </h2>
                <p className="mt-2 max-w-[827px] font-['Quicksand'] text-[16px] leading-[30px] text-[#0A0D12]">
                  {book.description || 'No description available for this book.'}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button className="h-[48px] w-[200px] rounded-full border border-[#D5D7DA] bg-white text-[16px] font-bold text-[#0A0D12]">
                  Add to Cart
                </button>
                <button className="h-[48px] w-[200px] rounded-full bg-[#1C65DA] text-[16px] font-bold text-white">
                  Borrow Book
                </button>
                <button className="flex h-[48px] w-[48px] items-center justify-center rounded-full border border-[#D5D7DA] bg-white">
                  <img src={ShareIcon} alt="Share" className="h-[20px] w-[20px]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

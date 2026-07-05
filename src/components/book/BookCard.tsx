import { Book } from '../../types';
import StarIcon from '../../assets/Design System/Components/Iconify/Star.png';

interface BookCardProps {
  book: Book;
  onClick?: () => void;
  onBorrow?: () => void;
  hideBorrowButton?: boolean;
}

export function BookCard({ book, onClick, onBorrow, hideBorrowButton = false }: BookCardProps) {
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      className="book-card h-[439.12px] w-[204.75px] flex-shrink-0 overflow-hidden rounded-[12px] bg-white shadow-[0_0_20px_rgba(203,202,202,0.25)] transform transition duration-200 ease-out hover:-translate-y-1 hover:scale-105 hover:shadow-lg cursor-pointer"
    >
      <div className="book-image h-[307.12px] w-full overflow-hidden rounded-t-[12px] bg-[#F6F9FF]">
        <img
          src={book.cover}
          alt={book.title}
          className="h-full w-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://via.placeholder.com/224x336?text=' + encodeURIComponent(book.title);
          }}
        />
      </div>
      <div className="book-card-content flex h-[132px] flex-col justify-between gap-1.5 p-4">
        <div>
          <h3 className="book-name w-[192px] truncate text-[18px] font-bold leading-[32px] tracking-[-0.03em] text-[#181D27]">
            {book.title}
          </h3>
          <p className="book-author text-[16px] font-medium leading-[30px] tracking-[-0.03em] text-[#414651]">
            {book.author}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <img src={StarIcon} alt="Star" className="h-6 w-6" />
            <span className="book-rating text-[16px] font-semibold leading-[30px] text-[#181D27]">
              {typeof book.rating === 'number' ? book.rating.toFixed(1) : 'N/A'}
            </span>
          </div>
          {!hideBorrowButton && onBorrow ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onBorrow();
              }}
              className="borrow-button rounded-full bg-[#1C65DA] px-3 py-1 text-sm font-semibold text-white transition hover:bg-[#1550B5]"
            >
              Borrow
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

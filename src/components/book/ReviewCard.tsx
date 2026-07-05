import { Book, Review } from '../../types';
import StarIcon from '../../assets/Design System/Components/Iconify/Star.png';
import StarReviewEmptyIcon from '../../assets/Design System/Components/Iconify/StarReview-empty.png';
import JohnDoeImage from '../../assets/Design System/Components/John Doe.png';

interface ReviewCardProps {
  review: Review & { book?: Book; avatar?: string; userName?: string };
  variant?: 'default' | 'profile';
  onDelete?: () => void;
}

export function ReviewCard({ review, variant = 'default', onDelete }: ReviewCardProps) {
  const createdAt = new Date(review.createdAt);
  const avatarSrc = review.avatar ?? JohnDoeImage;
  const userName = review.userName ?? 'Anonymous';
  const isProfile = variant === 'profile';

  if (isProfile) {
    const normalizeText = (value: unknown, fallback: string) => {
      if (typeof value === 'string' || typeof value === 'number') {
        return String(value);
      }
      if (typeof value === 'object' && value !== null) {
        return (
          'name' in value && typeof (value as any).name === 'string'
            ? (value as any).name
            : 'title' in value && typeof (value as any).title === 'string'
              ? (value as any).title
              : fallback
        ) as string;
      }
      return fallback;
    };

    const bookCover = normalizeText(review.book?.cover, JohnDoeImage);
    const bookCategory = normalizeText(review.book?.category, 'Category');
    const bookTitle = normalizeText(review.book?.title, 'Book Name');
    const bookAuthor = normalizeText(review.book?.author, 'Author name');

    return (
      <div className="w-full rounded-[16px] bg-white p-5 shadow-[0_0_20px_rgba(203,202,202,0.25)]">
        <div className="flex flex-col gap-5">
          <p className="text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]">
            {`${createdAt.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}, ${createdAt.toLocaleTimeString('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
            })}`}
          </p>

          <div className="h-px w-full bg-[#D5D7DA]" />

          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="flex items-start gap-4">
              <img
                src={bookCover}
                alt={bookTitle}
                className="h-[138px] w-[92px] rounded object-cover"
              />
              <div className="flex flex-col gap-4">
                <div className="inline-flex items-center justify-center rounded-[6px] border border-[#D5D7DA] px-2.5 py-1 text-[14px] font-bold text-[#0A0D12]">
                  {bookCategory}
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-[20px] font-bold leading-[34px] tracking-[-0.02em] text-[#0A0D12]">
                    {bookTitle}
                  </p>
                  <p className="text-[16px] font-medium leading-[30px] tracking-[-0.03em] text-[#414651]">
                    {bookAuthor}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="h-px w-full bg-[#D5D7DA]" />

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <img
                  key={i}
                  src={i < review.rating ? StarIcon : StarReviewEmptyIcon}
                  alt={i < review.rating ? 'Filled star' : 'Empty star'}
                  className="h-[24px] w-[24px] object-contain"
                />
              ))}
            </div>

            <p className="text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]">
              {review.comment}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[204px] rounded-[16px] bg-white p-4 shadow-[0_0_20px_rgba(203,202,202,0.25)]">
      <div className="flex h-full flex-col justify-between gap-4">
        <div className="flex items-start gap-3">
          <img
            src={avatarSrc}
            alt={userName}
            className="h-[64px] w-[64px] rounded-full object-cover"
          />
          <div className="flex flex-col gap-1">
            <p className="text-[18px] font-bold leading-[32px] tracking-[-0.02em] text-[#0A0D12]">
              {userName}
            </p>
            <p className="text-[16px] font-medium leading-[30px] tracking-[-0.03em] text-[#0A0D12]">
              {`${createdAt.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })}, ${createdAt.toLocaleTimeString('en-GB', {
                hour: '2-digit',
                minute: '2-digit',
              })}`}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <img
                key={i}
                src={i < review.rating ? StarIcon : StarReviewEmptyIcon}
                alt={i < review.rating ? 'Filled star' : 'Empty star'}
                className="h-[24px] w-[24px] object-contain"
              />
            ))}
          </div>

          <p className="text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]">
            {review.comment}
          </p>
        </div>

        {onDelete ? (
          <button onClick={onDelete} className="text-sm text-red-500 hover:text-red-700">
            Delete
          </button>
        ) : null}
      </div>
    </div>
  );
}

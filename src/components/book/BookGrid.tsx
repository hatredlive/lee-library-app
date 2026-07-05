import { Book } from '../../types';
import { BookCard } from './BookCard';
import { motion, AnimatePresence } from 'framer-motion';

interface BookGridProps {
  books: Book[];
  isLoading?: boolean;
  onBookClick?: (book: Book) => void;
  onBorrow?: (book: Book) => void;
  columns?: 2 | 3 | 4 | 5;
  hideBorrowButton?: boolean;
}

export function BookGrid({
  books,
  isLoading = false,
  onBookClick,
  onBorrow,
  columns = 5,
  hideBorrowButton = false,
}: BookGridProps) {
  const columnClasses = {
    2: 'sm:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'lg:grid-cols-4',
    5: 'xl:grid-cols-5',
  };

  if (isLoading) {
    return (
      <div className={`grid gap-[20px] sm:grid-cols-1 ${columnClasses[columns]}`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="h-[439.12px] w-[204.75px] rounded-lg bg-gray-200 animate-pulse"
          ></div>
        ))}
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-lg text-gray-600">No books found</p>
      </div>
    );
  }

  return (
    <motion.div
      className={`grid gap-[20px] sm:grid-cols-1 ${columnClasses[columns]}`}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.08,
            delayChildren: 0.1,
          },
        },
      }}
    >
      <AnimatePresence mode="popLayout">
        {books.map((book) => (
          <motion.div
            key={book.id}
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
            exit={{ opacity: 0, y: -20 }}
          >
            <BookCard
              book={book}
              onClick={() => onBookClick?.(book)}
              onBorrow={() => onBorrow?.(book)}
              hideBorrowButton={hideBorrowButton}
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

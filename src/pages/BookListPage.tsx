import { useNavigate } from 'react-router-dom';
import { Book } from '../types';
import { useBooks, useBorrowBook } from '../hooks/useAPI';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { setSearchQuery, setSelectedCategory } from '../store/slices/uiSlice';
import { BookGrid, BookFilter } from '../components/book';
import { Loading } from '../components/ui';

export default function BookListPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector((state) => state.ui.searchQuery);
  const selectedCategory = useAppSelector((state) => state.ui.selectedCategory);

  const mapCategory = (raw?: string | null) => {
    if (!raw) return undefined;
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

  const { data: books = [], isLoading } = useBooks({
    category: selectedCategory ? mapCategory(selectedCategory) : undefined,
    search: searchQuery,
  });

  const borrowMutation = useBorrowBook();

  const categories = ['Fiction', 'Non-fiction', 'Self-Improve', 'Finance', 'Science', 'Education'];

  const handleBorrow = (book: Book) => {
    borrowMutation.mutate(book.id, {
      onSuccess: () => {
        alert(`Successfully borrowed "${book.title}"!`);
      },
      onError: () => {
        alert('Failed to borrow book. Please try again.');
      },
    });
  };

  if (isLoading && books.length === 0) {
    return <Loading fullPage text="Loading books..." />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-8 text-4xl font-bold">📚 Available Books</h1>

      <BookFilter
        categories={categories}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        onCategoryChange={(category) => dispatch(setSelectedCategory(category))}
        onSearchChange={(query) => dispatch(setSearchQuery(query))}
      />

      <BookGrid
        books={books}
        isLoading={isLoading}
        onBookClick={(book) => navigate(`/books/${book.id}`)}
        onBorrow={handleBorrow}
        columns={4}
      />
    </div>
  );
}

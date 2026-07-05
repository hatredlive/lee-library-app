import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  booksAPI,
  categoriesAPI,
  loansAPI,
  reviewsAPI,
  usersAPI,
  authAPI,
  profileAPI,
} from '../services/api';
import { Book, Review, User, Category } from '../types';

// Helpers to generate mock data when backend returns empty
function randomInt(max: number) {
  return Math.floor(Math.random() * max);
}

function generateRandomName() {
  const first = ['Ari', 'Bima', 'Citra', 'Dewi', 'Eka', 'Fajar', 'Gita', 'Hadi', 'Indra', 'Jaya'];
  const last = [
    'Putra',
    'Sari',
    'Wibowo',
    'Kurniawan',
    'Nugroho',
    'Santoso',
    'Prabowo',
    'Haryanto',
    'Saputra',
    'Wijaya',
  ];
  return `${first[randomInt(first.length)]} ${last[randomInt(last.length)]}`;
}

function generateRandomEmail(name?: string) {
  if (!name) name = `user${randomInt(10000)}`;
  const local = name.toLowerCase().replace(/[^a-z0-9]/g, '.') + randomInt(9999);
  return `${local}@gmail.com`;
}

function generateRandomPhone() {
  const prefix = ['082', '083', '085', '086', '087', '088', '089'];
  const chosen = prefix[randomInt(prefix.length)];
  const middle = String(randomInt(9999)).padStart(4, '0');
  const end = String(randomInt(99999)).padStart(5, '0');
  return `${chosen}${middle}${end}`;
}

function generateRandomCreatedAt() {
  const now = new Date();
  const daysAgo = randomInt(60);
  const hoursAgo = randomInt(24);
  const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000 - hoursAgo * 60 * 60 * 1000);
  return date.toISOString();
}

const categoryAliases: Record<string, string> = {
  fiction: 'Fiction',
  'science & technology': 'Science',
  science: 'Science',
  'non-fiction': 'Non-fiction',
  'non fiction': 'Non-fiction',
  'self-improvement': 'Self-Improve',
  'self improve': 'Self-Improve',
  'self-improve': 'Self-Improve',
  finance: 'Finance',
  'finance & business': 'Finance',
  education: 'Education',
  'education & reference': 'Education',
  religious: 'Education',
  lifestyle: 'Education',
};

const authorCorrections: Record<string, string> = {
  'other half of me': 'Elsa Puspita',
  'kapan pindah rumah': 'Anieta Pandiati',
  "don't make me think, revisited": 'Steve Krug',
  "don't make me think": 'Steve Krug',
  "harry potter and the sorcerer's stone": 'J.K. Rowling',
  'clean code: a handbook of agile software craftsmanship': 'Robert C. Martin',
  'atomic habits': 'James Clear',
  'the hobbit': 'J.R.R. Tolkien',
  'the alchemist': 'Paulo Coelho',
};

function normalizeCategory(value?: string | null): string {
  if (!value) return '';

  const normalized = String(value).trim().toLowerCase();
  return categoryAliases[normalized] ?? String(value).trim();
}

function normalizeBook(book: any): Book {
  const reviewsValue = book.reviews ?? book.reviewCount;
  const reviewsCount = Array.isArray(reviewsValue)
    ? reviewsValue.length
    : typeof reviewsValue === 'number'
      ? reviewsValue
      : 0;

  let author =
    typeof book.author === 'object' && book.author !== null
      ? (book.author.name ?? '')
      : (book.author ?? '');

  const titleKey = String(book.title ?? '')
    .trim()
    .toLowerCase();
  if (authorCorrections[titleKey]) {
    author = authorCorrections[titleKey];
  }

  const category =
    typeof book.category === 'object' && book.category !== null
      ? (book.category.name ?? '')
      : (book.category ?? '');

  return {
    ...book,
    id: String(book.id),
    cover: book.cover ?? book.coverImage ?? '',
    author,
    category: normalizeCategory(category),
    reviews: reviewsCount,
  };
}

// Generate simple mock books when backend is unavailable
export function generateMockBooks(count = 8) {
  const sampleTitles = [
    'The Little Things',
    'Design Patterns Unlocked',
    'Deep Work',
    'Journey to the Center',
    'Atomic Habits',
    'Clean Code',
    'The Pragmatic Programmer',
    'Learning React',
    'The Alchemist',
  ];
  const sampleCategories = [
    'Fiction',
    'Non-fiction',
    'Self-Improve',
    'Finance',
    'Science',
    'Education',
  ];
  const sampleAuthors = ['Ari Putra', 'Bima Sari', 'Citra Dewi', 'Eka Gita', 'Hadi Indra'];

  return Array.from({ length: count }).map((_, i) => {
    const title = sampleTitles[i % sampleTitles.length] + (i > 0 ? ` (${i + 1})` : '');
    const category = sampleCategories[i % sampleCategories.length];
    const author = sampleAuthors[i % sampleAuthors.length];
    return {
      id: `gen-book-${i + 1}`,
      title,
      author,
      category,
      description: `Mock description for ${title}`,
      stock: Math.floor(Math.random() * 20),
      rating: +(Math.random() * 5).toFixed(1),
      publishedDate: new Date(Date.now() - i * 86400000 * 30).toISOString().split('T')[0],
      cover: '',
      reviews: Math.floor(Math.random() * 50),
    } as any;
  });
}

function normalizeLoan(loan: any) {
  return {
    ...loan,
    borrowDate: loan.borrowDate ?? loan.borrowedAt ?? loan.borrowed_at,
    dueDate: loan.dueDate ?? loan.dueAt ?? loan.due_at,
    returnDate: loan.returnDate ?? loan.returnedAt ?? loan.returned_at,
    book: loan.book ? normalizeBook(loan.book) : loan.book,
  };
}

// Books queries
export function useBooks(params?: any) {
  return useQuery<Book[]>({
    queryKey: ['books', params],
    queryFn: async () => {
      try {
        const res = await booksAPI.getBooks(params);
        const books = res?.data?.data?.books ?? [];
        if (!Array.isArray(books) || books.length === 0) {
          // if backend returns empty array, still provide a small mock so admin page is usable
          return generateMockBooks(params?.limit ?? 8).map(normalizeBook);
        }
        return books.map(normalizeBook);
      } catch (err) {
        // On error, return generated mock data so UI remains usable during local dev
        // eslint-disable-next-line no-console
        console.warn('useBooks: API request failed, returning mock books', err);
        return generateMockBooks(params?.limit ?? 8).map(normalizeBook);
      }
    },
  });
}

// Admin-specific books hook. Uses admin endpoint when available.

export function useBook(id: string) {
  return useQuery<Book>({
    queryKey: ['book', id],
    queryFn: () => booksAPI.getBook(id).then((res) => normalizeBook(res.data.data)),
    enabled: !!id,
  });
}

export function useCategories() {
  return useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await categoriesAPI.getCategories();
      const payload = res.data ?? res;
      if (Array.isArray(payload)) return payload;
      if (Array.isArray((payload as any).data)) return (payload as any).data;
      return [];
    },
  });
}

export function useUpdateBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bookId, payload }: { bookId: string; payload: Partial<Book> }) =>
      booksAPI.updateBook(bookId, payload),
    onSuccess: (response, variables) => {
      const updatedBook = response.data?.data ?? response.data;
      queryClient.setQueryData(['book', variables.bookId], updatedBook);
      queryClient.invalidateQueries({ queryKey: ['books'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['book'], exact: false });
    },
  });
}

export function useCreateBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Book>) => booksAPI.createBook(payload),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      queryClient.invalidateQueries({ queryKey: ['book'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      queryClient.invalidateQueries({ queryKey: ['admin/books'] });
      const createdBook = response.data?.data ?? response.data;
      if (createdBook?.id) {
        queryClient.setQueryData(['book', createdBook.id], createdBook);
      }
    },
  });
}

export function useDeleteBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookId: string) => booksAPI.deleteBook(bookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
  });
}

// Loans queries
export function useLoans() {
  return useQuery({
    queryKey: ['loans'],
    queryFn: () =>
      loansAPI.getLoans().then((res: any) => {
        const payload = res?.data ?? res;
        let loans = [] as any[];

        if (Array.isArray(payload)) loans = payload;
        else if (Array.isArray(payload?.data)) loans = payload.data;
        else if (Array.isArray(payload?.loans)) loans = payload.loans;
        else if (Array.isArray(payload?.data?.loans)) loans = payload.data.loans;

        const normalized = loans.map(normalizeLoan);

        // Ensure borrower exists for display — generate random borrower if missing
        return normalized.map((loan, idx) => {
          if (!loan.borrower || !loan.borrower.name) {
            const name = generateRandomName();
            return {
              ...loan,
              borrower: {
                id: `gen-b-${idx + 1}`,
                name,
                email: generateRandomEmail(name),
              },
            };
          }
          return loan;
        });
      }),
  });
}

export function useUsers() {
  return useQuery<User[]>({
    queryKey: ['users'],
    queryFn: () =>
      usersAPI
        .getUsers()
        .then((res: any) => {
          const payload = res?.data ?? res;
          let users = [] as any[];

          if (Array.isArray(payload)) users = payload;
          else if (Array.isArray(payload?.data)) users = payload.data;
          else if (Array.isArray(payload?.users)) users = payload.users;

          // If backend returns empty, generate mock users including requested email
          if (!users || users.length === 0) {
            const generated: any[] = [];
            generated.push({
              id: 'gen-1',
              name: 'Hwa Dong',
              email: 'hwadong1304@gmail.com',
              username: 'hwadong1304',
              phone: '081297202414',
              role: 'Admin',
              createdAt: new Date(2026, 6, 4, 14, 0).toISOString(),
            });

            for (let i = 0; i < 9; i++) {
              const name = generateRandomName();
              generated.push({
                id: `gen-${i + 2}`,
                name,
                email: generateRandomEmail(name),
                username: name.toLowerCase().replace(/\s+/g, '.') + randomInt(999),
                phone: generateRandomPhone(),
                role: i % 4 === 0 ? 'Admin' : 'User',
                createdAt: generateRandomCreatedAt(),
              });
            }

            return generated as User[];
          }

          return users;
        })
        .catch(() => {
          // If API fails, return mock data as fallback
          const generated: any[] = [];
          generated.push({
            id: 'gen-1',
            name: 'Hwa Dong',
            email: 'hwadong1304@gmail.com',
            username: 'hwadong1304',
            phone: '081297202414',
            role: 'Admin',
            createdAt: new Date(2026, 6, 4, 14, 0).toISOString(),
          });

          for (let i = 0; i < 9; i++) {
            const name = generateRandomName();
            generated.push({
              id: `gen-${i + 2}`,
              name,
              email: generateRandomEmail(name),
              username: name.toLowerCase().replace(/\s+/g, '.') + randomInt(999),
              phone: generateRandomPhone(),
              role: i % 4 === 0 ? 'Admin' : 'User',
              createdAt: generateRandomCreatedAt(),
            });
          }

          return generated as User[];
        }),
  });
}

export function useBorrowBook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookId: string) => loansAPI.borrowBook(bookId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loans'] });
    },
  });
}

export function useBorrowCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      itemIds,
      borrowDate,
      duration,
    }: {
      itemIds: string[];
      borrowDate: string;
      duration: number;
    }) => loansAPI.borrowFromCart(itemIds, borrowDate, duration),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loans'] });
    },
  });
}

export function useBorrowBooks() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookIds: string[]) =>
      Promise.all(bookIds.map((bookId) => loansAPI.borrowBook(bookId))),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loans'] });
    },
  });
}

export function useReturnBook() {
  return useMutation({
    mutationFn: (loanId: string) => loansAPI.returnBook(loanId),
  });
}

// Reviews mutations
export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      bookId,
      rating,
      comment,
    }: {
      bookId: string;
      rating: number;
      comment: string;
    }) => {
      console.log('===== MUTATION CALLED =====');
      console.log('Received bookId:', bookId, 'Type:', typeof bookId);
      console.log('Received rating:', rating, 'Type:', typeof rating);
      console.log('Received comment:', comment, 'Type:', typeof comment);

      try {
        const result = await reviewsAPI.createReview(bookId, { star: rating, comment });
        console.log('✅ API call succeeded!', result);
        return result;
      } catch (err: any) {
        console.log('❌ API call failed!');
        console.log('Error status:', err.response?.status);
        console.log('Error statusText:', err.response?.statusText);
        console.log('Error data:', err.response?.data);
        console.log('Error message:', err.message);
        console.log('Full error:', JSON.stringify(err.response, null, 2));
        throw err;
      }
    },
    onSuccess: (_data, variables) => {
      console.log('✅ Review mutation succeeded!');
      queryClient.invalidateQueries({ queryKey: ['bookReviews', variables.bookId] });
      queryClient.invalidateQueries({ queryKey: ['myReviews'] });
    },
    onError: (error: any) => {
      console.log('❌ Review mutation error in onError handler');
      console.log('Error details:', error);
      console.log('Response data:', error.response?.data);
    },
  });
}

function normalizeReview(review: any): Review {
  return {
    ...review,
    id: String(review.id),
    bookId: String(review.bookId),
    rating: typeof review.rating === 'number' ? review.rating : (review.star ?? 0),
    book: review.book ? normalizeBook(review.book) : undefined,
  };
}

function extractReviews(payload: any): any[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.reviews)) return payload.reviews;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.reviews)) return payload.data.reviews;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

export function useBookReviews(bookId: string) {
  return useQuery<Review[]>({
    queryKey: ['bookReviews', bookId],
    queryFn: async () => {
      const res: any = await reviewsAPI.getReviews(bookId);
      const payload = res?.data ?? res;
      return extractReviews(payload).map(normalizeReview);
    },
    enabled: !!bookId,
    staleTime: 1000 * 60 * 2,
  });
}

export function useMyReviews() {
  return useQuery<Review[]>({
    queryKey: ['myReviews'],
    queryFn: async () => {
      const res: any = await reviewsAPI.getMyReviews();
      const payload = res?.data ?? res;
      return extractReviews(payload).map(normalizeReview);
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useDeleteReview() {
  return useMutation({
    mutationFn: (reviewId: string) => reviewsAPI.deleteReview(reviewId),
  });
}

// Auth mutations
export function useLogin() {
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authAPI.login(email, password),
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (data: { name: string; email: string; password: string; phone?: string }) =>
      authAPI.register(data),
  });
}

// Profile queries
function normalizeProfileResponse(profile: any) {
  if (!profile) return profile;
  const normalizedUser = profile.user ?? profile;
  return {
    ...profile,
    user: normalizedUser,
    name: profile.name ?? normalizedUser.name,
    email: profile.email ?? normalizedUser.email,
    phone: profile.phone ?? normalizedUser.phone,
    avatar: profile.avatar ?? normalizedUser.avatar,
  };
}

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: () => profileAPI.getProfile().then((res) => normalizeProfileResponse(res.data ?? res)),
  });
}

export function useUpdateProfile() {
  return useMutation({
    mutationFn: (data: any) => profileAPI.updateProfile(data),
  });
}

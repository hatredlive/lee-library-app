import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loading } from '../components/ui';
import { useBook, useCategories, useUpdateBook } from '../hooks/useAPI';
import ArrowIcon from '../assets/Design System/Components/Iconify/Arrow.png';
import UploadCloudIcon from '../assets/Design System/Components/Iconify/upload-cloud-02.png';
import ChevronIcon from '../assets/Design System/Components/Iconify/chevron-down.png';
import InputField from '../components/ui/InputField';

export default function AdminBookEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { data: book, isLoading, isError } = useBook(id ?? '');
  const updateBook = useUpdateBook();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('');
  const [stock, setStock] = useState(0);
  const [description, setDescription] = useState('');
  const [coverPreview, setCoverPreview] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const { data: categories = [] } = useCategories();

  useEffect(() => {
    if (book) {
      setTitle(book.title || '');
      setAuthor(book.author || '');
      setCategory(book.category || '');
      setStock(book.stock ?? 0);
      setDescription(book.description || '');
      setCoverPreview(book.cover || '');
    }
  }, [book]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCoverFile(file);
    setCoverPreview(url);
  };

  const normalizedCategories = useMemo(() => {
    if (!categories || categories.length === 0) {
      return [
        { id: 1, name: 'Fiction' },
        { id: 2, name: 'Non-fiction' },
        { id: 3, name: 'Self-Improve' },
        { id: 4, name: 'Finance' },
        { id: 5, name: 'Science' },
        { id: 6, name: 'Education' },
      ];
    }

    return categories.map((item, index) => ({
      id: typeof item === 'object' && item?.id != null ? item.id : index + 1,
      name: typeof item === 'object' ? (item.name ?? String(item)) : String(item),
    }));
  }, [categories]);

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!book?.id) return;

    const selectedCategory = normalizedCategories.find((item) => item.name === category);
    const categoryId = selectedCategory ? selectedCategory.id : book.categoryId;

    if (coverFile) {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('authorName', author);
      formData.append('description', description);
      formData.append('categoryId', String(categoryId));
      formData.append('totalCopies', String(stock));
      formData.append('availableCopies', String(stock));
      formData.append('isbn', book.isbn ?? `ISBN-${Date.now()}`);
      formData.append('coverImage', coverFile);
      updateBook.mutate(
        { bookId: book.id, payload: formData as any },
        {
          onSuccess: () => {
            navigate('/admin/books');
          },
        }
      );
      return;
    }

    const payload = {
      title,
      authorName: author,
      description,
      totalCopies: stock,
      availableCopies: stock,
      authorId: book.authorId,
      categoryId,
      isbn: book.isbn,
      publishedYear: book.publishedYear,
    } as const;

    updateBook.mutate(
      {
        bookId: book.id,
        payload,
      },
      {
        onSuccess: () => {
          navigate('/admin/books');
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8FAFF]">
        <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-[1440px] items-center justify-center px-4 py-[80px]">
          <div className="w-full rounded-[24px] bg-white p-8 shadow-[0_0_20px_rgba(203,202,202,0.15)]">
            <Loading text="Loading book data..." />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !book) {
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
    <div className="min-h-screen bg-[#FFFFFF]">
      <div className="mx-auto mt-[128px] w-full max-w-[529px] px-4 pb-[80px]">
        <div className="flex items-center gap-[12px]" style={{ width: 155, height: 36 }}>
          <button
            type="button"
            onClick={() => navigate('/admin/books')}
            className="inline-flex h-[32px] w-[32px] items-center justify-center bg-transparent"
          >
            <img src={ArrowIcon} alt="Back" className="h-[24px] w-[24px]" />
          </button>
          <span className="font-['Quicksand'] text-[24px] font-bold leading-[36px] text-[#0A0D12]">
            Edit Book
          </span>
        </div>

        <form onSubmit={handleSave} className="mt-[16px] flex flex-col gap-[16px]">
          <InputField
            label="Title"
            placeholder="Enter book title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            name="title"
          />

          <InputField
            label="Author"
            placeholder="Enter author name"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            name="author"
          />

          <div className="flex flex-col gap-2">
            <label className="font-['Quicksand'] text-[14px] font-bold leading-[28px] text-[#0A0D12]">
              Category
            </label>
            <div className="relative">
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="h-[48px] w-full rounded-[12px] border border-[#D5D7DA] bg-white px-4 pr-11 text-[16px] font-normal text-[#0A0D12] outline-none appearance-none"
              >
                <option value="">Select category</option>
                {normalizedCategories.map((categoryOption) => (
                  <option key={categoryOption.id} value={categoryOption.name}>
                    {categoryOption.name}
                  </option>
                ))}
              </select>
              <img
                src={ChevronIcon}
                alt="Chevron"
                className="pointer-events-none absolute right-4 top-1/2 h-[16px] w-[16px] -translate-y-1/2"
              />
            </div>
          </div>

          <InputField
            label="Number of Stock"
            placeholder="Enter stock count"
            value={String(stock)}
            onChange={(event) => setStock(Number(event.target.value))}
            name="stock"
            type="number"
          />

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 8,
              width: '100%',
            }}
          >
            <label className="font-['Quicksand'] text-[14px] font-bold leading-[28px] text-[#0A0D12]">
              Description
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full rounded-[12px] border border-[#D5D7DA] bg-white px-4 py-3 text-[14px] font-normal text-[#0A0D12] outline-none"
              placeholder="Enter book description"
              style={{ minHeight: 101, resize: 'vertical' }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px 24px',
              gap: 4,
              width: '100%',
              maxWidth: '529px',
              height: '262px',
              background: '#FFFFFF',
              border: '1px dashed #D5D7DA',
              borderRadius: '12px',
              cursor: 'pointer',
            }}
            onClick={() => fileInputRef.current?.click()}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                width: '100%',
                maxWidth: '481px',
                height: '230px',
              }}
            >
              <div
                style={{
                  width: '92px',
                  height: '138px',
                  overflow: 'hidden',
                  borderRadius: '12px',
                  background: '#F8FAFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {coverPreview ? (
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img src={UploadCloudIcon} alt="Upload" className="h-[20px] w-[20px]" />
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  width: '481px',
                  textAlign: 'center',
                }}
              >
                <span className="text-[16px] font-semibold text-[#0A0D12]">Click to upload</span>
                <span className="text-[14px] font-medium text-[#535862]">
                  PNG or JPG (max. 5mb)
                </span>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <button
            type="submit"
            disabled={updateBook.status === 'pending'}
            className="h-[48px] w-full max-w-[529px] rounded-full bg-[#1C65DA] text-[16px] font-bold text-white transition-opacity duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {updateBook.status === 'pending' ? 'Saving...' : 'Save'}
          </button>
        </form>
      </div>
    </div>
  );
}

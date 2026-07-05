import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../hooks/useRedux';
import { showToast } from '../store/slices/toastSlice';
import { useCategories, useCreateBook } from '../hooks/useAPI';
import InputField from '../components/ui/InputField';
import UploadCloudIcon from '../assets/Design System/Components/Iconify/upload-cloud-02.png';
import ChevronIcon from '../assets/Design System/Components/Iconify/chevron-down.png';

export default function AdminBookAddPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dispatch = useAppDispatch();
  const createBook = useCreateBook();
  const { data: categories = [] } = useCategories();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [coverPreview, setCoverPreview] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [isCoverLoading, setIsCoverLoading] = useState(false);
  const [errors, setErrors] = useState<{
    title?: string;
    author?: string;
    category?: string;
    stock?: string;
    description?: string;
    cover?: string;
  }>({});

  const validate = () => {
    const newErrors: typeof errors = {};

    if (!title.trim()) newErrors.title = 'Title is required';
    if (!author.trim()) newErrors.author = 'Author is required';
    if (!category.trim()) newErrors.category = 'Category is required';
    if (!stock.trim()) {
      newErrors.stock = 'Number of copies is required';
    } else if (!/^[0-9]+$/.test(stock.trim()) || Number(stock) <= 0) {
      newErrors.stock = 'Number of copies must be a positive number';
    }
    if (!description.trim()) newErrors.description = 'Description is required';
    if (!coverFile) newErrors.cover = 'Cover image is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setCoverFile(file);
    setIsCoverLoading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        setCoverPreview(result);
      }
      setIsCoverLoading(false);
    };
    reader.onerror = () => {
      setIsCoverLoading(false);
    };
    reader.readAsDataURL(file);

    if (errors.cover) {
      setErrors((prev) => ({ ...prev, cover: undefined }));
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!validate()) return;

    const selectedCategory = normalizedCategories.find((item) => item.name === category);
    const categoryId = selectedCategory ? String(selectedCategory.id) : '1';
    const isbnValue = title.trim()
      ? `ISBN-${title.trim().replace(/\s+/g, '-').slice(0, 20)}-${Date.now()}`
      : `ISBN-${Date.now()}`;

    const payload = new FormData();
    payload.append('title', title.trim());
    payload.append('isbn', isbnValue);
    payload.append('categoryId', categoryId);
    payload.append('authorName', author.trim());
    payload.append('description', description.trim());
    payload.append('totalCopies', Number(stock.trim()).toString());
    payload.append('availableCopies', Number(stock.trim()).toString());
    if (coverFile) {
      payload.append('coverImage', coverFile);
    }

    createBook.mutate(payload as any, {
      onSuccess: () => {
        dispatch(
          showToast({
            message: 'Book added successfully',
            type: 'success',
            duration: 3000,
          })
        );
        navigate('/admin/books');
      },
      onError: () => {
        // Removed red error toast as requested.
      },
    });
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

  return (
    <div className="min-h-screen bg-[#FFFFFF]">
      <div className="mx-auto mt-[128px] w-full max-w-[529px] px-4 pb-[80px]">
        <div className="flex items-center gap-[12px]" style={{ width: 156, height: 36 }}>
          <button
            type="button"
            onClick={() => navigate('/admin/books')}
            className="inline-flex h-[32px] w-[32px] items-center justify-center bg-transparent"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#1E1E1E"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[24px] w-[24px]"
            >
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
          </button>
          <span className="font-['Quicksand'] text-[24px] font-bold leading-[36px] text-[#0A0D12]">
            Add Book
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-[16px] flex flex-col gap-[16px]">
          <InputField
            label="Title"
            placeholder="Enter book title"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            error={errors.title}
            name="title"
          />

          <InputField
            label="Author"
            placeholder="Enter author name"
            value={author}
            onChange={(e) => {
              setAuthor(e.target.value);
              if (errors.author) setErrors((prev) => ({ ...prev, author: undefined }));
            }}
            error={errors.author}
            name="author"
          />

          <div className="flex flex-col gap-2">
            <label className="font-['Quicksand'] text-[14px] font-bold leading-[28px] text-[#0A0D12]">
              Category
            </label>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
                }}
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
            {errors.category && (
              <p className="text-[12px] font-normal text-[#EF4444]">{errors.category}</p>
            )}
          </div>

          <InputField
            label="Number of Stock"
            placeholder="Enter stock count"
            value={stock}
            onChange={(e) => {
              setStock(e.target.value);
              if (errors.stock) setErrors((prev) => ({ ...prev, stock: undefined }));
            }}
            error={errors.stock}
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
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              className="w-full rounded-[12px] border border-[#D5D7DA] bg-white px-4 py-3 text-[14px] font-normal text-[#0A0D12] outline-none"
              placeholder="Enter book description"
              style={{ minHeight: 101, resize: 'vertical' }}
            />
            {errors.description && (
              <p className="text-[12px] font-normal text-[#EF4444]">{errors.description}</p>
            )}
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

            {errors.cover && (
              <p className="text-[12px] font-normal text-[#EF4444]">{errors.cover}</p>
            )}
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
            disabled={createBook.isPending || isCoverLoading}
            className="h-[48px] w-full max-w-[529px] rounded-full bg-[#1C65DA] text-[16px] font-bold text-white transition-opacity duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {createBook.isPending ? 'Saving...' : isCoverLoading ? 'Loading cover...' : 'Save'}
          </button>
        </form>
      </div>
    </div>
  );
}

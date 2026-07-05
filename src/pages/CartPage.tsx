import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '../hooks/useRedux';
import BookyLogo from '../assets/Design System/Components/Booky.png';
import FacebookIcon from '../assets/Design System/Components/Icon Social Media/Facebook.png';
import InstagramIcon from '../assets/Design System/Components/Icon Social Media/Instagram.png';
import LinkedinIcon from '../assets/Design System/Components/Icon Social Media/Linkedin.png';
import TikTokIcon from '../assets/Design System/Components/Icon Social Media/Tiktok.png';
import CheckboxIcon from '../assets/Design System/Components/Iconify/Checkbox.png';
import CheckboxFillIcon from '../assets/Design System/Components/Iconify/Checkbox-fill.png';

export default function CartPage() {
  const navigate = useNavigate();
  const cartItems = useAppSelector((state) => state.cart.items);
  const [selectedItems, setSelectedItems] = useState<number[]>([]);

  const summaryCount = selectedItems.length;
  const summaryLabel = summaryCount === 1 ? 'Item' : 'Items';

  const handleSelectAll = () => {
    if (selectedItems.length === cartItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(cartItems.map((_, index) => index));
    }
  };

  const handleSelectItem = (index: number) => {
    setSelectedItems((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFF]">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-[48px] pb-[100px] xl:px-[120px]">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-12">
          {/* My Cart Title */}
          <div className="flex flex-col gap-4">
            <h1 className="text-[36px] font-bold leading-[44px] text-[#0A0D12]">My Cart</h1>
          </div>

          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center w-full h-[400px] gap-6">
              <p className="text-[20px] font-semibold leading-[32px] text-[#535862] text-center">
                No books added yet
              </p>
            </div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-[642px_318px]">
              {/* Left Section - Cart Items */}
              <div className="flex flex-col gap-24 lg:w-[642px]">
                {/* Select All */}
                <button type="button" onClick={handleSelectAll} className="flex items-center gap-3">
                  <img
                    src={
                      selectedItems.length === cartItems.length && cartItems.length > 0
                        ? CheckboxFillIcon
                        : CheckboxIcon
                    }
                    alt="Select all"
                    className="h-[20px] w-[20px] flex-shrink-0"
                  />
                  <span className="text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]">
                    Select All
                  </span>
                </button>

                {/* Cart Items List */}
                <div className="flex flex-col gap-6 overflow-y-auto max-h-[430px] pb-2 seamless-scrollbar">
                  {cartItems.map((item, index) => (
                    <div key={item.id}>
                      <div className="flex items-start gap-4">
                        <button
                          type="button"
                          onClick={() => handleSelectItem(index)}
                          className="mt-1"
                        >
                          <img
                            src={selectedItems.includes(index) ? CheckboxFillIcon : CheckboxIcon}
                            alt="Select item"
                            className="h-[20px] w-[20px] flex-shrink-0"
                          />
                        </button>
                        <div className="flex min-w-0 flex-1 items-center gap-4 rounded-[12px] bg-white p-4 shadow-[0_0_20px_rgba(203,202,202,0.12)]">
                          <img
                            src={item.cover}
                            alt={item.title}
                            className="h-[120px] w-[84px] flex-shrink-0 rounded-[8px] object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://via.placeholder.com/84x120?text=Book';
                            }}
                          />
                          <div className="flex min-w-0 flex-1 flex-col gap-2">
                            <div className="flex h-[28px] w-fit items-center justify-center rounded-[6px] border border-[#D5D7DA] px-[8px] text-[14px] font-bold leading-[28px] tracking-[-0.02em] text-[#0A0D12]">
                              {item.category}
                            </div>
                            <h3 className="truncate whitespace-nowrap text-[18px] font-bold leading-[32px] tracking-[-0.03em] text-[#0A0D12]">
                              {item.title}
                            </h3>
                            <p className="truncate whitespace-nowrap text-[16px] font-medium leading-[30px] tracking-[-0.03em] text-[#414651]">
                              {item.author}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="mt-6 h-px w-full bg-[#D5D7DA]" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Section - Loan Summary */}
              <div className="flex flex-col gap-6 rounded-[16px] bg-white p-6 shadow-[0_0_20px_rgba(203,202,202,0.25)]">
                <h2 className="text-[20px] font-bold leading-[34px] tracking-[-0.02em] text-[#0A0D12]">
                  Loan Summary
                </h2>

                <div className="flex items-center justify-between gap-4 text-[16px] font-medium text-[#0A0D12]">
                  <span className="font-medium">Total Book</span>
                  <span className="font-bold">
                    {summaryCount} {summaryLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate('/checkout', {
                      state: {
                        selectedItemIds: cartItems
                          .filter((_, index) => selectedItems.includes(index))
                          .map((item) => item.id),
                      },
                    })
                  }
                  disabled={selectedItems.length === 0}
                  className={`h-[48px] rounded-full px-6 text-[16px] font-bold leading-[30px] tracking-[-0.02em] transform transition duration-200 ease-out ${
                    selectedItems.length > 0
                      ? 'bg-[#1C65DA] text-white hover:opacity-90 hover:-translate-y-1 hover:shadow-md'
                      : 'cursor-not-allowed bg-[#A4A7AE] text-white'
                  }`}
                >
                  Borrow Book
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="mt-[116px] border-t border-[#D5D7DA] bg-white">
        <div className="mx-auto flex max-w-[1140px] flex-col items-center justify-center gap-[40px] px-4 py-[80px] xl:px-0">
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

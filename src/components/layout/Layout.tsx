import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { logout } from '../../store/slices/authSlice';
import { setSearchQuery, setSelectedCategory } from '../../store/slices/uiSlice';
import BookyLogo from '../../assets/Design System/Components/Booky.png';
import MobileBookyLogo from '../../assets/Design System/Components/Mobile Booky.png';
import BagIcon from '../../assets/Design System/Components/Iconify/Bag.png';
import SearchIcon from '../../assets/Design System/Components/Iconify/Search.png';
import SearchMobileIcon from '../../assets/Design System/Components/Iconify/Search Mobile.png';
import ChevronIcon from '../../assets/Design System/Components/Iconify/chevron-down.png';
import MenuIcon from '../../assets/Design System/Components/Iconify/menu.png';
import CloseIcon from '../../assets/Design System/Components/Iconify/x-close.png';
import JohnDoeImage from '../../assets/Design System/Components/John Doe.png';

export default function Layout() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const searchQuery = useAppSelector((state) => state.ui.searchQuery);
  const cartItems = useAppSelector((state) => state.cart.items);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLogoutMenuOpen, setIsLogoutMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchQuery);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);
  const logoutMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedQuery = searchInput.trim();
    dispatch(setSearchQuery(trimmedQuery));
    dispatch(setSelectedCategory(null));

    if (trimmedQuery) {
      navigate(`/category?search=${encodeURIComponent(trimmedQuery)}`);
    } else {
      navigate('/category');
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    setIsMenuOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const targetNode = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(targetNode) &&
        !(mobileMenuRef.current && mobileMenuRef.current.contains(targetNode))
      ) {
        setIsMenuOpen(false);
      }
      if (logoutMenuRef.current && !logoutMenuRef.current.contains(targetNode)) {
        setIsLogoutMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // In development, ensure app starts logged out on full page load
  useEffect(() => {
    try {
      // Only perform auto-clear when explicitly enabled via env var in dev
      // Set VITE_CLEAR_ON_START=true in .env to enable automatic logout on start
      if (import.meta.env.DEV && import.meta.env.VITE_CLEAR_ON_START === 'true') {
        const clearedFlag = sessionStorage.getItem('appClearedOnStart');
        if (!clearedFlag) {
          const token = localStorage.getItem('token');
          if (token) {
            localStorage.removeItem('token');
            dispatch(logout());
          }
          sessionStorage.setItem('appClearedOnStart', '1');
          if (location.pathname !== '/') navigate('/');
        }
      }
    } catch (e) {
      // ignore
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFF]">
      <style>{`
        @media (max-width: 768px) {
          header[class*="fixed"] {
            height: 64px !important;
          }

          .logo-container {
            width: 40px !important;
            height: 40px !important;
          }

          .logo-container .desktop-logo {
            display: none !important;
          }

          .logo-container .mobile-logo {
            display: block !important;
          }

          .search-container {
            display: none !important;
          }

          .navbar-actions {
            gap: 12px !important;
            flex-direction: row !important;
          }

          /* Reorder icons on mobile: search left of bag, then profile */
          .navbar-actions .search-mobile-button {
            order: 0 !important;
          }

          .navbar-actions .bag-button {
            order: 1 !important;
          }

          .navbar-actions .profile-section {
            order: 2 !important;
          }

          /* When mobile search is active, hide the regular navbar actions (bag, profile, search) */
          .mobile-search-active {
            display: none !important;
          }

          .search-mobile-button {
            display: flex !important;
          }

          .profile-section {
            display: flex !important;
            gap: 8px !important;
          }

          main[class*="pt-"] {
            overflow: visible !important;
          }

          body,
          html {
            overflow-x: hidden !important;
          }

          .profile-name {
            display: none !important;
          }

          .profile-chevron {
            display: none !important;
          }

          .desktop-menu {
            display: none !important;
          }

          .mobile-menu {
            display: flex !important;
          }

          .mobile-navbar-search {
            display: flex !important;
          }

          .logout-navbar {
            gap: 0 !important;
          }

          .navbar-actions-logout {
            gap: 12px !important;
          }

          .login-button-logout {
            display: none !important;
          }

          .register-button-logout {
            display: none !important;
          }

          .mobile-menu-button-logout {
            display: flex !important;
          }

          .logout-mobile-menu {
            display: flex !important;
          }

          main[class*="pt-"] {
            padding-top: 64px !important;
          }
        }

        @media (min-width: 769px) {
          .mobile-menu {
            display: none !important;
            visibility: hidden !important;
            pointer-events: none !important;
          }

          .desktop-menu {
            display: block !important;
          }

          .mobile-menu-button-logout {
            display: none !important;
          }

          .login-button-logout {
            display: flex !important;
          }

          .register-button-logout {
            display: flex !important;
          }

          .logout-mobile-menu {
            display: none !important;
            visibility: hidden !important;
            pointer-events: none !important;
          }

          .search-mobile-button {
            display: none !important;
          }

          .mobile-navbar-search {
            display: none !important;
          }
        }
      `}</style>
      <header className="fixed left-0 top-0 z-10 w-full bg-white shadow-[0_0_20px_rgba(203,202,202,0.25)]">
        <div className="mx-auto flex h-[80px] w-full max-w-[1440px] items-center justify-between px-4 xl:px-[120px]">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="logo-container flex h-[42px] w-[140px] items-center cursor-pointer hover:opacity-80 transition"
          >
            <img
              src={BookyLogo}
              alt="Booky logo"
              width={122}
              height={33}
              style={{ width: '122px', height: '33px', objectFit: 'contain', display: 'block' }}
              className="desktop-logo"
            />
            <img
              src={MobileBookyLogo}
              alt="Booky logo mobile"
              width={40}
              height={40}
              style={{ width: '40px', height: '40px', objectFit: 'contain', display: 'none' }}
              className="mobile-logo"
            />
          </button>

          {user ? (
            isAdmin ? (
              <div className="navbar-actions flex items-center gap-6">
                <div ref={menuRef} className="profile-section relative flex items-center gap-4">
                  <img
                    src={JohnDoeImage}
                    alt={user?.name ?? 'User'}
                    className="h-[48px] w-[48px] rounded-full object-cover cursor-pointer"
                    onClick={() => setIsMenuOpen((open) => !open)}
                  />
                  <button
                    type="button"
                    className="profile-name flex items-center gap-2 text-sm font-medium text-[#0A0D12]"
                    onClick={() => setIsMenuOpen((open) => !open)}
                    aria-expanded={isMenuOpen}
                  >
                    <span>{user?.name ?? 'John Doe'}</span>
                    <img
                      src={ChevronIcon}
                      alt="Menu chevron"
                      className={`profile-chevron h-[16px] w-[16px] transition-transform duration-200 ${
                        isMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <div
                    className={`absolute right-0 top-full z-20 mt-3 w-[184px] rounded-[16px] bg-white p-4 shadow-[0_0_20px_rgba(203,202,202,0.25)] transition-all duration-200 ease-out desktop-menu ${
                      isMenuOpen
                        ? 'opacity-100 scale-100 pointer-events-auto'
                        : 'opacity-0 scale-95 pointer-events-none'
                    }`}
                  >
                    <div className="flex flex-col gap-4">
                      <Link
                        to="/admin/borrowed-list"
                        onClick={() => setIsMenuOpen(false)}
                        className="h-[30px] w-[152px] text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]"
                      >
                        Borrowed List
                      </Link>
                      <Link
                        to="/admin/users"
                        onClick={() => setIsMenuOpen(false)}
                        className="h-[30px] w-[152px] text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]"
                      >
                        User
                      </Link>
                      <Link
                        to="/admin/books"
                        onClick={() => setIsMenuOpen(false)}
                        className="h-[30px] w-[152px] text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]"
                      >
                        Book List
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="h-[30px] w-[152px] text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#EE1D52] text-left"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                </div>

                <div
                  ref={mobileMenuRef}
                  className={`mobile-menu fixed left-0 right-0 z-20 w-[361px] rounded-[16px] bg-white shadow-[0_0_20px_rgba(203,202,202,0.25)] transition-all duration-200 ease-out ${
                    isMenuOpen
                      ? 'opacity-100 scale-100 pointer-events-auto'
                      : 'opacity-0 scale-95 pointer-events-none'
                  }`}
                  style={{
                    top: '64px',
                    left: 'calc(50% - 361px/2)',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                    alignItems: 'flex-start',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate('/admin/borrowed-list');
                    }}
                    className="mobile-menu-item w-full text-left text-[14px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12] font-['Quicksand']"
                  >
                    Borrowed List
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate('/admin/users');
                    }}
                    className="mobile-menu-item w-full text-left text-[14px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12] font-['Quicksand']"
                  >
                    User
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate('/admin/books');
                    }}
                    className="mobile-menu-item w-full text-left text-[14px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12] font-['Quicksand']"
                  >
                    Book List
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mobile-menu-item w-full text-left text-[14px] font-semibold leading-[30px] tracking-[-0.02em] text-[#EE1D52] font-['Quicksand']"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="search-container flex flex-1 items-center justify-center px-3">
                  <form
                    onSubmit={handleSearchSubmit}
                    className="flex h-[44px] w-full max-w-[500px] items-center gap-[6px] rounded-full border border-[#D5D7DA] bg-white px-[16px] py-[8px] shadow-[0_4px_20px_rgba(74,84,111,0.08)]"
                  >
                    <img src={SearchIcon} alt="Search" className="h-[20px] w-[20px] shrink-0" />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Search"
                      className="h-[28px] w-full border-none bg-transparent font-['Quicksand'] text-[14px] font-medium leading-[28px] tracking-[-0.03em] text-[#535862] outline-none placeholder:text-[#535862]"
                    />
                  </form>
                </div>

                <div
                  className={`navbar-actions flex items-center gap-6 ${isMobileSearchOpen ? 'mobile-search-active' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => navigate('/cart')}
                    className="bag-button relative flex h-[32px] w-[32px] items-center justify-center rounded-full bg-transparent hover:opacity-80 transition"
                  >
                    <img
                      src={BagIcon}
                      alt="Bag icon"
                      className="h-[32px] w-[32px] object-contain"
                    />
                    {cartItems.length > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#EE1D52] text-[10px] font-bold text-white">
                        {cartItems.length}
                      </span>
                    )}
                  </button>

                  <div ref={menuRef} className="profile-section relative flex items-center gap-4">
                    <img
                      src={JohnDoeImage}
                      alt={user?.name ?? 'User'}
                      className="h-[48px] w-[48px] rounded-full object-cover cursor-pointer"
                      onClick={() => setIsMenuOpen((open) => !open)}
                    />
                    <button
                      type="button"
                      className="profile-name flex items-center gap-2 text-sm font-medium text-[#0A0D12]"
                      onClick={() => setIsMenuOpen((open) => !open)}
                      aria-expanded={isMenuOpen}
                    >
                      <span>{user?.name ?? 'John Doe'}</span>
                      <img
                        src={ChevronIcon}
                        alt="Menu chevron"
                        className={`profile-chevron h-[16px] w-[16px] transition-transform duration-200 ${
                          isMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <div
                      className={`absolute right-0 top-full z-20 mt-3 w-[184px] rounded-[16px] bg-white p-4 shadow-[0_0_20px_rgba(203,202,202,0.25)] transition-all duration-200 ease-out desktop-menu ${
                        isMenuOpen
                          ? 'opacity-100 scale-100 pointer-events-auto'
                          : 'opacity-0 scale-95 pointer-events-none'
                      }`}
                    >
                      <div className="flex flex-col gap-4">
                        <Link
                          to="/profile"
                          onClick={() => setIsMenuOpen(false)}
                          className="h-[30px] w-[152px] text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]"
                        >
                          Profile
                        </Link>
                        <Link
                          to="/borrowed-list"
                          onClick={() => setIsMenuOpen(false)}
                          className="h-[30px] w-[152px] text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]"
                        >
                          Borrowed List
                        </Link>
                        <Link
                          to="/profile?activeTab=Reviews"
                          onClick={() => setIsMenuOpen(false)}
                          className="h-[30px] w-[152px] text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12]"
                        >
                          Reviews
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="h-[30px] w-[152px] text-[16px] font-semibold leading-[30px] tracking-[-0.02em] text-[#EE1D52] text-left"
                        >
                          Logout
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsMobileSearchOpen(true)}
                    className="search-mobile-button hidden h-[32px] w-[32px] items-center justify-center"
                  >
                    <img
                      src={SearchMobileIcon}
                      alt="Search Mobile"
                      className="h-[24px] w-[24px] object-contain"
                    />
                  </button>

                  <div
                    ref={mobileMenuRef}
                    className={`mobile-menu fixed left-0 right-0 z-20 w-[361px] rounded-[16px] bg-white shadow-[0_0_20px_rgba(203,202,202,0.25)] transition-all duration-200 ease-out ${
                      isMenuOpen
                        ? 'opacity-100 scale-100 pointer-events-auto'
                        : 'opacity-0 scale-95 pointer-events-none'
                    }`}
                    style={{
                      top: '64px',
                      left: 'calc(50% - 361px/2)',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '16px',
                      alignItems: 'flex-start',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        navigate('/profile');
                      }}
                      className="mobile-menu-item w-full text-left text-[14px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12] font-['Quicksand']"
                    >
                      Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        navigate('/borrowed-list');
                      }}
                      className="mobile-menu-item w-full text-left text-[14px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12] font-['Quicksand']"
                    >
                      Borrowed List
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMenuOpen(false);
                        navigate('/profile?activeTab=Reviews');
                      }}
                      className="mobile-menu-item w-full text-left text-[14px] font-semibold leading-[30px] tracking-[-0.02em] text-[#0A0D12] font-['Quicksand']"
                    >
                      Reviews
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mobile-menu-item w-full text-left text-[14px] font-semibold leading-[30px] tracking-[-0.02em] text-[#EE1D52] font-['Quicksand']"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )
          ) : (
            <div
              ref={logoutMenuRef}
              className="logout-navbar relative flex items-center justify-end gap-4"
            >
              <div className="navbar-actions-logout flex items-center gap-6">
                <Link
                  to="/login"
                  className="login-button-logout flex h-[48px] w-[163px] items-center justify-center rounded-full border border-[#D5D7DA] bg-white text-[16px] font-[700] leading-[30px] tracking-[-0.02em] text-[#0A0D12]"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="register-button-logout flex h-[48px] w-[163px] items-center justify-center rounded-full bg-[#1C65DA] text-[16px] font-[700] leading-[30px] tracking-[-0.02em] text-[#FDFDFD]"
                >
                  Register
                </Link>

                <button
                  type="button"
                  onClick={() => setIsLogoutMenuOpen((open) => !open)}
                  className="mobile-menu-button-logout hidden h-[32px] w-[32px] items-center justify-center"
                >
                  <img
                    src={isLogoutMenuOpen ? CloseIcon : MenuIcon}
                    alt={isLogoutMenuOpen ? 'Close' : 'Menu'}
                    className="h-[24px] w-[24px] object-contain"
                  />
                </button>
              </div>

              <div
                className={`logout-mobile-menu fixed left-0 right-0 z-20 rounded-[16px] bg-white shadow-[0_0_20px_rgba(203,202,202,0.25)] transition-all duration-200 ease-out ${
                  isLogoutMenuOpen
                    ? 'opacity-100 scale-100 pointer-events-auto'
                    : 'opacity-0 scale-95 pointer-events-none'
                }`}
                style={{
                  top: '64px',
                  left: 'calc(50% - 393px/2)',
                  width: '393px',
                  height: '72px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'row',
                  gap: '12px',
                  alignItems: 'center',
                }}
              >
                <Link
                  to="/login"
                  onClick={() => setIsLogoutMenuOpen(false)}
                  className="mobile-logout-login-btn flex h-[40px] flex-1 items-center justify-center rounded-full border border-[#D5D7DA] bg-white text-[14px] font-[700] leading-[28px] tracking-[-0.02em] text-[#0A0D12] font-['Quicksand']"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsLogoutMenuOpen(false)}
                  className="mobile-logout-register-btn flex h-[40px] flex-1 items-center justify-center rounded-full bg-[#1C65DA] text-[14px] font-[700] leading-[28px] tracking-[-0.02em] text-[#FDFDFD] font-['Quicksand']"
                >
                  Register
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>
      <main className="flex-1 overflow-auto bg-[#F8FAFF] pt-[80px]">
        <Outlet />
      </main>
    </div>
  );
}

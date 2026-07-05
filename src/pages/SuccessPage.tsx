import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import BookyLogo from '../assets/Design System/Components/Booky.png';
import BadgeSuccess from '../assets/Design System/Components/Badge Successful.png';

export default function SuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const state = (location.state ?? {}) as { borrowDate?: string; returnDate?: string };
  const returnDate = state.returnDate;

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ['loans'], refetchType: 'all' });
  }, [queryClient]);

  return (
    <div className="min-h-screen bg-white success-page">
      <style>{`
        @media (max-width: 768px) {
          .success-page {
            min-height: 852px !important;
            width: 393px !important;
            max-width: 393px !important;
            margin: 0 auto !important;
            position: relative !important;
            background: #FFFFFF !important;
          }

          .success-page header {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            height: 64px !important;
            background: #FFFFFF !important;
            box-shadow: 0px 0px 20px rgba(203,202,202,0.25) !important;
          }

          .success-page header .header-inner {
            width: 393px !important;
            max-width: 393px !important;
            margin: 0 auto !important;
            padding: 0 16px !important;
            height: 64px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 215px !important;
          }

          .success-page header .logo-mobile {
            display: none !important;
            width: 40px !important;
            height: 40px !important;
            margin: 0 auto !important;
          }

          .success-page main {
            min-height: calc(852px - 64px) !important;
            width: 393px !important;
            max-width: 393px !important;
            margin: 0 auto !important;
          }

          .success-page .success-card {
            width: 345px !important;
            max-width: 345px !important;
            margin: 0 auto !important;
            padding-top: 120px !important;
          }

          .success-page .success-title {
            font-size: 20px !important;
            line-height: 34px !important;
          }

          .success-page .success-subtitle {
            font-size: 16px !important;
            line-height: 32px !important;
          }

          .success-page .success-button {
            width: 286px !important;
            height: 48px !important;
            border-radius: 100px !important;
          }
        }
      `}</style>
      <header className="absolute left-0 right-0 top-0 w-full bg-white shadow-[0_0_20px_rgba(203,202,202,0.25)]">
        <div className="mx-auto max-w-[1440px] px-[120px] h-[80px] flex items-center justify-between header-inner">
          <div className="flex items-center gap-4">
            <img
              src={BookyLogo}
              alt="Booky"
              className="h-[42px] w-[155px] object-contain logo-mobile"
            />
          </div>
          <div />
        </div>
      </header>

      <main
        className="flex items-center justify-center success-main"
        style={{ minHeight: '100vh' }}
      >
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="success-card flex flex-col items-center gap-8 pt-[120px]"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.06, 1] }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="flex items-center justify-center"
          >
            <div className="w-[142px] h-[142px] rounded-full border border-[#E9EAEB] flex items-center justify-center">
              <img
                src={BadgeSuccess}
                alt="Badge Successful"
                className="w-[120px] h-[120px] object-contain"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
          >
            <h1 className="success-title text-[28px] font-bold text-[#0A0D12] text-center">
              Borrowing Successful!
            </h1>
            <p className="success-subtitle text-[18px] font-semibold text-[#0A0D12] text-center mt-2">
              Your book has been successfully borrowed. Please return it by{' '}
              <span className="text-[#EE1D52] font-bold">{returnDate ?? '—'}</span>
            </p>
          </motion.div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/borrowed-list')}
            className="success-button mt-6 bg-[#1C65DA] text-white rounded-full px-8 py-3 text-[16px] font-bold"
          >
            See Borrowed List
          </motion.button>
        </motion.div>
      </main>
    </div>
  );
}

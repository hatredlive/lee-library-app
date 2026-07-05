import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { removeToast } from '../../store/slices/toastSlice';
import CloseIcon from '../../assets/Design System/Components/Iconify/x-close.png';

export function ToastContainer() {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector((state) => state.toast.toasts);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={() => dispatch(removeToast(toast.id))} />
      ))}
    </div>
  );
}

interface ToastItemProps {
  toast: {
    id: string;
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
    duration?: number;
  };
  onClose: () => void;
}

function Toast({ toast, onClose }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, toast.duration || 3000);
    return () => clearTimeout(timer);
  }, [toast.duration, onClose]);

  const typeClasses = {
    success: 'bg-[#079455] border-none',
    error: 'bg-white border-l-4 border-red-500',
    info: 'bg-white border-l-4 border-blue-500',
    warning: 'bg-white border-l-4 border-yellow-500',
  };

  return (
    <div
      className={`${typeClasses[toast.type]} animate-toast-enter flex items-center justify-between gap-2 rounded-[8px] px-[12px] py-[8px] shadow-lg`}
      style={{ width: 291, minHeight: 40 }}
    >
      <p className="font-['Quicksand'] text-[14px] font-semibold leading-[28px] text-white flex-1">
        {toast.message}
      </p>
      <button
        type="button"
        onClick={onClose}
        className="flex h-[16px] w-[16px] items-center justify-center rounded"
      >
        <img
          src={CloseIcon}
          alt="Close"
          className="h-[16px] w-[16px]"
          style={{ filter: 'invert(1)' }}
        />
      </button>
    </div>
  );
}

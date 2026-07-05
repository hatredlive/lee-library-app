import { useState } from 'react';

interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
  onClose?: () => void;
}

export function Toast({ message, type = 'info', duration = 3000, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  const typeClasses = {
    success: 'bg-green-100 text-green-800 border-green-300',
    error: 'bg-red-100 text-red-800 border-red-300',
    info: 'bg-blue-100 text-blue-800 border-blue-300',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  };

  const handleClose = () => {
    setIsVisible(false);
    onClose?.();
  };

  setTimeout(() => {
    handleClose();
  }, duration);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed bottom-4 right-4 rounded border p-4 ${typeClasses[type]} max-w-md shadow-lg`}
    >
      <div className="flex items-center justify-between">
        <p>{message}</p>
        <button onClick={handleClose} className="ml-4 font-bold">
          ✕
        </button>
      </div>
    </div>
  );
}

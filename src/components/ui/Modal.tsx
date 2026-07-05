import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
  hideCancel?: boolean;
  hideHeader?: boolean;
  confirmVariant?: 'primary' | 'secondary' | 'danger' | 'outline';
  hideHeaderBorder?: boolean;
  hideFooterBorder?: boolean;
  confirmDisabled?: boolean;
  className?: string;
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  onConfirm,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  hideCancel = false,
  hideHeader = false,
  confirmVariant = 'primary',
  hideHeaderBorder = false,
  hideFooterBorder = false,
  confirmDisabled = false,
  className = '',
}: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div
            key="modal-overlay"
            className="fixed inset-0 z-40 bg-black"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          />
          <motion.div
            key="modal-dialog"
            className={`fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[32px] bg-white shadow-[0_0_20px_rgba(203,202,202,0.25)] ${className}`}
            initial={{ opacity: 0, y: -20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.96 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            {!hideHeader && (
              <div className={`${hideHeaderBorder ? '' : 'border-b border-gray-200'} p-6`}>
                <h2 className="text-xl font-bold">{title}</h2>
              </div>
            )}
            <div className="p-4">{children}</div>
            <div
              className={`flex justify-end gap-3 p-4 ${hideFooterBorder ? '' : 'border-t border-gray-200'}`}
            >
              {!hideCancel && (
                <Button variant="outline" onClick={onClose}>
                  {cancelText}
                </Button>
              )}
              {onConfirm && (
                <Button variant={confirmVariant} onClick={onConfirm} disabled={confirmDisabled}>
                  {confirmText}
                </Button>
              )}
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

export function useModal(initialOpen = false) {
  const [isOpen, setIsOpen] = useState(initialOpen);

  return {
    isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    toggle: () => setIsOpen(!isOpen),
  };
}

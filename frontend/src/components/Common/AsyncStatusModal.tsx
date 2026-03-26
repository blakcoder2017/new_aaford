import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

interface AsyncStatusModalProps {
  title: string;
  status: 'idle' | 'loading' | 'success' | 'error';
  message?: string;
  error?: string;
  successContent?: React.ReactNode;
  onClose: () => void;
  autoCloseDelay?: number; // in milliseconds (optional)
}

export const AsyncStatusModal = ({
  title,
  status,
  message,
  error,
  successContent,
  onClose,
  autoCloseDelay = 2000,
}: AsyncStatusModalProps) => {
  const [isOpen, setIsOpen] = useState(false);

  // Open the modal when not idle
  useEffect(() => {
    if (status !== 'idle') {
      setIsOpen(true);
    }
  }, [status]);

  // Auto-close on success
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === 'success') {
      timer = setTimeout(() => {
        setIsOpen(false);
        onClose();
      }, autoCloseDelay);
    }
    return () => clearTimeout(timer);
  }, [status, autoCloseDelay, onClose]);

  const canClose = status === 'error';

  return (
    <Dialog open={isOpen} onOpenChange={canClose ? setIsOpen : undefined}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 text-center">
          {status === 'loading' && (
            <>
              <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
              <p>{message || 'Please wait...'}</p>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircle className="h-8 w-8 text-green-500" />
              <p>{message || 'Success!'}</p>
              {successContent}
            </>
          )}

          {status === 'error' && (
            <>
              <XCircle className="h-8 w-8 text-red-500" />
              <p className="text-red-600">{error || 'Something went wrong.'}</p>
            </>
          )}
        </div>

        {canClose && (
          <DialogFooter className="mt-4">
            <Button onClick={() => { setIsOpen(false); onClose(); }}>Close</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

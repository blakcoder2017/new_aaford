
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

export const QRCodeGenerationModal = () => {
  interface QRCodeGenerationState {
    status: 'idle' | 'in-progress' | 'success' | 'error';
    message?: string;
    generatedCount?: number;
    error?: string;
  }

  interface BeneficiariesState {
    qrCodeGeneration: QRCodeGenerationState;
  }

  interface RootState {
    beneficiaries: BeneficiariesState;
  }

  const { qrCodeGeneration } = useSelector((state: RootState) => state.beneficiaries);

  const [isOpen, setIsOpen] = useState(false);

  // Open modal on status change (not idle)
  useEffect(() => {
    if (qrCodeGeneration.status !== 'idle') {
      setIsOpen(true);
    }
  }, [qrCodeGeneration.status]);

  const handleClose = () => {
    if (qrCodeGeneration.status === 'success' || qrCodeGeneration.status === 'error') {
      setIsOpen(false);
    }
  };

  const canClose = qrCodeGeneration.status === 'success' || qrCodeGeneration.status === 'error';

  return (
    <Dialog open={isOpen} onOpenChange={canClose ? setIsOpen : undefined}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>QR Code Generation</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center gap-4 text-center">
          {qrCodeGeneration.status === 'in-progress' && (
            <>
              <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
              <p>Generating QR codes, please wait...</p>
            </>
          )}

          {qrCodeGeneration.status === 'success' && (
            <>
              <CheckCircle className="h-8 w-8 text-green-500" />
              <p>{qrCodeGeneration.message}</p>
              <p><strong>QR Codes Generated:</strong> {qrCodeGeneration.generatedCount}</p>
            </>
          )}

          {qrCodeGeneration.status === 'error' && (
            <>
              <XCircle className="h-8 w-8 text-red-500" />
              <p className="text-red-600">Error: {qrCodeGeneration.error}</p>
            </>
          )}
        </div>

        {canClose && (
          <DialogFooter className="mt-4">
            <Button onClick={handleClose}>Close</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};

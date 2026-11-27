'use client';

import { Modal } from './Modal';
import { Image } from './Image';
import { Button } from './Button';
import { Copy } from 'lucide-react';
import { useToastStore } from '@/services/toast';
import { cn } from '@/lib/utils';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  qrImage: string;
  number: string;
  accountName: string;
}

export function QRCodeModal({ isOpen, onClose, title, qrImage, number, accountName }: QRCodeModalProps) {
  const { addToast } = useToastStore();

  const copyNumber = () => {
    navigator.clipboard.writeText(number);
    addToast({ type: 'success', title: 'Copied!', message: `${title} number copied to clipboard` });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="md">
      <div className="space-y-6">
          <div className="text-center">
            <p className="text-muted text-sm mb-4">Scan or tap to enlarge</p>
            <div className="inline-block bg-white p-4 rounded-xl shadow-soft">
              <Image
                src={qrImage}
                alt={`${title} QR Code`}
                width={300}
                height={300}
                className="object-contain w-full h-full max-w-[300px] max-h-[300px] rounded-lg shadow-sm cursor-zoom-in"
                priority
              />
            </div>
          </div>

        <div className="space-y-3 p-4 bg-muted/30 rounded-xl">
          <div className="flex items-center justify-between">
            <span className="text-muted text-sm">Account Name</span>
            <span className="font-medium text-text">{accountName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted text-sm">Number</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-text">{number}</span>
              <Button variant="ghost" size="sm" onClick={copyNumber} aria-label="Copy number">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted text-center">
          Send exactly the downpayment amount shown at checkout via {title} only.
        </p>
      </div>
    </Modal>
  );
}
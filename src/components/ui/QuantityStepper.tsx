'use client';

import { Button } from './Button';
import { cn } from '@/lib/utils';

interface QuantityStepperProps {
  quantity: number;
  onChange: (quantity: number) => void;
  min?: number;
  max?: number;
  className?: string;
}

export function QuantityStepper({ quantity, onChange, min = 1, max = 99, className }: QuantityStepperProps) {
  const handleIncrement = () => {
    if (quantity < max) onChange(quantity + 1);
  };

  const handleDecrement = () => {
    if (quantity > min) onChange(quantity - 1);
  };

  return (
    <div className={cn('inline-flex items-center border border-border rounded-xl overflow-hidden', className)}>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleDecrement}
        disabled={quantity <= min}
        aria-label="Decrease quantity"
        className="p-2 h-10 w-10"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
        </svg>
      </Button>
      <span className="w-12 text-center font-medium text-text select-none" aria-live="polite">
        {quantity}
      </span>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleIncrement}
        disabled={quantity >= max}
        aria-label="Increase quantity"
        className="p-2 h-10 w-10"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </Button>
    </div>
  );
}
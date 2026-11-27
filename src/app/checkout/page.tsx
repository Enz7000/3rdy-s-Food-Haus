'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Check, ChevronRight, Calendar, Clock, CreditCard, QrCode, Copy, AlertCircle, Info } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { useOrderStore } from '@/services/orders';
import { useSettingsStore } from '@/services/settings';
import { useToastStore } from '@/services/toast';
import { useAuthStore } from '@/services/auth';

import { formatCurrency, generateTimeSlots, getSlotLabel, isSlotAvailable, getManilaDateString, validateMobile } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { QRCodeModal } from '@/components/ui/QRCodeModal';
import { cn } from '@/lib/utils';

const STEPS = [
  { number: 1, title: 'Customer Details' },
  { number: 2, title: 'Pickup Schedule' },
  { number: 3, title: 'Payment' },
];

const checkoutSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  mobile: z.string().regex(/^09\d{9}$/, 'Mobile must be 09XXXXXXXXX'),
  updateAccount: z.boolean().optional(),
  pickupDate: z.string().min(1, 'Please select a pickup date'),
  pickupTime: z.string().min(1, 'Please select a pickup time'),
  paymentMethod: z.enum(['gcash', 'maya']),
  paymentReference: z.string().min(1, 'Payment reference is required'),
  specialInstructions: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart, isHydrated: cartHydrated } = useCart();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { addOrder } = useOrderStore();
  const { settings } = useSettingsStore();
  const { addToast } = useToastStore();
  const [step, setStep] = useState(1);
  const [gcashModalOpen, setGcashModalOpen] = useState(false);
  const [mayaModalOpen, setMayaModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const downpayment = Math.round(subtotal * (settings.downpaymentPercentage / 100) * 100) / 100;
  const balance = subtotal - downpayment;

  const manilaToday = getManilaDateString();
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + settings.daysAhead);
  const maxDateString = maxDate.toISOString().split('T')[0];

  const timeSlots = generateTimeSlots(settings.firstSlot, settings.lastSlot, settings.slotIntervalMinutes);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: user?.name || '',
      mobile: user?.mobile || '',
      updateAccount: false,
      paymentMethod: 'gcash',
      pickupDate: '',
      pickupTime: '',
    },
  });

  const pickupDate = watch('pickupDate');
  const pickupTime = watch('pickupTime');
  const paymentMethod = watch('paymentMethod');

  useEffect(() => {
    if (pickupDate) {
      setValue('pickupTime', '');
    }
  }, [pickupDate, setValue]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push(`/login?callbackUrl=${encodeURIComponent('/checkout')}`);
    }
  }, [isAuthenticated, authLoading, router]);

  if (authLoading || !cartHydrated) {
    return (
      <div className="container-custom py-12 flex items-center justify-center min-h-[60vh]">
        <div className="glass-strong p-8 rounded-2xl border border-white/60 shadow-soft-lg">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary border-t-transparent" />
            <p className="text-text-muted">Preparing checkout...</p>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-custom py-12 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-16 h-16 rounded-full bg-white/50 flex items-center justify-center mx-auto mb-4 border border-white/60">
            <svg className="h-8 w-8 text-text-muted/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <p className="text-text-muted mb-4">Your cart is empty</p>
          <Button onClick={() => router.push('/menu')} className="btn-primary">
            Continue Shopping
          </Button>
        </motion.div>
      </div>
    );
  }

  const isDateDisabled = (dateStr: string) => {
    return dateStr < manilaToday || dateStr > maxDateString;
  };

  const isTimeSlotDisabled = (time: string) => {
    if (!pickupDate) return true;
    if (pickupDate === manilaToday) {
      return !isSlotAvailable(pickupDate, time, settings.leadTimeMinutes);
    }
    return false;
  };

  const isPaymentReferenceUsed = (ref: string) => {
    const { orders } = useOrderStore.getState();
    return orders.some(
      (o) => o.paymentReference === ref && !['Cancelled', 'No-Show'].includes(o.status)
    );
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const onSubmit = async (data: CheckoutFormData) => {
    if (isPaymentReferenceUsed(data.paymentReference)) {
      addToast({ type: 'error', title: 'Reference already used', message: 'This payment reference has already been used for another order.' });
      return;
    }

    setSubmitting(true);

    const orderData = {
      userId: user!.id,
      items: items.map((item) => ({
        dishId: item.dishId,
        name: item.dish.name,
        price: item.dish.price,
        quantity: item.quantity,
      })),
      subtotal,
      downpayment,
      balance,
      paymentReference: data.paymentReference,
      pickupDate: data.pickupDate,
      pickupTime: data.pickupTime,
      specialInstructions: data.specialInstructions,
      customerName: data.name,
      customerMobile: data.mobile,
      status: 'Awaiting Downpayment Verification' as const,
    };

    const order = addOrder(orderData);

    if (data.updateAccount && user) {
      const { updateProfile } = useAuthStore.getState();
      await updateProfile({ name: data.name, mobile: data.mobile });
    }

    clearCart();
    setSubmitting(false);

    router.push(`/checkout/success?orderId=${order.id}`);
  };

  return (
    <div className="container-custom py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">Checkout</h1>
        <p className="text-text-muted">Complete your pre-order in 3 easy steps</p>
      </motion.div>

      <div className="mb-8 overflow-x-auto">
        <div className="flex items-center" style={{ minWidth: '100%' }}>
          {STEPS.map((s, index) => (
            <motion.div
              key={s.number}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center"
            >
              <div className={cn(
                'flex items-center justify-center w-10 h-10 rounded-full font-medium transition-all',
                step > s.number ? 'bg-champagne text-ink-900' : step === s.number ? 'bg-primary-600 text-white' : 'bg-white/50 border border-white/60 text-text-muted'
              )}>
                {step > s.number ? <Check className="h-5 w-5" /> : s.number}
              </div>
              <span className={cn(
                'hidden sm:block ml-2 font-medium transition-colors',
                step >= s.number ? 'text-text-secondary' : 'text-text-muted'
              )}>
                {s.title}
              </span>
              {index < STEPS.length - 1 && (
                <div className={cn(
                  'hidden sm:block w-16 h-[1px] mx-2',
                  step > s.number ? 'bg-champagne' : 'bg-white/40'
                )} />
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {step === 1 && <Step1CustomerDetails register={register} errors={errors} />}
              {step === 2 && <Step2PickupSchedule register={register} setValue={setValue} errors={errors} pickupDate={pickupDate} pickupTime={pickupTime} timeSlots={timeSlots} manilaToday={manilaToday} maxDateString={maxDateString} isDateDisabled={isDateDisabled} isTimeSlotDisabled={isTimeSlotDisabled} getSlotLabel={getSlotLabel} />}
              {step === 3 && <Step3Payment register={register} errors={errors} paymentMethod={paymentMethod} downpayment={downpayment} settings={settings} gcashModalOpen={gcashModalOpen} setGcashModalOpen={setGcashModalOpen} mayaModalOpen={mayaModalOpen} setMayaModalOpen={setMayaModalOpen} />}
            </motion.div>
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex gap-3 mt-6"
          >
            {step > 1 && (
              <Button variant="outline" onClick={handleBack} className="flex-1">
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button onClick={handleNext} className="flex-1">
                Continue
                <ChevronRight className="h-5 w-5" />
              </Button>
            ) : (
              <Button onClick={handleSubmit(onSubmit)} disabled={submitting} className="flex-1">
                {submitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Placing Order...
                  </>
                ) : (
                  'Place Order'
                )}
              </Button>
            )}
          </motion.div>
        </div>

        <div className="lg:col-span-1">
          <OrderSummaryCard
            items={items}
            subtotal={subtotal}
            downpayment={downpayment}
            balance={balance}
            step={step}
            paymentMethod={paymentMethod}
            settings={settings}
          />
        </div>
      </div>

      <QRCodeModal
        isOpen={gcashModalOpen}
        onClose={() => setGcashModalOpen(false)}
        title="GCash"
        qrImage={settings.gcashQrImage}
        number={settings.gcashNumber}
        accountName={settings.gcashAccountName}
      />

      <QRCodeModal
        isOpen={mayaModalOpen}
        onClose={() => setMayaModalOpen(false)}
        title="Maya"
        qrImage={settings.mayaQrImage}
        number={settings.mayaNumber}
        accountName={settings.mayaAccountName}
      />
    </div>
  );
}

function Step1CustomerDetails({ register, errors }: { register: any; errors: any }) {
  return (
    <Card padding="lg" className="glass-strong border border-white/60 shadow-soft">
      <h2 className="font-display text-xl font-bold text-ink mb-6">Customer Details</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="Full Name"
          placeholder="Juan Dela Cruz"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Mobile Number"
          placeholder="09XXXXXXXXX"
          error={errors.mobile?.message}
          {...register('mobile')}
          maxLength={11}
        />
      </div>
      <div className="mt-6 flex items-center gap-2">
        <input
          type="checkbox"
          id="updateAccount"
          {...register('updateAccount')}
          className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
        />
        <label htmlFor="updateAccount" className="text-sm text-text-secondary cursor-pointer">
          Also update my account details
        </label>
      </div>
    </Card>
  );
}

function Step2PickupSchedule({
  register,
  setValue,
  errors,
  pickupDate,
  pickupTime,
  timeSlots,
  manilaToday,
  maxDateString,
  isDateDisabled,
  isTimeSlotDisabled,
  getSlotLabel,
}: any) {
  return (
    <Card padding="lg" className="glass-strong border border-white/60 shadow-soft">
      <h2 className="font-display text-xl font-bold text-ink mb-6">Pickup Schedule</h2>

      <div className="mb-6">
        <label className="block text-sm font-medium text-text-secondary mb-1">Pickup Date</label>
        <input
          type="date"
          {...register('pickupDate')}
          min={manilaToday}
          max={maxDateString}
          className={cn(
            'w-full px-4 py-3 rounded-xl border bg-white/70 text-text transition-all',
            errors.pickupDate ? 'border-error focus:border-error focus:ring-error/20' : 'border-white/60 focus:border-primary focus:ring-primary/20'
          )}
        />
        {errors.pickupDate && <p className="mt-1 text-sm text-error" role="alert">{errors.pickupDate.message}</p>}
        <p className="text-xs text-text-muted mt-1">Available from {manilaToday} to {maxDateString}</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-text-secondary mb-3">Pickup Time Slot</label>
        {!pickupDate ? (
          <p className="text-text-muted text-center py-8">Please select a date first</p>
        ) : (
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Pickup time slots">
            {timeSlots.map((slot: string) => {
              const disabled = isTimeSlotDisabled(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  role="radio"
                  aria-checked={pickupTime === slot}
                  onClick={() => !disabled && setValue('pickupTime', slot)}
                  disabled={disabled}
                  className={cn(
                    'px-3 py-2.5 rounded-xl text-sm font-medium transition-all border',
                    pickupTime === slot
                      ? 'bg-primary-600 text-white border-primary-600'
                      : disabled
                        ? 'bg-white/30 border-white/30 text-text-muted/40 cursor-not-allowed'
                        : 'border-white/60 bg-white/50 text-text-secondary hover:bg-primary-50 hover:border-primary/50'
                  )}
                >
                  {getSlotLabel(slot)}
                </button>
              );
            })}
          </div>
        )}
        {errors.pickupTime && <p className="mt-2 text-sm text-error" role="alert">{errors.pickupTime.message}</p>}
      </div>
    </Card>
  );
}

function Step3Payment({
  register,
  errors,
  paymentMethod,
  downpayment,
  settings,
  gcashModalOpen,
  setGcashModalOpen,
  mayaModalOpen,
  setMayaModalOpen,
}: any) {
  const methods = [
    { id: 'gcash', name: 'GCash', icon: QrCode, qrImage: settings.gcashQrImage, onOpen: () => setGcashModalOpen(true) },
    { id: 'maya', name: 'Maya', icon: CreditCard, qrImage: settings.mayaQrImage, onOpen: () => setMayaModalOpen(true) },
  ];

  return (
    <Card padding="lg" className="glass-strong border border-white/60 shadow-soft">
      <h2 className="font-display text-xl font-bold text-ink mb-6">Payment</h2>

      <div className="space-y-3 mb-6">
        <label className="block text-sm font-medium text-text-secondary mb-3">Downpayment Method</label>
        <div className="grid grid-cols-2 gap-3">
          {methods.map((method) => (
            <button
              key={method.id}
              type="button"
              onClick={() => {
                register('paymentMethod').onChange({ target: { value: method.id } });
                method.onOpen();
              }}
              className={cn(
                'p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all',
                paymentMethod === method.id
                  ? 'border-primary-600 bg-primary-50'
                  : 'border-white/60 hover:border-primary/50'
              )}
            >
              <method.icon className="h-8 w-8 text-primary-600" />
              <span className="font-medium text-text-secondary">{method.name}</span>
              <span className="text-xs text-text-muted">Tap to view QR</span>
            </button>
          ))}
        </div>
      </div>

      <Input
        label="Payment Reference Number"
        placeholder="Enter GCash/Maya transaction reference"
        error={errors.paymentReference?.message}
        {...register('paymentReference')}
      />

      <Input
        label="Special Instructions (Optional)"
        placeholder="Any notes for the kitchen or pickup..."
        {...register('specialInstructions')}
      />

      <div className="mt-6 p-4 rounded-xl border border-warning/20 bg-warning/5">
        <div className="flex gap-3">
          <Info className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
          <div className="text-sm text-warning-dark">
            <p className="font-medium mb-1">Important:</p>
            <p>Send exactly <strong>{formatCurrency(downpayment)}</strong> via GCash or Maya only. Keep the transaction reference number for verification.</p>
          </div>
        </div>
      </div>

      <div className="mt-4 p-4 rounded-xl border border-error/20 bg-error/5">
        <div className="flex gap-3">
          <AlertCircle className="h-5 w-5 text-error flex-shrink-0 mt-0.5" />
          <div className="text-sm text-error-dark">
            <p className="font-medium mb-1">Policy:</p>
            <p>Orders without a verified downpayment will not be prepared. Downpayment is non-refundable for no-shows.</p>
          </div>
        </div>
      </div>
    </Card>
  );
}

function OrderSummaryCard({
  items,
  subtotal,
  downpayment,
  balance,
  step,
  paymentMethod,
  settings,
}: {
  items: any[];
  subtotal: number;
  downpayment: number;
  balance: number;
  step: number;
  paymentMethod: string;
  settings: any;
}) {
  return (
    <Card padding="lg" className="glass-strong sticky top-24 border border-white/60 shadow-soft-lg">
      <h2 className="font-display text-xl font-bold text-ink mb-6">Order Summary</h2>

      <div className="space-y-2 mb-4 max-h-60 overflow-y-auto">
        {items.map((item) => (
          <div key={item.dishId} className="flex justify-between text-sm">
            <span className="text-text-muted truncate pr-2">{item.dish.name} × {item.quantity}</span>
            <span className="font-medium text-text-secondary whitespace-nowrap">{formatCurrency(item.dish.price * item.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-white/60 pt-4 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-text-muted">Subtotal</span>
          <span className="font-medium text-text-secondary">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-text-muted">Downpayment ({settings.downpaymentPercentage}%)</span>
          <span className="font-medium text-plum">{formatCurrency(downpayment)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-text-muted">Balance (at pickup)</span>
          <span className="font-medium text-text-secondary">{formatCurrency(balance)}</span>
        </div>
        <div className="flex justify-between text-lg font-bold text-ink pt-3 border-t border-white/60">
          <span>Total</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
      </div>

      {step === 3 && (
        <div className="mt-4 p-4 rounded-xl border border-primary/20 bg-primary/5">
          <p className="font-medium text-plum mb-1">Payment Summary</p>
          <p className="text-text-muted text-sm">Pay {formatCurrency(downpayment)} now via {paymentMethod === 'maya' ? 'Maya' : 'GCash'}</p>
          <p className="text-text-muted text-sm">Pay {formatCurrency(balance)} cash at pickup</p>
        </div>
      )}
    </Card>
  );
}

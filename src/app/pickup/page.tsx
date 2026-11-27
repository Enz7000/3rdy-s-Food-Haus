'use client';

import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, CreditCard, QrCode, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useSettingsStore } from '@/services/settings';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { QRCodeModal } from '@/components/ui/QRCodeModal';
import { formatCurrency } from '@/lib/utils';
import { Image } from '@/components/ui/Image';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const steps = [
  {
    number: 1,
    title: 'Place Your Order Online',
    description: 'Browse our menu, add your favorite meals to cart, and proceed to checkout.',
    icon: CheckCircle,
  },
  {
    number: 2,
    title: 'Receive Order ID & Pickup Code',
    description: "After placing your order, you'll get a unique Order ID and a 4-character Pickup Code. Save them!",
    icon: CheckCircle,
  },
  {
    number: 3,
    title: 'Wait for Downpayment Verification',
    description: 'Our team will verify your downpayment. You\'ll be notified when confirmed.',
    icon: Clock,
  },
  {
    number: 4,
    title: 'Visit the Pickup Counter',
    description: 'Come to our Pre-Order Pickup Counter during your scheduled time window.',
    icon: MapPin,
  },
  {
    number: 5,
    title: 'Present Your Order ID or Pickup Code',
    description: 'Show your Order ID or 4-character Pickup Code to our staff at the counter.',
    icon: QrCode,
  },
  {
    number: 6,
    title: 'Pay Balance & Collect Your Order',
    description: 'Pay the remaining balance in cash and enjoy your freshly prepared meal!',
    icon: CreditCard,
  },
];

export default function PickupPage() {
  const { settings } = useSettingsStore();
  const [gcashModalOpen, setGcashModalOpen] = useState(false);
  const [mayaModalOpen, setMayaModalOpen] = useState(false);

  return (
    <div className="container-custom py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 text-center"
      >
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink mb-4">Pickup Information</h1>
        <p className="text-text-muted max-w-2xl mx-auto">Everything you need to know about collecting your pre-order</p>
      </motion.div>

      <section className="mb-10" aria-labelledby="steps-heading">
        <motion.h2
          id="steps-heading"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-2xl font-bold text-ink text-center mb-8"
        >
          How Pickup Works - 6 Easy Steps
        </motion.h2>

        <div className="space-y-6">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass p-6 rounded-2xl border border-white/60 flex gap-4 shadow-soft"
            >
              <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shadow-soft">
                <step.icon className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-display font-bold text-2xl text-primary/20">{step.number}</span>
                  <h3 className="font-display text-xl font-semibold text-ink">{step.title}</h3>
                </div>
                <p className="text-text-secondary">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mb-10" aria-labelledby="location-heading">
        <motion.h2
          id="location-heading"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-2xl font-bold text-ink text-center mb-8"
        >
          Pickup Location & Hours
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass p-6 rounded-2xl border border-white/60 shadow-soft"
          >
            <h3 className="font-display text-lg font-semibold text-ink mb-4 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary-600" />
              Pickup Counter
            </h3>
            <p className="text-text-secondary mb-4">{settings.pickupCounter}</p>
            <p className="text-text-muted mb-6">{settings.address}</p>
            <a
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-dark font-medium"
            >
              View on Google Maps
              <MapPin className="h-4 w-4" />
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="glass p-6 rounded-2xl border border-white/60 shadow-soft"
          >
            <h3 className="font-display text-lg font-semibold text-ink mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary-600" />
              Pickup Hours
            </h3>
            <p className="text-text-secondary mb-4">{settings.pickupHours}</p>
            <div className="p-5 rounded-2xl border border-primary/50 bg-primary/5">
              <p className="font-medium text-primary-600 mb-2">Hold Time Policy</p>
              <p className="text-text-secondary">Orders are held for {settings.holdTimeMinutes} minutes past the scheduled pickup time. Please arrive within your window to ensure your meal is fresh and ready.</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mb-10" aria-labelledby="payment-heading">
        <motion.h2
          id="payment-heading"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-2xl font-bold text-ink text-center mb-8"
        >
          Payment Methods (Downpayment)
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass p-6 rounded-2xl border border-white/60 shadow-soft"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shadow-soft">
                <QrCode className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-lg text-ink">GCash</h3>
                <p className="text-sm text-text-muted">{settings.gcashAccountName}</p>
              </div>
            </div>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-text-muted">Number</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-text-secondary">{settings.gcashNumber}</span>
                  <Button variant="ghost" size="sm" onClick={() => navigator.clipboard.writeText(settings.gcashNumber)}>
                    Copy
                  </Button>
                </div>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={() => setGcashModalOpen(true)}>
              View QR Code
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="glass p-6 rounded-2xl border border-white/60 shadow-soft"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shadow-soft">
                <CreditCard className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-lg text-ink">Maya</h3>
                <p className="text-sm text-text-muted">{settings.mayaAccountName}</p>
              </div>
            </div>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-text-muted">Number</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-text-secondary">{settings.mayaNumber}</span>
                  <Button variant="ghost" size="sm" onClick={() => navigator.clipboard.writeText(settings.mayaNumber)}>
                    Copy
                  </Button>
                </div>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={() => setMayaModalOpen(true)}>
              View QR Code
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="glass p-6 rounded-2xl border border-warning/40 bg-warning/5 shadow-soft"
        >
          <div className="flex gap-4">
            <Info className="h-6 w-6 text-warning-dark flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-warning-dark mb-2">Important Payment Reminders</p>
              <ul className="text-sm text-text-secondary space-y-1">
                <li>• Send exactly the downpayment amount ({settings.downpaymentPercentage}%) via GCash or Maya only</li>
                <li>• Keep the transaction reference number for verification</li>
                <li>• Orders without verified downpayment will not be prepared</li>
                <li>• Remaining balance ({100 - settings.downpaymentPercentage}%) payable in cash at pickup</li>
                <li>• Downpayment is non-refundable for no-shows</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="mb-10" aria-labelledby="reminders-heading">
        <motion.h2
          id="reminders-heading"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-2xl font-bold text-ink text-center mb-8"
        >
          Pickup Reminders
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settings.pickupReminders.map((reminder: string, index: number) => (
            <motion.div
              key={reminder}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="glass p-4 rounded-xl border border-white/60 flex items-start gap-3 shadow-soft"
            >
              <CheckCircle className="h-5 w-5 text-success flex-shrink-0 mt-0.5" />
              <p className="text-text-secondary">{reminder}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section aria-labelledby="contact-heading">
        <motion.h2
          id="contact-heading"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="font-display text-2xl font-bold text-ink text-center mb-8"
        >
          Need Help?
        </motion.h2>

        <div className="glass p-8 rounded-2xl border border-white/60 shadow-soft-lg text-center">
          <p className="text-text-secondary mb-6">Have questions about your pickup? Contact us:</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href={`tel:${settings.phone}`} className="btn-primary">
              <Phone className="h-5 w-5" />
              Call {settings.phone}
            </a>
            <a href={`mailto:${settings.email}`} className="btn-outline">
              <Mail className="h-5 w-5" />
              Email Us
            </a>
          </div>
        </div>
      </section>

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

'use client';

import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useSettingsStore } from '@/services/settings';

export default function TermsPage() {
  const { settings } = useSettingsStore();

  return (
    <div className="container-custom py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto"
      >
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 bg-warning/10 text-warning-dark px-4 py-2 rounded-full text-sm font-medium mb-6 border border-warning/20">
            <AlertTriangle className="h-4 w-4" />
            Draft for Owner Review
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink mb-4">Terms of Service</h1>
          <p className="text-text-muted">{settings.businessName} — Effective Date: {new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg space-y-8">
          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">1. Orders and Payments</h2>
            <ul className="list-disc list-inside space-y-3 text-text-secondary leading-relaxed">
              <li><strong>Pre-Ordering:</strong> All orders are pre-orders for pickup at our restaurant. We do not offer delivery.</li>
              <li><strong>Downpayment:</strong> A {settings.downpaymentPercentage}% downpayment is required at checkout via GCash or Maya only. The exact amount will be shown at checkout.</li>
              <li><strong>Payment Methods:</strong> Downpayments accepted via GCash or Maya only. Provide the transaction reference number for verification.</li>
              <li><strong>Verification:</strong> Orders remain in "Awaiting Downpayment Verification" status until our team confirms your payment. Orders without verified downpayment will not be prepared.</li>
              <li><strong>Balance Payment:</strong> The remaining {100 - settings.downpaymentPercentage}% balance is payable in cash at the pickup counter.</li>
              <li><strong>Reference Numbers:</strong> Each payment reference number can only be used once. Duplicate references will be rejected.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">2. Pickup</h2>
            <ul className="list-disc list-inside space-y-3 text-text-secondary leading-relaxed">
              <li><strong>Hours:</strong> Pickup is available {settings.pickupHours}.</li>
              <li><strong>Location:</strong> {settings.pickupCounter} at {settings.address}.</li>
              <li><strong>Identification:</strong> Bring a valid government-issued ID and your Order ID or 4-character Pickup Code.</li>
              <li><strong>Time Window:</strong> Arrive within your scheduled pickup window. Slots are 30 minutes each.</li>
              <li><strong>Hold Time:</strong> Orders are held for {settings.holdTimeMinutes} minutes past your scheduled pickup time. After this, the order may be cancelled or marked as no-show.</li>
              <li><strong>No-Shows:</strong> If you do not pick up within the hold time, your order is marked as "No-Show" and the downpayment is forfeited (non-refundable).</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">3. Cancellations</h2>
            <ul className="list-disc list-inside space-y-3 text-text-secondary leading-relaxed">
              <li><strong>Customer Cancellation:</strong> You may cancel your order only while it is in "Awaiting Downpayment Verification" status. A reason is required.</li>
              <li><strong>After Verification:</strong> Once your downpayment is verified and the order is "Confirmed", you cannot cancel through the website. Contact us directly for assistance.</li>
              <li><strong>Restaurant Cancellation:</strong> We may cancel orders due to restaurant closure, item unavailability, or other operational reasons. You will be notified and your downpayment refunded.</li>
              <li><strong>No-Show Forfeiture:</strong> Downpayments are non-refundable for no-shows per our policy.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">4. User Accounts</h2>
            <ul className="list-disc list-inside space-y-3 text-text-secondary leading-relaxed">
              <li>You must provide accurate information when registering.</li>
              <li>Mobile numbers must be in Philippine format (09XXXXXXXXX).</li>
              <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
              <li>We reserve the right to suspend or terminate accounts for fraudulent activity or violation of these terms.</li>
              <li>Demo notice: This is a prototype. Do not use real passwords.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">5. Contact Form</h2>
            <ul className="list-disc list-inside space-y-3 text-text-secondary leading-relaxed">
              <li>Messages submitted via our contact form are stored locally and forwarded to our admin dashboard.</li>
              <li>We aim to respond within 1-2 business days.</li>
              <li>Do not submit sensitive personal information (passwords, payment credentials) via the contact form.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">6. Limitation of Liability</h2>
            <p className="text-text-secondary leading-relaxed mb-3">To the maximum extent permitted by Philippine law:</p>
            <ul className="list-disc list-inside space-y-3 text-text-secondary leading-relaxed">
              <li>Our website is provided "as is" without warranties of any kind.</li>
              <li>We are not liable for indirect, incidental, or consequential damages.</li>
              <li>Our total liability shall not exceed the amount you paid for the relevant order.</li>
              <li>We are not responsible for delays caused by payment verification, force majeure, or circumstances beyond our control.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">7. Changes to Terms</h2>
            <p className="text-text-secondary leading-relaxed mb-3">We may modify these Terms of Service at any time. Changes take effect immediately upon posting. Your continued use of the website constitutes acceptance of the updated terms. We recommend reviewing this page periodically.</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">8. Governing Law</h2>
            <p className="text-text-secondary leading-relaxed">These Terms are governed by the laws of the Republic of the Philippines. Disputes shall be resolved in the courts of Davao City.</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">9. Contact Us</h2>
            <p className="text-text-secondary leading-relaxed">For questions about these Terms of Service:</p>
            <ul className="list-disc list-inside space-y-1 text-text-secondary leading-relaxed mt-2">
              <li><strong>Email:</strong> <a href={`mailto:${settings.email}`} className="text-primary-600 hover:underline">{settings.email}</a></li>
              <li><strong>Phone:</strong> <a href={`tel:${settings.phone}`} className="text-primary-600 hover:underline">{settings.phone}</a></li>
              <li><strong>Address:</strong> {settings.address}</li>
            </ul>
          </section>
        </Card>
      </motion.div>
    </div>
  );
}

'use client';

import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { useSettingsStore } from '@/services/settings';

export default function PrivacyPage() {
  const { settings } = useSettingsStore();

  return (
    <div className="container-custom py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto"
      >
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 bg-warning/10 text-warning px-4 py-2 rounded-full text-sm font-medium mb-6">
            <AlertTriangle className="h-4 w-4" />
            Draft for Owner Review
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink mb-4">Privacy Policy</h1>
          <p className="text-muted">{settings.businessName} — Effective Date: {new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        <Card padding="lg" className="space-y-8 prose prose-purple max-w-none">
          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">1. Information We Collect</h2>
            <p className="text-text leading-relaxed mb-4">We collect the following personal information when you use our pre-ordering website:</p>
            <ul className="list-disc list-inside space-y-2 text-text leading-relaxed">
              <li><strong>Account Information:</strong> Full name, mobile number (09XXXXXXXXX format), email address, and password (in this prototype, credentials are stored in your browser's local storage and are not transmitted to a server)</li>
              <li><strong>Order Information:</strong> Order details, items purchased, quantities, prices, pickup schedule, payment reference numbers, and special instructions</li>
              <li><strong>Payment Information:</strong> GCash or Maya transaction reference numbers (we do not store full payment credentials)</li>
              <li><strong>Messages:</strong> Content submitted through our contact form (name, email, subject, message)</li>
              <li><strong>Usage Data:</strong> Browser storage data for cart persistence, preferences, and session management</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">2. How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-2 text-text leading-relaxed">
              <li>Process and fulfill your pre-orders</li>
              <li>Verify downpayments and manage order status</li>
              <li>Communicate order updates and pickup reminders</li>
              <li>Respond to your inquiries via our contact form</li>
              <li>Improve our website and services</li>
              <li>Comply with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">3. Legal Basis (Philippine Data Privacy Act, RA 10173)</h2>
            <p className="text-text leading-relaxed mb-4">Our processing of your personal data is based on the following legal grounds under the Data Privacy Act of 2012 (Republic Act No. 10173):</p>
            <ul className="list-disc list-inside space-y-2 text-text leading-relaxed">
              <li><strong>Consent:</strong> You provide information voluntarily when creating an account, placing orders, or contacting us</li>
              <li><strong>Contractual Necessity:</strong> Processing is necessary to fulfill your pre-order contract</li>
              <li><strong>Legitimate Interest:</strong> Improving our services and preventing fraud</li>
              <li><strong>Legal Obligation:</strong> Compliance with Philippine tax and consumer protection laws</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">4. Sharing and Disclosure</h2>
            <p className="text-text leading-relaxed mb-4">We do not sell your personal information. We may share data only in these circumstances:</p>
            <ul className="list-disc list-inside space-y-2 text-text leading-relaxed">
              <li>With our staff for order preparation and pickup verification</li>
              <li>With payment verification personnel for downpayment confirmation</li>
              <li>When required by law, regulation, or legal process</li>
              <li>To protect our rights, privacy, safety, or property</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">5. Your Rights</h2>
            <p className="text-text leading-relaxed mb-4">Under the Data Privacy Act, you have the right to:</p>
            <ul className="list-disc list-inside space-y-2 text-text leading-relaxed">
              <li>Access your personal data</li>
              <li>Rectify inaccurate or incomplete data</li>
              <li>Request deletion of your data (subject to legal retention requirements)</li>
              <li>Object to processing</li>
              <li>Data portability</li>
              <li>Lodge a complaint with the National Privacy Commission</li>
            </ul>
            <p className="text-text leading-relaxed mt-4">To exercise these rights, contact us at <a href={`mailto:${settings.email}`} className="text-primary hover:underline">{settings.email}</a>.</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">6. Security</h2>
            <p className="text-text leading-relaxed mb-4"><strong>Important:</strong> This is a prototype website. In this prototype, all data is stored locally in your browser's storage (localStorage/IndexedDB) and is not transmitted to any server. Your data never leaves your device.</p>
            <p className="text-text leading-relaxed">In a production environment, we would implement appropriate technical and organizational security measures including encryption, secure servers, access controls, and regular security assessments.</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">7. Data Retention</h2>
            <p className="text-text leading-relaxed mb-4">In this prototype, data persists in your browser until you clear it. In production, we would retain order records for the period required by Philippine tax law (typically 10 years) and account data while your account is active.</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">8. Changes to This Policy</h2>
            <p className="text-text leading-relaxed mb-4">We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated effective date. We encourage you to review this policy periodically.</p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-ink mb-4">9. Contact Us</h2>
            <p className="text-text leading-relaxed">If you have questions about this Privacy Policy or our data practices, contact us:</p>
            <ul className="list-disc list-inside space-y-1 text-text leading-relaxed mt-2">
              <li><strong>Email:</strong> <a href={`mailto:${settings.email}`} className="text-primary hover:underline">{settings.email}</a></li>
              <li><strong>Phone:</strong> <a href={`tel:${settings.phone}`} className="text-primary hover:underline">{settings.phone}</a></li>
              <li><strong>Address:</strong> {settings.address}</li>
            </ul>
          </section>
        </Card>
      </motion.div>
    </div>
  );
}
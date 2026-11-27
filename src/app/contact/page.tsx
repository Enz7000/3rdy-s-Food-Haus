'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Phone, MapPin, Send, Loader2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Card } from '@/components/ui/Card';
import { useToastStore } from '@/services/toast';
import { useSettingsStore } from '@/services/settings';
import { cn } from '@/lib/utils';

const contactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  mobile: z.string().regex(/^09\d{9}$/, 'Mobile number must be in format 09XXXXXXXXX'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

type ContactFormData = z.infer<typeof contactSchema>;

function ContactForm() {
  const { settings } = useSettingsStore();
  const { addToast } = useToastStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    addToast({ type: 'success', title: 'Message sent!', message: 'We\'ll get back to you within 24 hours.' });
    setSubmitSuccess(true);
    reset();
    setIsSubmitting(false);
  };

  return (
    <div className="container-custom py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <div className="text-center mb-12">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink mb-4">Contact Us</h1>
          <p className="text-text-muted text-lg max-w-2xl mx-auto">Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <Card padding="lg" className="glass text-center rounded-2xl border border-white/60 shadow-soft">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-soft">
              <Phone className="h-7 w-7 text-primary" />
            </div>
            <h3 className="font-semibold text-ink mb-2">Call Us</h3>
            <a href={`tel:${settings.phone}`} className="text-text-muted text-sm">{settings.phone}</a>
            <p className="text-text-muted/60 text-xs mt-1">Available during business hours</p>
          </Card>

          <Card padding="lg" className="glass text-center rounded-2xl border border-white/60 shadow-soft">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-soft">
              <Mail className="h-7 w-7 text-primary" />
            </div>
            <h3 className="font-semibold text-ink mb-2">Email Us</h3>
            <a href={`mailto:${settings.email}`} className="text-text-muted text-sm">{settings.email}</a>
            <p className="text-text-muted/60 text-xs mt-1">We reply within 24 hours</p>
          </Card>

          <Card padding="lg" className="glass text-center rounded-2xl border border-white/60 shadow-soft">
            <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-soft">
              <MapPin className="h-7 w-7 text-primary" />
            </div>
            <h3 className="font-semibold text-ink mb-2">Visit Us</h3>
            <p className="text-text-muted text-sm">{settings.address}</p>
            <p className="text-text-muted/60 text-xs mt-1">{settings.hours}</p>
          </Card>
        </div>

        <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg mb-8">
          {submitSuccess ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-success/20"
              >
                <CheckCircle className="h-8 w-8 text-success" />
              </motion.div>
              <h3 className="font-display text-xl font-bold text-ink mb-2">Message Sent!</h3>
              <p className="text-text-muted mb-6">Thank you for reaching out. We'll get back to you soon.</p>
              <Button onClick={() => setSubmitSuccess(false)} variant="outline">
                Send Another Message
              </Button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Full Name"
                  placeholder="Juan Dela Cruz"
                  error={errors.name?.message}
                  {...register('name')}
                  disabled={isSubmitting}
                  autoComplete="name"
                />

                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  error={errors.email?.message}
                  {...register('email')}
                  disabled={isSubmitting}
                  autoComplete="email"
                />

                <Input
                  label="Mobile Number"
                  placeholder="09XXXXXXXXX"
                  error={errors.mobile?.message}
                  {...register('mobile')}
                  disabled={isSubmitting}
                  autoComplete="tel"
                  maxLength={11}
                />

                <Input
                  label="Subject"
                  placeholder="Inquiry about pre-orders"
                  error={errors.subject?.message}
                  {...register('subject')}
                  disabled={isSubmitting}
                />
              </div>

              <Textarea
                label="Message"
                placeholder="Tell us how we can help you..."
                error={errors.message?.message}
                {...register('message')}
                disabled={isSubmitting}
                rows={5}
              />

              <Button type="submit" className="w-full md:w-auto btn-primary" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message
                    <Send className="h-5 w-5" />
                  </>
                )}
              </Button>
            </form>
          )}
        </Card>

        <Card padding="lg" className="glass rounded-2xl border border-white/60 shadow-soft">
          <div className="flex items-start gap-4">
            <MapPin className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-ink mb-1">Business Hours</h3>
              <div className="grid grid-cols-2 md:grid-cols-7 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-muted">Monday</span>
                  <span className="font-medium text-text-secondary">{settings.hours}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Tuesday</span>
                  <span className="font-medium text-text-secondary">{settings.hours}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Wednesday</span>
                  <span className="font-medium text-text-secondary">{settings.hours}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Thursday</span>
                  <span className="font-medium text-text-secondary">{settings.hours}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Friday</span>
                  <span className="font-medium text-text-secondary">{settings.hours}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Saturday</span>
                  <span className="font-medium text-text-secondary">{settings.hours}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-muted">Sunday</span>
                  <span className="font-medium text-text-secondary">{settings.hours}</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <ContactForm />
  );
}

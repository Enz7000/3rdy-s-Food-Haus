'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { User, Mail, Phone, Save, LogOut, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useRequireAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { toast } from '@/components/ui/Toast';

const settingsSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  email: z.string().email('Invalid email address.'),
  mobile: z.string().min(10, 'Mobile number must be at least 10 digits.'),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const { user, logout, updateProfile, isLoading } = useAuth();
  const router = useRouter();

  useRequireAuth();

  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      mobile: user?.mobile ?? '',
    },
  });

  useEffect(() => {
    if (!user) return;
    form.reset({
      name: user.name,
      email: user.email,
      mobile: user.mobile,
    });
  }, [user, form]);

  if (isLoading || !user) {
    return null;
  }

  const onSubmit = async (data: SettingsFormValues) => {
    setIsSaving(true);
    try {
      await updateProfile({ name: data.name, email: data.email, mobile: data.mobile });
      toast({ type: 'success', title: 'Profile updated', message: 'Your personal information has been saved.' });
    } catch {
      toast({ type: 'error', title: 'Update failed', message: 'Could not save your changes. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="relative w-full overflow-hidden bg-background">
      <div className="container-custom relative z-10 pt-8 md:pt-24 pb-12 md:pb-32">
        <Link href="/menu" className="inline-flex items-center gap-2 mb-8 text-text-secondary hover:text-primary-600 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Menu
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="glass-strong rounded-2xl p-6 md:p-8 w-full max-w-md mx-auto shadow-soft-lg border border-white/60"
        >
          <h2 className="font-display font-bold text-2xl md:text-3xl text-ink mb-6 text-center">
            Account Settings
          </h2>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-text-secondary text-sm font-medium flex items-center gap-2">
                <User className="h-4 w-4 text-primary-600" /> Full Name
              </label>
              <input
                {...form.register('name')}
                className="w-full px-4 py-2.5 rounded-xl border border-white/60 bg-white/40 text-text-primary focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
                placeholder="Your full name"
              />
              {form.formState.errors.name && (
                <p className="text-error text-xs">{form.formState.errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-text-secondary text-sm font-medium flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary-600" /> Email Address
              </label>
              <input
                {...form.register('email')}
                className="w-full px-4 py-2.5 rounded-xl border border-white/60 bg-white/40 text-text-primary focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
                placeholder="you@example.com"
              />
              {form.formState.errors.email && (
                <p className="text-error text-xs">{form.formState.errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-text-secondary text-sm font-medium flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary-600" /> Mobile Number
              </label>
              <input
                {...form.register('mobile')}
                className="w-full px-4 py-2.5 rounded-xl border border-white/60 bg-white/40 text-text-primary focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all"
                placeholder="09123456789"
              />
              {form.formState.errors.mobile && (
                <p className="text-error text-xs">{form.formState.errors.mobile.message}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSaving}
              className="w-full btn-primary"
            >
              {isSaving ? 'Saving...' : <><Save className="h-4 w-4 mr-2" /> Save Changes</>}
            </Button>

            <div className="pt-4 border-t border-white/60 flex items-center gap-2 text-center">
              <button
                onClick={() => logout()}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-error hover:bg-error/10 transition-colors flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" />
                Log Out
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}

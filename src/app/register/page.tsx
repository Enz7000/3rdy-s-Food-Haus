'use client';

import { useState, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/hooks/useAuth';
import { useToastStore } from '@/services/toast';
import { cn } from '@/lib/utils';
import { Image } from '@/components/ui/Image';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    mobile: z.string().regex(/^09\d{9}$/, 'Mobile number must be in format 09XXXXXXXXX'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

function RegisterForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/menu';
  const { register: registerUser, isLoading: authLoading } = useAuth();
  const { addToast } = useToastStore();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const password = watch('password');

  const onSubmit = async (data: RegisterFormData) => {
    setIsSubmitting(true);
    const success = await registerUser(data);
    if (success) {
      addToast({ type: 'success', title: 'Account created!', message: 'Welcome to 3RDY\'S Food House.' });
      router.push(callbackUrl);
    } else {
      addToast({ type: 'error', title: 'Registration failed', message: 'An account with this email already exists.' });
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <Link href="/" className="inline-flex items-center gap-2 mb-8" aria-label="3RDY'S Food House Home">
            <Image src="logo.png" alt="" width={56} height={56} className="rounded-xl shadow-soft" priority />
            <span className="font-display font-semibold text-2xl text-ink">3RDY'S Food House</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-ink mb-2">Create Account</h1>
          <p className="text-text-muted">Join us and start pre-ordering your favorite meals</p>
        </div>

        <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <Input
              label="Full Name"
              placeholder="Juan Dela Cruz"
              error={errors.name?.message}
              {...register('name')}
              disabled={isSubmitting || authLoading}
              autoComplete="name"
            />

            <Input
              label="Mobile Number"
              placeholder="09XXXXXXXXX"
              error={errors.mobile?.message}
              {...register('mobile')}
              disabled={isSubmitting || authLoading}
              autoComplete="tel"
              maxLength={11}
            />

            <Input
              label="Email"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register('email')}
              disabled={isSubmitting || authLoading}
              autoComplete="email"
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                error={errors.password?.message}
                {...register('password')}
                disabled={isSubmitting || authLoading}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-[40px] text-text-muted hover:text-text-secondary transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            <Input
              label="Confirm Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
              disabled={isSubmitting || authLoading}
              autoComplete="new-password"
            />

            <Button type="submit" className="w-full btn-primary" disabled={isSubmitting || authLoading}>
              {isSubmitting || authLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Creating account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>

          <p className="mt-8 text-center text-xs text-text-muted/60">Demo only. Do not use a real password.</p>

          <p className="mt-8 text-center text-text-secondary">
            Already have an account?{' '}
            <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-primary-600 font-medium hover:text-primary-dark">
              Sign in
            </Link>
          </p>
        </Card>
      </motion.div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" /></div>}>
      <RegisterForm />
    </Suspense>
  );
}

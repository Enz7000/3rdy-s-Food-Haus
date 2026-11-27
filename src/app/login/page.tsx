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

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/menu';
  const { login, isLoading: authLoading } = useAuth();
  const { addToast } = useToastStore();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    const success = await login(data.email, data.password);
    if (success) {
      addToast({ type: 'success', title: 'Welcome back!', message: 'You have been logged in successfully.' });
      router.push(callbackUrl);
    } else {
      addToast({ type: 'error', title: 'Login failed', message: 'Invalid email or password. Please try again.' });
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
          <h1 className="font-display text-3xl font-bold text-ink mb-2">Welcome Back</h1>
          <p className="text-text-muted">Sign in to your account to continue</p>
        </div>

        <Card padding="lg" className="glass-strong rounded-2xl border border-white/60 shadow-soft-lg">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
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
                autoComplete="current-password"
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

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-white/60 text-primary focus:ring-primary bg-white/50" />
                <span className="text-sm text-text-secondary">Remember me</span>
              </label>
              <Link href="/forgot-password" className="text-sm text-primary-600 hover:text-primary-dark">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" className="w-full btn-primary" disabled={isSubmitting || authLoading}>
              {isSubmitting || authLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

            <div className="mt-8">
              <p className="text-xs text-text-muted/60 text-center mb-4">Demo only. Do not use a real password.</p>
            </div>

          <p className="mt-8 text-center text-text-secondary">
            Don't have an account?{' '}
            <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-primary-600 font-medium hover:text-primary-dark">
              Create one
            </Link>
          </p>
        </Card>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" /></div>}>
      <LoginForm />
    </Suspense>
  );
}

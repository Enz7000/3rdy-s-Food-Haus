'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Home, Search, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="text-9xl font-display font-bold text-primary/20 mb-4"
        >
          404
        </motion.div>

        <h1 className="font-display text-3xl font-bold text-ink mb-4">Page Not Found</h1>
        <p className="text-text-muted mb-8">
          Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/">
            <Button className="w-full sm:w-auto btn-primary">
              <Home className="h-5 w-5" />
              Back to Home
            </Button>
          </Link>
          <Link href="/menu">
            <Button variant="outline" className="w-full sm:w-auto">
              <Search className="h-5 w-5" />
              Browse Menu
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

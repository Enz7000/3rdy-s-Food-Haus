'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Truck } from 'lucide-react';
import { useAvailableDishes } from '@/services/menu';
import { useSettingsStore } from '@/services/settings';
import type { Dish } from '@/types';
import { Image } from '@/components/ui/Image';
import { FoodCard } from '@/components/FoodCard';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { OrbitCarousel } from '@/components/OrbitCarousel';
import { cn } from '@/lib/utils';

const steps = [
  {
    number: '1',
    title: 'Browse the Menu',
    description: 'Pick your favorite meals and add them to your cart.',
    icon: <span className="text-primary-600">🍽️</span>,
  },
  {
    number: '2',
    title: 'Schedule Pickup',
    description: 'Choose your date and time slot, then pay a 50% downpayment.',
    icon: <Clock className="h-6 w-6 text-primary-600" aria-hidden="true" />,
  },
  {
    number: '3',
    title: 'Pick It Up Fresh',
    description: 'Show your Order ID or Pickup Code at the counter and pay the balance.',
    icon: <Truck className="h-6 w-6 text-primary-600" aria-hidden="true" />,
  },
];

export default function HomePage() {
  const { settings } = useSettingsStore();
  const { dishes, isHydrated } = useAvailableDishes();
  const [activeIndex, setActiveIndex] = useState(0);

  if (!isHydrated) {
    return (
      <section className="relative min-h-[70vh] w-full overflow-hidden bg-background">
        <HeroBlobs />
        <div className="container-custom relative z-10 pt-20 pb-32">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center h-full text-center"
          >
            <div className="glass-strong rounded-2xl p-6 md:p-8 w-full max-w-md animate-pulse" />
            <div className="mt-8 glass-strong rounded-2xl p-6 max-w-md animate-pulse" style={{ opacity: 0.6 }} />
          </motion.div>
        </div>
      </section>
    );
  }

  const sortedDishes = [...dishes].sort((a, b) => (b.sortOrder ?? 0) - (a.sortOrder ?? 0) || a.name.localeCompare(b.name));

  return (
    <section className="relative w-full overflow-hidden bg-background">
      <HeroBlobs />

      <div className="container-custom relative z-10 pt-8 md:pt-24 pb-12 md:pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-12 lg:items-start">
          <div className="lg:order-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-white/70 px-3.5 py-1.5 text-xs font-semibold text-plum uppercase tracking-wider shadow-soft"
            >
              Pre-order &middot; Pickup in Davao
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
              className="font-display text-display-xl md:text-display-lg text-plum leading-tight mb-6 text-balance"
            >
              {settings.tagline}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
              className="text-text-secondary text-lg md:text-xl leading-relaxed mb-8 max-w-md"
            >
              {settings.footerDescription}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: 'easeOut' }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link href="/menu">
                <Button size="lg" className="w-full sm:w-auto btn-primary group">
                  Explore Menu
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/pickup">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  How Pickup Works
                </Button>
              </Link>
            </motion.div>
          </div>

          <div className="lg:order-1 relative">
            <OrbitCarousel activeIndex={activeIndex} onActiveIndexChange={setActiveIndex} />
          </div>
        </div>
      </div>

      <StatsSection dishes={sortedDishes} />
      <HowItWorksSection />
      <FeaturedSection dishes={sortedDishes} />
      <CtaSection />
    </section>
  );
}

function HeroBlobs() {
  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="blob"
          style={{
            width: i === 0 ? '600px' : i === 1 ? '500px' : '420px',
            height: i === 0 ? '600px' : i === 1 ? '500px' : '420px',
            top: i === 0 ? '-12%' : i === 1 ? '35%' : '8%',
            left: i === 0 ? '-10%' : i === 1 ? '50%' : '40%',
            backgroundColor: i === 0 ? '#E3D8FA' : i === 1 ? '#CDB8F5' : '#F3E6FA',
          }}
          animate={{ x: i === 0 ? 0 : i === 1 ? 30 : -26, y: i === 0 ? 0 : i === 1 ? -20 : 14 }}
          transition={{
            duration: i === 0 ? 9 : i === 1 ? 11 : 8,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

function StatsSection({ dishes }: { dishes: Dish[] }) {
  const stats = [
    { value: dishes.length.toString(), label: 'Delicious Dishes' },
    { value: 'Daily', label: '11 AM – 4 AM' },
    { value: '3', label: 'Easy Pickup Steps' },
  ];

  return (
    <section className="py-12 md:py-20 border-y border-white/60 bg-surface/40">
      <div className="container-custom">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="p-4"
            >
              <div className="font-display font-bold text-display-md text-plum mb-1">{stat.value}</div>
              <div className="text-text-muted text-sm font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section className="py-12 md:py-20">
      <div className="container-custom">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-display-lg text-plum mb-4"
          >
            How Pickup Works
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-text-muted max-w-2xl mx-auto"
          >
            Order ahead, pay a downpayment, and collect your meal fresh at the counter.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="w-14 h-14 rounded-full border border-white/60 bg-white/70 flex items-center justify-center shadow-soft">
                {step.icon}
              </div>
              <h3 className="font-display font-semibold text-heading-md text-ink">{step.title}</h3>
              <p className="text-text-secondary text-sm text-center leading-relaxed">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedSection({ dishes }: { dishes: Dish[] }) {
  const featured = dishes.slice(0, 4);

  return (
    <section className="py-12 md:py-20 border-y border-white/60 bg-background">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="font-display text-display-lg text-plum mb-4">Featured Meals</h2>
          <p className="text-text-muted">Our most-loved dishes to start your pre-order</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((dish) => (
            <FoodCard key={dish.id} dish={dish} />
          ))}
        </div>

        <div className="text-center mt-12">
          <Link href="/menu">
            <Button size="lg" className="btn-primary">
              View Full Menu
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function CtaSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-strong rounded-[3rem] p-8 md:p-12 text-center shadow-soft-lg border border-white/70"
        >
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-display-lg text-plum mb-4"
          >
            Ready to Skip the Line?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-text-muted mb-8 max-w-2xl mx-auto text-lg"
          >
            Order ahead and walk straight to the pickup counter. Your meal will be fresh and waiting for you.
          </motion.p>
          <Link href="/menu">
            <Button size="lg" className="btn-primary group">
              Start Pre-Ordering
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Image } from '@/components/ui/Image';
import { Button } from '@/components/ui/Button';
import { useSettingsStore } from '@/services/settings';
import { Target, Eye, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  const { settings } = useSettingsStore();

  return (
    <>
      <section className="relative min-h-[60vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="sizzling-signature-platter.jpg"
            alt="3RDY'S Food House Restaurant"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/60 to-ink/35" />
        </div>

        <div className="container-custom relative z-10 py-20 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 text-balance"
          >
            About Us
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg sm:text-xl text-white/90 max-w-3xl mx-auto"
          >
            {settings.tagline} — A family-owned food business serving delicious meals with warm Filipino hospitality.
          </motion.p>
        </div>
      </section>

      <section className="py-20" aria-labelledby="story-heading">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto space-y-8"
          >
            <h2 id="story-heading" className="font-display text-3xl sm:text-4xl font-bold text-ink text-center mb-10">
              Our Story
            </h2>

            <div className="space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass p-8 rounded-2xl border border-white/60 shadow-soft"
              >
                <p className="text-lg text-text-secondary leading-relaxed">{settings.aboutStory1}</p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="glass p-8 rounded-2xl border border-white/60 shadow-soft"
              >
                <p className="text-lg text-text-secondary leading-relaxed">{settings.aboutStory2}</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20" aria-labelledby="mission-vision-heading">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 id="mission-vision-heading" className="font-display text-3xl sm:text-4xl font-bold text-ink mb-4">
              Mission & Vision
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass p-8 rounded-2xl border border-white/60 h-full shadow-soft"
            >
              <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6 shadow-soft">
                <Target className="h-7 w-7 text-primary" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-ink mb-3">Our Mission</h3>
              <p className="text-text-secondary leading-relaxed">{settings.mission}</p>
            </motion.article>

            <motion.article
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="glass p-8 rounded-2xl border border-white/60 h-full shadow-soft"
            >
              <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-6 shadow-soft">
                <Eye className="h-7 w-7 text-primary" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-ink mb-3">Our Vision</h3>
              <p className="text-text-secondary leading-relaxed">{settings.vision}</p>
            </motion.article>
          </div>
        </div>
      </section>

      <section className="py-20" aria-labelledby="queue-heading">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <h2 id="queue-heading" className="font-display text-3xl sm:text-4xl font-bold text-ink text-center mb-8">
              Why Pre-Order?
            </h2>
            <div className="glass p-8 rounded-2xl border border-white/60 shadow-soft">
              <p className="text-text-secondary leading-relaxed text-lg">{settings.queueExplanation}</p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20" aria-labelledby="cta-heading">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 id="cta-heading" className="font-display text-3xl sm:text-4xl font-bold text-center mb-4 text-ink">
              Experience the Difference
            </h2>
            <p className="text-text-secondary mb-8 max-w-2xl mx-auto text-center">
              Join thousands of satisfied customers who enjoy fresh, delicious meals without the wait.
            </p>
            <Link href="/menu">
              <Button size="lg" className="btn-primary">
                Browse Menu
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </>
  );
}

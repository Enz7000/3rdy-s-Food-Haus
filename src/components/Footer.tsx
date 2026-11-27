'use client';

import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, Facebook, ChevronRight } from 'lucide-react';
import { useSettingsStore } from '@/services/settings';
import { Image } from '@/components/ui/Image';
import { cn } from '@/lib/utils';

export function Footer() {
  const { settings } = useSettingsStore();

  const quickLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About Us' },
    { href: '/menu', label: 'Menu' },
    { href: '/contact', label: 'Contact' },
    { href: '/pickup', label: 'Pickup Info' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
  ];

  const footerLinks = [
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
  ];

  return (
    <footer className="bg-background border-t border-white/60 text-text-secondary pt-16 pb-10">
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-4" aria-label="3RDY'S Food House Home">
              <Image src="logo.png" alt="" width={44} height={44} className="rounded-xl" priority />
              <span className="font-display font-semibold text-heading-sm text-text-primary">3RDY'S Food House</span>
            </Link>
            <p className="text-champagne text-body-sm font-medium mb-3">Love at first Bite</p>
            <p className="text-text-muted text-sm leading-relaxed">
              {settings.footerDescription}
            </p>
          </div>

          <div>
            <h3 className="font-display font-semibold text-heading-sm text-text-primary mb-4">Contact Us</h3>
            <div className="space-y-3 text-text-secondary text-sm">
              <a href={`tel:${settings.phone}`} className="flex items-center gap-3 hover:text-primary-600 transition-colors">
                <Phone className="h-5 w-5 text-primary-600 flex-shrink-0" />
                <span>{settings.phone}</span>
              </a>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-3 hover:text-primary-600 transition-colors">
                <Mail className="h-5 w-5 text-primary-600 flex-shrink-0" />
                <span>{settings.email}</span>
              </a>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary-600 flex-shrink-0 mt-0.5" />
                <span className="leading-relaxed">{settings.address}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-display font-semibold text-heading-sm text-text-primary mb-4">Hours & Location</h3>
            <div className="space-y-3 text-text-secondary text-sm">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-primary-600 flex-shrink-0" />
                <span>{settings.hours}</span>
              </div>
              {settings.googleMapsUrl && (
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 hover:text-primary-600 transition-colors"
                >
                  <MapPin className="h-5 w-5 text-primary-600 flex-shrink-0" />
                  <span>View on Google Maps</span>
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="font-display font-semibold text-heading-sm text-text-primary mb-4">Quick Links</h3>
            <nav className="space-y-2">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2 text-text-secondary hover:text-primary-600 transition-colors text-sm"
                >
                  <ChevronRight className="h-4 w-4 text-champagne" />
                  {link.label}
                </Link>
              ))}
            </nav>
            {settings.facebookUrl && (
              <div className="mt-8">
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-text-secondary hover:text-primary-600 transition-colors text-sm"
                >
                  <Facebook className="h-5 w-5 text-champagne" />
                  Follow us on Facebook
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-white/40 pt-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-text-muted/60 text-sm">
              © {new Date().getFullYear()} 3RDY'S Food House. All Rights Reserved.
            </p>
            <div className="flex items-center gap-4 text-text-muted/60 text-sm">
              {footerLinks.map((link) => (
                <Link key={link.href} href={link.href} className="hover:text-text-primary transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

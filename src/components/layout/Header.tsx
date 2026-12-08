'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import Navigation from './Navigation';
import MobileMenu from './MobileMenu';
import { PHONE, PHONE_LINK, SITE_NAME } from '@/lib/constants';
import { useEstimateHref } from '@/lib/useEstimateHref';

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const estimateHref = useEstimateHref();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          'sticky top-0 left-0 right-0 z-50 transition-all duration-300',
          isScrolled
            ? 'bg-white shadow-lg py-2'
            : 'bg-white py-3'
        )}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center">
              <div className="relative w-24 h-14 sm:w-28 sm:h-16 lg:w-32 lg:h-[76px]">
                <Image
                  src="/images/logo-header.webp"
                  alt={`${SITE_NAME} logo - Licensed siding, windows and doors contractor in Marlborough Massachusetts - HIC #204634 - serving 109 Massachusetts towns`}
                  fill
                  sizes="(max-width: 640px) 96px, (max-width: 1024px) 112px, 128px"
                  className="object-contain"
                  priority
                />
              </div>
            </Link>

            {/* Desktop Navigation - centered */}
            <div className="hidden lg:block">
              <Navigation variant="light" />
            </div>

            {/* Desktop CTA */}
            <div className="hidden lg:flex items-center space-x-3">
              <a
                href={PHONE_LINK}
                data-cta="header"
                className="flex min-h-11 items-center px-5 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-900 rounded-full font-bold text-sm hover:shadow-lg transition-all"
              >
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                </svg>
                {PHONE}
              </a>
              <a
                href={estimateHref}
                data-cta="header_estimate"
                className="flex min-h-11 items-center px-5 py-2.5 rounded-full bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition-colors"
              >
                Free Estimate
              </a>
            </div>

            {/* Mobile: call + menu, both 44x44 touch targets */}
            <div className="flex items-center gap-1 lg:hidden">
              <a
                href={PHONE_LINK}
                data-cta="header"
                aria-label={`Call ${PHONE}`}
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-900 hover:text-amber-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                </svg>
              </a>
              <button
                className="flex h-11 w-11 items-center justify-center text-slate-700 hover:text-amber-600 transition-colors"
                onClick={() => setIsMobileMenuOpen(true)}
                aria-label="Open menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
    </>
  );
}

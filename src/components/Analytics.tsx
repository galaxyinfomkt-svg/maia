'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { OPEN_CHAT_EVENT } from '@/components/ChatWidget';

/**
 * Google Analytics 4 (and, optionally, the Meta Pixel).
 *
 * Everything in this file is inert until NEXT_PUBLIC_GA_MEASUREMENT_ID is set
 * to a real "G-..." id in the Vercel project: no script is loaded, no listener
 * sends anything and sendEvent() returns at once.
 *
 * Event plan (the three marked * are the conversions to flag in GA4):
 *   generate_lead *  /thank-you/ opens after the estimate form is sent
 *   phone_click   *  any tel: link
 *   chat_open     *  a "Chat" button is pressed
 *   cta_click        an estimate button (#estimate or /contact/)
 *   email_click      any mailto: link
 *   form_view        the estimate form scrolls into view
 *   form_start       focus enters the estimate form
 *
 * One delegated listener does all the click events, keyed on the link itself
 * (href) and on the nearest data-cta attribute for the location. There are no
 * per-button onClick handlers, so nothing is counted twice.
 */

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';
export const GA_ENABLED = /^G-[A-Z0-9]{6,}$/.test(GA_ID) && GA_ID !== 'G-XXXXXXXXXX';

const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '';
const META_ENABLED = /^[0-9]{8,}$/.test(META_PIXEL_ID);

/** sessionStorage keys shared with /thank-you/. */
export const LAST_PAGE_KEY = 'maia_last_page';
export const LEAD_SENT_KEY = 'maia_lead_sent';

type EventParams = Record<string, string | number | undefined>;

interface AnalyticsWindow {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
}

/** Send a GA4 event. Does nothing while analytics is not configured. */
export function sendEvent(name: string, params: EventParams = {}): void {
  if (!GA_ENABLED || typeof window === 'undefined') return;
  const w = window as unknown as AnalyticsWindow;
  const layer = (w.dataLayer = w.dataLayer || []);
  if (!w.gtag) {
    // Same queue function the GA snippet defines: it must push `arguments`.
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      layer.push(arguments);
    };
  }
  w.gtag('event', name, params);
}

// A type alias, not an interface: it has to be assignable to EventParams.
export type PageContext = {
  page_type: string;
  service?: string;
  city?: string;
};

/** What kind of page a path is, read from the URL alone. */
export function pageContext(pathname: string): PageContext {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return { page_type: 'home' };
  const [first, second, third] = parts;
  if (first === 'services') {
    if (third) return { page_type: 'service_city', service: second, city: third };
    if (second) return { page_type: 'service', service: second };
    return { page_type: 'services' };
  }
  if (first === 'cities') return second ? { page_type: 'city', city: second } : { page_type: 'cities' };
  if (first === 'blog') return { page_type: second ? 'article' : 'blog' };
  if (first === 'projects') return { page_type: second ? 'project' : 'projects' };
  if (first === 'reviews') return { page_type: 'reviews' };
  if (first === 'contact') return { page_type: 'contact' };
  if (first === 'about') return { page_type: 'about' };
  if (first === 'thank-you') return { page_type: 'thank_you' };
  return { page_type: 'other' };
}

function linkLocation(el: Element): string {
  const tagged = el.closest('[data-cta]');
  if (tagged) return tagged.getAttribute('data-cta') || 'inline';
  if (el.closest('header')) return 'header';
  if (el.closest('footer')) return 'footer';
  return 'inline';
}

function GoogleAnalytics() {
  if (!GA_ENABLED) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
        `}
      </Script>
    </>
  );
}

function MetaPixel() {
  if (!META_ENABLED) return null;
  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${META_PIXEL_ID}');
        fbq('track', 'PageView');
      `}
    </Script>
  );
}

export default function Analytics() {
  const pathname = usePathname() || '/';

  // Remember the last real page, so /thank-you/ can say where the lead came from.
  useEffect(() => {
    const context = pageContext(pathname);
    if (context.page_type === 'thank_you') return;
    try {
      window.sessionStorage.setItem(LAST_PAGE_KEY, JSON.stringify(context));
      window.sessionStorage.removeItem(LEAD_SENT_KEY);
    } catch {
      /* storage blocked: the lead event simply goes without its origin */
    }
  }, [pathname]);

  // Clicks: phone, email and estimate buttons.
  useEffect(() => {
    if (!GA_ENABLED) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const el = target && target.closest ? target.closest('a,button') : null;
      if (!el) return;
      const href = el.getAttribute('href') || '';
      const base: EventParams = { link_location: linkLocation(el), ...pageContext(window.location.pathname) };
      if (href.startsWith('tel:')) {
        sendEvent('phone_click', base);
      } else if (href.startsWith('mailto:')) {
        sendEvent('email_click', base);
      } else if (href.includes('#estimate') || href.startsWith('/contact')) {
        sendEvent('cta_click', { ...base, cta_text: (el.textContent || '').trim().slice(0, 60) });
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Chat opened on request.
  useEffect(() => {
    if (!GA_ENABLED) return;
    const onChat = () => sendEvent('chat_open', pageContext(window.location.pathname));
    window.addEventListener(OPEN_CHAT_EVENT, onChat);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onChat);
  }, []);

  // Estimate form: seen, and started (focus moves into its iframe).
  useEffect(() => {
    if (!GA_ENABLED || typeof IntersectionObserver === 'undefined') return;
    const forms = Array.from(document.querySelectorAll('[data-estimate-form]'));
    if (forms.length === 0) return;
    const context = pageContext(pathname);

    let viewed = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (viewed || !entries.some((entry) => entry.isIntersecting)) return;
        viewed = true;
        sendEvent('form_view', context);
        observer.disconnect();
      },
      { threshold: 0.3 }
    );
    forms.forEach((form) => observer.observe(form));

    let started = false;
    const onBlur = () => {
      if (started) return;
      const active = document.activeElement;
      if (active && active.tagName === 'IFRAME' && active.closest('[data-estimate-form]')) {
        started = true;
        sendEvent('form_start', context);
      }
    };
    window.addEventListener('blur', onBlur);

    return () => {
      observer.disconnect();
      window.removeEventListener('blur', onBlur);
    };
  }, [pathname]);

  return (
    <>
      <GoogleAnalytics />
      <MetaPixel />
    </>
  );
}

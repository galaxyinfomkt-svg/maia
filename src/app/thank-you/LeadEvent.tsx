'use client';

import { useEffect } from 'react';
import { sendEvent, LAST_PAGE_KEY, LEAD_SENT_KEY } from '@/components/Analytics';

/**
 * Fires generate_lead once when /thank-you/ opens, with the page the visitor
 * sent the form from. Reloading the page does not count the lead again.
 * Inert until Google Analytics is configured (see Analytics.tsx).
 */
export default function LeadEvent() {
  useEffect(() => {
    let origin: Record<string, string | undefined> = {};
    try {
      if (window.sessionStorage.getItem(LEAD_SENT_KEY)) return;
      window.sessionStorage.setItem(LEAD_SENT_KEY, '1');
      origin = JSON.parse(window.sessionStorage.getItem(LAST_PAGE_KEY) || '{}');
    } catch {
      /* storage blocked: send the event without its origin */
    }
    sendEvent('generate_lead', {
      form_id: 'estimate',
      lead_source: 'website_form',
      page_type: origin.page_type,
      service: origin.service,
      city: origin.city,
    });
  }, []);

  return null;
}

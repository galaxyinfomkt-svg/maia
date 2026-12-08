'use client';

import { useEffect } from 'react';

const FORM_ID = 'OSOLXmA2wmcc6dwjRqpi';

interface ContactFormProps {
  /** Lazy-load the iframe: for forms that sit far below the first screen. */
  lazy?: boolean;
}

/**
 * The Bee Pro Hub estimate form.
 *
 * The iframe is in the HTML from the start (it used to be injected after
 * 500ms, leaving a hole) and its final height is reserved up front: the form
 * grows to about 725px on a phone and needs about 590px on a desktop, while
 * the old code reserved 440px, so the page jumped 285px on a phone and the
 * form scrolled inside itself on a desktop. min-height wins over the inline
 * height the embed script sets, which ends both.
 *
 * Use one form per page: the embed script addresses the iframe by its id.
 */
export default function ContactForm({ lazy = false }: ContactFormProps) {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://lp.beeprohub.com/js/form_embed.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  return (
    <div data-estimate-form="" className="w-full min-h-[725px] lg:min-h-[600px]">
      <iframe
        src={`https://lp.beeprohub.com/widget/form/${FORM_ID}`}
        className="block w-full h-[725px] min-h-[725px] lg:h-[600px] lg:min-h-[600px]"
        style={{ border: 'none', borderRadius: '3px' }}
        loading={lazy ? 'lazy' : 'eager'}
        id={`inline-${FORM_ID}`}
        data-layout="{'id':'INLINE'}"
        data-trigger-type="alwaysShow"
        data-trigger-value=""
        data-activation-type="alwaysActivated"
        data-activation-value=""
        data-deactivation-type="neverDeactivate"
        data-deactivation-value=""
        data-form-name="Form 0"
        data-height="440"
        data-layout-iframe-id={`inline-${FORM_ID}`}
        data-form-id={FORM_ID}
        title="Free estimate request form - Maia Construction"
      />
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';

/** Fired by any "Chat" button on the site. See ChatButton.tsx. */
export const OPEN_CHAT_EVENT = 'maia:open-chat';

/**
 * The chat is loaded only when the visitor asks for it.
 *
 * It used to load after 5 seconds or on the first scroll/tap, and its welcome
 * bubble opened by itself on top of the estimate form: on a phone it covered
 * 100% of the submit button. Nothing loads here until a ChatButton fires
 * OPEN_CHAT_EVENT, so the form is never covered by something nobody asked for.
 */
export default function ChatWidget() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const open = () => setShouldLoad(true);
    window.addEventListener(OPEN_CHAT_EVENT, open, { once: true });
    return () => window.removeEventListener(OPEN_CHAT_EVENT, open);
  }, []);

  useEffect(() => {
    if (!shouldLoad) return;

    const script = document.createElement('script');
    script.src = 'https://widgets.leadconnectorhq.com/loader.js';
    script.setAttribute('data-resources-url', 'https://widgets.leadconnectorhq.com/chat-widget/loader.js');
    script.setAttribute('data-widget-id', '679401e4ae907c375b57f661');
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, [shouldLoad]);

  return null;
}

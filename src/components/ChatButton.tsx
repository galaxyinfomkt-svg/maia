'use client';

import { OPEN_CHAT_EVENT } from '@/components/ChatWidget';

interface ChatButtonProps {
  className?: string;
  label?: string;
  /** Where the button sits, reported with the chat_open event. */
  location?: string;
}

/** Loads the chat widget on request. The widget itself appears bottom-right. */
export default function ChatButton({
  className,
  label = 'Chat with us',
  location = 'footer',
}: ChatButtonProps) {
  return (
    <button
      type="button"
      data-cta={`${location}_chat`}
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_CHAT_EVENT))}
    >
      {label}
    </button>
  );
}

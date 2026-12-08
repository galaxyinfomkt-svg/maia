import { PHONE, PHONE_LINK, EMAIL, EMAIL_LINK } from '@/lib/constants';
import { TOWN_COUNT } from '@/lib/site-facts';

/**
 * The strip above the header: the area we serve, how to email us, how to call.
 *
 * On a phone it shows the service area and the phone number only (the email
 * appears from sm up), and the phone link is padded to a 44px touch target.
 * The town count comes from the data (TOWN_COUNT), not from a typed number.
 */
export default function TopBar() {
  return (
    <div className="bg-slate-900 text-white text-xs sm:text-sm">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:gap-x-4 sm:flex-nowrap sm:justify-between">
          {/* Location */}
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <svg
              className="h-4 w-4 shrink-0 text-amber-400"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                clipRule="evenodd"
              />
            </svg>
            <span>Serving {TOWN_COUNT} Massachusetts towns</span>
          </span>

          {/* Email */}
          <a
            href={EMAIL_LINK}
            data-cta="topbar"
            className="hidden min-h-11 items-center gap-1.5 whitespace-nowrap transition-colors hover:text-amber-400 sm:flex"
          >
            <svg
              className="h-4 w-4 shrink-0 text-amber-400"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
            </svg>
            <span>{EMAIL}</span>
          </a>

          {/* Phone */}
          <a
            href={PHONE_LINK}
            data-cta="topbar"
            className="flex min-h-11 items-center gap-1.5 whitespace-nowrap px-1 font-semibold transition-colors hover:text-amber-400"
          >
            <svg
              className="h-4 w-4 shrink-0 text-amber-400"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
            </svg>
            <span>{PHONE}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

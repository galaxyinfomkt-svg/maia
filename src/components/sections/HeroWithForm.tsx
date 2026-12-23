import { heroSrcSet } from '@/lib/heroImages';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui';
import ContactForm from '@/components/forms/ContactForm';
import { IMAGES } from '@/lib/constants';
import Link from 'next/link';
import ProofLine from '@/components/ProofLine';

interface HeroWithFormProps {
  title: React.ReactNode;
  subtitle?: string;
  badge?: string;
  backgroundImage?: string;
  className?: string;
}

export default function HeroWithForm({
  title,
  subtitle,
  badge,
  backgroundImage = IMAGES.hero,
  className,
}: HeroWithFormProps) {
  return (
    <section
      className={cn(
        'relative lg:min-h-[85vh] flex items-center pt-4 lg:pt-20 pb-8 lg:pb-12',
        className
      )}
    >
      {/* Background image — the LCP element on every page that uses this hero.
          A plain <img> rather than next/image because the project runs with
          images.unoptimized, so next/image emits a single full-size source and
          no srcset. A phone was downloading the 1080px file to paint it at
          ~400px wide. The variants below are the same image at smaller sizes,
          so the browser picks the smallest one that still covers the viewport
          at full pixel density — the rendered result is identical. */}
      <div className="absolute inset-0">
        <img
          src={backgroundImage}
          srcSet={heroSrcSet(backgroundImage)}
          sizes="100vw"
          alt="Professional siding, window and door installation across Massachusetts by Maia Construction, a licensed contractor based in Charlton"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>

      {/* Subtle dark gradient for text readability only - no color tint */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/20" />
      {/* On a phone the form and the proof line stack over the photo: darken it evenly. */}
      <div className="absolute inset-0 bg-black/40 lg:hidden" />

      {/* Content */}
      <div className="relative z-10 w-full px-4 lg:px-8 py-4 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-12 items-center max-w-7xl mx-auto">
          {/* Left: Content */}
          <div className="text-white space-y-3 lg:space-y-8">
            {badge && (
              <Badge variant="amber">
                {badge}
              </Badge>
            )}

            <h1 className="text-2xl sm:text-3xl md:text-4xl xl:text-5xl font-bold leading-tight">
              {title}
            </h1>

            {subtitle && (
              <p className="text-base md:text-xl text-white/90 font-light leading-snug lg:leading-relaxed">
                {subtitle}
              </p>
            )}

          </div>

          {/* Right: Contact Form */}
          {/* The estimate form and its proof line are the same on every page,
              so they sit in an aside with a footer, outside the page's own text. */}
          <aside id="estimate" aria-label="Free estimate request" className="scroll-mt-28">
            <ContactForm />
            <footer>
              <ProofLine tone="dark" className="mt-2" />
              <p className="text-sm text-white/80">
                No obligation. We never share your details.{' '}
                <Link href="/privacy/" className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-white">
                  Privacy
                </Link>
              </p>
            </footer>
          </aside>
        </div>
      </div>
    </section>
  );
}

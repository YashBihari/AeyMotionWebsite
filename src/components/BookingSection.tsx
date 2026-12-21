import { useEffect, useRef } from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';
import RollingLabel from './RollingLabel';
import AeymotionBackground from './AeymotionBackground';
import { CAL_LINK, CAL_NAMESPACE, CAL_ORIGIN, DIRECT_CONTACT } from '../data/config';

type CalQueueFn = ((...args: unknown[]) => void) & {
  q?: unknown[];
  loaded?: boolean;
  ns?: Record<string, CalQueueFn>;
  config?: {
    forwardQueryParams?: boolean;
    [key: string]: unknown;
  };
};

declare global {
  interface Window {
    Cal?: CalQueueFn;
  }
}

const CAL_EMBED_SCRIPT_SRC = `${CAL_ORIGIN}/embed/embed.js`;

function initCalEmbed(inlineContainer: HTMLDivElement | null) {
  if (typeof window === 'undefined') return;

  const push = (target: CalQueueFn, args: IArguments | unknown[]) => {
    target.q = target.q || [];
    target.q.push(args);
  };

  if (!window.Cal) {
    const cal: CalQueueFn = function () {
      const ar = arguments;
      if (!cal.loaded) {
        cal.ns = {};
        cal.q = cal.q || [];
        const existingScript = document.querySelector<HTMLScriptElement>(
          `script[src="${CAL_EMBED_SCRIPT_SRC}"]`
        );
        if (!existingScript) {
          const script = document.createElement('script');
          script.src = CAL_EMBED_SCRIPT_SRC;
          script.async = true;
          document.head.appendChild(script);
        }
        cal.loaded = true;
      }

      if (ar[0] === 'init') {
        const api: CalQueueFn = function () {
          push(api, arguments);
        };
        const namespace = ar[1];
        api.q = api.q || [];
        if (typeof namespace === 'string') {
          cal.ns = cal.ns || {};
          cal.ns[namespace] = cal.ns[namespace] || api;
          push(cal.ns[namespace], ar);
          push(cal, ['initNamespace', namespace]);
        } else {
          push(cal, ar);
        }
        return;
      }

      push(cal, ar);
    };

    window.Cal = cal;
  }

  const Cal = window.Cal;
  Cal.config = Cal.config || {};
  Cal.config.forwardQueryParams = true;

  if (!Cal.ns?.[CAL_NAMESPACE]) {
    Cal('init', CAL_NAMESPACE, { origin: CAL_ORIGIN });
  }

  const calNs = Cal.ns?.[CAL_NAMESPACE];
  if (!calNs) return;

  calNs('ui', {
    hideEventTypeDetails: false,
    layout: 'month_view',
    theme: 'light',
  });

  if (inlineContainer && inlineContainer.dataset.calMounted !== 'true') {
    inlineContainer.dataset.calMounted = 'true';
    calNs('inline', {
      elementOrSelector: inlineContainer,
      calLink: CAL_LINK,
      config: {
        layout: 'month_view',
        useSlotsViewOnSmallScreen: 'true',
        theme: 'light',
      },
    });
  }
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

const CONTACT_BUTTON_CLASS =
  'group/roll inline-flex items-center justify-center gap-1.5 rounded-full border border-neutral-300/85 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 shadow-xs transition-colors duration-200 hover:border-[#8C4BFF]/55 hover:bg-neutral-50 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7138BB]';

export default function BookingSection() {
  const inlineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    initCalEmbed(inlineRef.current);
  }, []);

  return (
    <section
      id="booking"
      aria-labelledby="booking-title"
      className="relative scroll-mt-24 pt-[88px] md:pt-[120px] pb-12 md:pb-16 font-sans"
    >
      <AeymotionBackground variant="booking" />

      <div className="relative z-10 mx-auto max-w-6xl px-6 md:px-12">
        {/* Heading & Intro */}
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="booking-title"
            className="text-[1.6875rem] sm:text-[2.125rem] md:text-[2.625rem] lg:text-[3rem] aey-heading text-neutral-900"
          >
            Let’s talk
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-neutral-600 md:text-base">
            Grab a time below to walk us through your product and launch date.
            <br className="hidden sm:block" /> We’ll map out the best video format and send a clear quote.
          </p>

          {/* Direct async messaging buttons */}
          <p className="mt-7 text-xs font-medium tracking-wide text-neutral-500 sm:text-sm">
            Skip the call? Send a quick message:
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <a
              href={DIRECT_CONTACT.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Message Yash on LinkedIn"
              className={CONTACT_BUTTON_CLASS}
            >
              <LinkedInIcon className="h-3.5 w-3.5 shrink-0 text-neutral-900" />
              <RollingLabel text="LinkedIn" />
              <ArrowUpRight size={12} aria-hidden="true" className="text-neutral-400 transition-colors group-hover/roll:text-neutral-700" />
            </a>

            <a
              href={DIRECT_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Message us on WhatsApp at ${DIRECT_CONTACT.whatsappNumber}`}
              className={CONTACT_BUTTON_CLASS}
            >
              <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-neutral-900" />
              <RollingLabel text="WhatsApp" />
              <ArrowUpRight size={12} aria-hidden="true" className="text-neutral-400 transition-colors group-hover/roll:text-neutral-700" />
            </a>

            <a
              href={`mailto:${DIRECT_CONTACT.email}`}
              className={CONTACT_BUTTON_CLASS}
            >
              <Mail size={13} aria-hidden="true" className="shrink-0 text-neutral-900" />
              <RollingLabel text={DIRECT_CONTACT.email} />
              <ArrowUpRight size={12} aria-hidden="true" className="text-neutral-400 transition-colors group-hover/roll:text-neutral-700" />
            </a>
          </div>
        </div>

        {/* Inline Cal.com Embed */}
        <div className="mx-auto mt-10 max-w-5xl overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-xs">
          <div
            ref={inlineRef}
            id="aeymotion-cal-inline"
            className="min-h-[620px] w-full overflow-auto"
          />
        </div>
      </div>
    </section>
  );
}

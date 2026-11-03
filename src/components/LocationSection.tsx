'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';

const locations = [
  {
    title: 'At Funky Studio',
    description: 'In-person sessions in a fully equipped, professional studio environment.',
    prices: ['60 min / EUR 65'],
    image: '/location-funky-studio.jpg',
    address: 'Carrer de Roc Boronat, 1, 08005 Barcelona',
  },
  {
    title: 'Online Sessions',
    description: 'Guided virtual sessions tailored to your needs, wherever you are.',
    prices: ['60 min / EUR 50'],
    image: '/location-online-sessions.jpg',
  },
  {
    title: 'At your place',
    description: 'Personalized treatment delivered in the comfort of your home.',
    prices: ['60 min / EUR 120'],
    image: '/location-at-your-place.jpg',
  },
];

export default function LocationSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const imageRef = useRef<HTMLDivElement>(null);
  const quickX = useRef<gsap.QuickToFunc | null>(null);
  const quickY = useRef<gsap.QuickToFunc | null>(null);

  // Track the cursor continuously (not just while hovering) so the preview
  // image is already at the right spot the moment it fades in on hover,
  // instead of popping in from a stale position.
  useEffect(() => {
    const el = imageRef.current;
    if (!el) return;

    gsap.set(el, { xPercent: -50, yPercent: -50 });
    quickX.current = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    quickY.current = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });

    const onMouseMove = (e: MouseEvent) => {
      quickX.current?.(e.clientX);
      quickY.current?.(e.clientY);
    };

    window.addEventListener('mousemove', onMouseMove);
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  const active = locations[activeIndex];

  return (
    <section data-nav-theme="light" className="py-12 md:py-20 bg-[#EDE8DF] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="font-syne text-lg font-bold text-funky-black mb-20 sm:mb-16 tracking-wide">\Location of your choice</p>

        {/* List of location options — text stays left-aligned within the block,
            but the block itself is centered in the page on desktop (lg:w-fit,
            lg:mx-auto). Mobile stays full-width instead, since each item gets
            its own static photo there (see below) rather than the desktop
            hover-preview, so there's no "shrink to the longest title" reason
            to center it. */}
        <div className="flex flex-col items-start justify-center gap-10 lg:gap-[35px] w-full lg:w-fit lg:mx-auto">
          {locations.map((loc, i) => (
            <div key={loc.title} className="w-full lg:w-auto lg:contents">
              <button
                type="button"
                onMouseEnter={() => { setActiveIndex(i); setHovering(true); }}
                onMouseLeave={() => setHovering(false)}
                onFocus={() => setActiveIndex(i)}
                onClick={() => setActiveIndex(i)}
                className={`text-left font-syne font-semibold leading-tight text-funky-black transition-opacity duration-300 opacity-100 ${activeIndex === i ? 'lg:opacity-100' : 'lg:opacity-30'}`}
              >
                <span className="block text-3xl sm:text-4xl md:text-5xl">{loc.title}</span>
                <span className="block text-sm sm:text-base font-normal text-gray-500 mt-1">
                  {loc.prices.join(' · ')}
                </span>
                {loc.address && (
                  <span className="block text-xs sm:text-sm font-normal text-gray-400 mt-1">
                    {loc.address}
                  </span>
                )}
              </button>

              {/* Static photo under each location — mobile/tablet only
                  (desktop keeps the cursor-following hover preview below
                  instead). Matches Figma's dedicated mobile frame (node
                  4645:87): a fixed-height photo directly under title+price,
                  not the hover-driven single preview desktop uses. */}
              <div className="lg:hidden relative w-full aspect-[366/220] mt-4 overflow-hidden rounded-[6px]">
                <Image src={loc.image} alt="" fill sizes="100vw" className="object-cover" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview image that trails the cursor while a location is hovered — desktop only.
          mix-blend-darken sinks it behind the black list text: darken always keeps
          whichever pixel is darker, and black text is darker than any photo pixel,
          so the words stay legible on top without needing real z-index stacking. */}
      <div
        ref={imageRef}
        aria-hidden
        className="hidden lg:block fixed top-0 left-0 z-0 mix-blend-darken pointer-events-none overflow-hidden transition-opacity duration-300"
        style={{ width: 280, aspectRatio: '648 / 400', opacity: hovering ? 1 : 0 }}
      >
        <Image src={active.image} alt="" fill sizes="280px" className="object-cover" />
      </div>
    </section>
  );
}

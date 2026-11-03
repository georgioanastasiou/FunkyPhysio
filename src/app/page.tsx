import { Metadata } from 'next';
import HomeClient from './HomeClient';

// This file stays a thin server component (no 'use client') specifically so
// it can export its own metadata — the homepage previously had no page-level
// metadata at all and silently inherited the root layout's generic title and
// its canonical of '/', which every other page *also* inherited unchanged.
// That's what was telling Google every page on the site was a duplicate of
// the homepage. All the actual page content/animation lives in HomeClient.
export const metadata: Metadata = {
  // Literal replacement, not "X | Funky Physio" — the brand name is dropped
  // here on purpose in favor of the locally-searched term.
  title: { absolute: 'English-Speaking Physiotherapist in Poblenou, Barcelona' },
  description: 'George Anastasiou — English-speaking physiotherapist at Carrer de Roc Boronat 1, Poblenou, Barcelona. Sports injury rehab, manual therapy and personalized treatment plans.',
  alternates: { canonical: '/' },
};

export default function Page() {
  return <HomeClient />;
}

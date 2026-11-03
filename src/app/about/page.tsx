import { Metadata } from 'next';
import AboutClient from './AboutClient';

export const metadata: Metadata = {
  title: 'About George Anastasiou',
  description: 'Meet George Anastasiou — former professional basketball player turned English-speaking physiotherapist in Poblenou, Barcelona. His background, training and approach to treatment.',
  alternates: { canonical: '/about' },
};

export default function Page() {
  return <AboutClient />;
}

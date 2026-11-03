import { Metadata } from 'next';
import ContactClient from './ContactClient';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with Funky Physio at Carrer de Roc Boronat 1, Poblenou, Barcelona, or book an online session. Call, email, or send a message.',
  alternates: { canonical: '/contact' },
};

export default function Page() {
  return <ContactClient />;
}

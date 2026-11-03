import Link from 'next/link';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Services',
  description: 'Injury Rehabilitation & Prevention, Desk Worker Reset, and Posture Correction Training — one-to-one physiotherapy sessions with George Anastasiou.',
  alternates: { canonical: '/services' },
};

const services = [
  {
    title: 'Injury Rehabilitation & Prevention',
    description: 'A structured, hands-on plan to recover from injury and reduce the risk of it coming back — built around how your body actually moves.',
  },
  {
    title: 'Desk Worker Reset',
    description: 'Targeted mobility and strength work to undo the effects of long hours at a desk — tight hips, rounded shoulders, a stiff neck and lower back.',
  },
  {
    title: 'Posture Correction Training',
    description: 'A postural assessment and corrective exercise program to retrain how you sit, stand and move throughout the day.',
  },
];

export default function Services() {
  return (
    <div className="min-h-screen bg-white">

      {/* Hero */}
      <section data-nav-theme="light" className="bg-[#f5f0eb] pt-32 pb-20 px-4">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs uppercase tracking-[4px] text-gray-400 font-syne mb-6">Services</p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold font-syne text-funky-black leading-tight mb-6">
            One rate, one hour,<br />focused on you
          </h1>
          <p className="text-gray-500 font-syne text-base md:text-lg max-w-xl leading-relaxed">
            Every session runs 60 minutes and costs EUR 65, whichever of these you need.
          </p>
        </div>
      </section>

      <div className="w-full h-px bg-gray-200" />

      {/* Services list */}
      <section data-nav-theme="light" className="bg-white px-4 sm:px-6 lg:px-16 py-16 md:py-20">
        <div className="max-w-4xl mx-auto divide-y divide-gray-200">
          {services.map((service) => (
            <div key={service.title} className="py-12 first:pt-0 last:pb-0">
              <h2 className="font-syne font-semibold text-funky-black text-3xl sm:text-4xl leading-tight mb-2">
                {service.title}
              </h2>
              <p className="font-syne text-sm text-gray-400 uppercase tracking-[2px] mb-4">
                60 min / EUR 65
              </p>
              <p className="font-syne text-gray-500 text-base md:text-lg leading-relaxed max-w-2xl">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section data-nav-theme="purple" className="relative bg-[#412C46] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to book a session?
          </h2>
          <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto font-syne">
            Choose whichever service fits what you need — every session is EUR 65 for 60 minutes.
          </p>
          <Link
            href="https://app.serenna.es/c/funky-physio"
            className="inline-flex items-center justify-center px-12 py-5 bg-white text-[#78428F] font-bold text-lg rounded-lg hover:bg-white/90 transition-colors shadow-xl hover:scale-105 transform duration-300"
          >
            Book Appointment
          </Link>
        </div>
      </section>

    </div>
  );
}

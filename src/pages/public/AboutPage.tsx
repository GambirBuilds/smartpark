import { Link } from 'react-router-dom';
import { ArrowRight, Building2, MapPin, ShieldCheck, Zap } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SmartImage } from '../../components/common/SmartImage';
import { HERO_BANNER_IMAGE } from '../../data/mockParking';

export function AboutPage() {
  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              About SmartPark · Kathmandu Valley Mobility
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white tracking-tight leading-tight">
              Replacing Curbside Guesswork with Predictable Urban Parking
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              SmartPark is a modern parking reservation and facility management prototype designed for high-density urban corridors across Kathmandu, Lalitpur, and Bhaktapur. Drivers can inspect simulated bay availability before departing, while operators oversee occupancy, pricing, and revenue analytics from one unified console.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                Explore Facilities
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Contact Our Team
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
              <SmartImage
                src={HERO_BANNER_IMAGE}
                alt="SmartPark illuminated urban parking architecture"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: MapPin,
              title: 'Valley-Wide Coverage',
              desc: 'Connecting commercial hubs in Durbar Marg, Thamel, Sinamangal, Jhamsikhel, Pulchowk, and Bhaktapur Heritage Gateway.',
            },
            {
              icon: Zap,
              title: 'EV-Ready Infrastructure',
              desc: 'Dedicated electric vehicle stalls clearly identified on visual floor maps with transparent hourly charging surcharges.',
            },
            {
              icon: ShieldCheck,
              title: 'Transparent Demonstration Model',
              desc: 'Every facility, slot layout, booking receipt, and analytical report operates cleanly in-browser using structured mock data.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
            >
              <item.icon className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-4" />
              <h2 className="text-lg font-bold text-slate-950 dark:text-white">{item.title}</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 shrink-0">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                Partner Your Commercial Garage with SmartPark
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
                Explore the interactive Admin Console to experience how facility owners configure bays, prevent double bookings, and export occupancy reports.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F172A] hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Launch Admin Demo
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}

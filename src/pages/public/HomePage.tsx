import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Calendar,
  Clock,
  ArrowRight,
  ChevronDown,
  ShieldCheck,
  CarFront,
  Map,
  History,
  Zap,
  ReceiptText,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SmartImage } from '../../components/common/SmartImage';
import { ParkingCard } from '../../components/parking/ParkingCard';
import { useSmartPark } from '../../context/SmartParkContext';
import { HERO_BANNER_IMAGE } from '../../data/mockParking';
import { FAQ_DATA, TESTIMONIALS_DATA } from '../../data/mockAnalytics';
import { getTodayISO } from '../../utils/formatters';

export function HomePage() {
  const { facilities } = useSmartPark();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash === '#how-it-works') {
      const el = document.getElementById('how-it-works');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  const [locationQuery, setLocationQuery] = useState('');
  const [arrivalDate, setArrivalDate] = useState(getTodayISO());
  const [entryTime, setEntryTime] = useState('10:00');
  const [exitTime, setExitTime] = useState('14:00');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (locationQuery.trim()) params.set('q', locationQuery.trim());
    if (arrivalDate) params.set('date', arrivalDate);
    if (entryTime) params.set('entry', entryTime);
    if (exitTime) params.set('exit', exitTime);
    navigate(`/explore?${params.toString()}`);
  };

  const featuredFacilities = facilities.slice(0, 6);

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400 tracking-wide mb-3">
                Kathmandu Valley Smart Mobility · Frontend Demonstration
              </p>
              <h1
                className="font-display font-bold tracking-tight text-slate-950 dark:text-white leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.35rem)', textWrap: 'balance' }}
              >
                Find Your Perfect Parking Spot. Before You Even Arrive.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                Discover nearby parking spaces, compare prices, and reserve your spot in seconds with SmartPark.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Parking Facilities
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Try Demo Dashboard
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] sm:min-h-[340px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <SmartImage
                  src={HERO_BANNER_IMAGE}
                  alt="SmartPark illuminated smart parking pavilion at twilight"
                  fallbackTitle="SmartPark Pavilion"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent flex items-end p-6">
                  <div className="text-white">
                    <p className="text-xs font-medium text-blue-300">
                      Kathmandu · Lalitpur · Bhaktapur
                    </p>
                    <p className="text-sm sm:text-base font-semibold mt-0.5">
                      Automated Bay Guidance & Instant Digital Gate Passes
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-10 p-4 sm:p-5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-4">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Location or Landmark
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="Durbar Marg, Thamel, Jhamsikhel, Bhaktapur..."
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="lg:col-span-3">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Arrival Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={arrivalDate}
                    onChange={(e) => setArrivalDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Arrival Time
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="time"
                    value={entryTime}
                    onChange={(e) => setEntryTime(e.target.value)}
                    className="w-full pl-9 pr-2.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Departure Time
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="time"
                    value={exitTime}
                    onChange={(e) => setExitTime(e.target.value)}
                    className="w-full pl-9 pr-2.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="lg:col-span-1">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Search className="w-4 h-4" />
                  <span className="lg:hidden">Search Parking</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Demonstration Statistics */}
      <section className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Platform Scale Overview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Simulated demonstration figures for platform preview
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { value: '120+', label: 'Parking Locations (Demo)' },
              { value: '5,000+', label: 'Parking Spaces (Demo)' },
              { value: '10,000+', label: 'Reservations (Demo)' },
              { value: '95%', label: 'Customer Satisfaction (Demo)' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
              >
                <div className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white font-display tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Parking Locations */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tracking-tight">
                Featured Parking Locations
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 max-w-2xl">
                Verified demonstration hubs across Kathmandu, Lalitpur, and Bhaktapur with simulated bay availability.
              </p>
            </div>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              View all on interactive map
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredFacilities.map((facility) => (
              <ParkingCard key={facility.id} facility={facility} />
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="py-16 lg:py-20 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tracking-tight">
              How SmartPark Works
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              Three direct steps from urban route planning to stress-free arrival.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01. Find a Parking Space',
                desc: 'Search by neighborhood, compare hourly and daily rates, and inspect bay counts on our interactive OpenStreetMap directory.',
              },
              {
                step: '02. Reserve Your Slot',
                desc: 'Pick your exact floor and numbered bay on the visual layout, select your vehicle profile, and lock in your arrival window.',
              },
              {
                step: '03. Park Without Stress',
                desc: 'Save or print your digital gate pass reference, drive directly to your assigned bay, and manage extensions from your dashboard.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60"
              >
                <h3 className="text-lg font-bold text-slate-950 dark:text-white">{item.step}</h3>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities Asymmetric Bento Grid */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tracking-tight">
              Built for Modern Drivers and Facility Operators
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              Availability indicators and reservations shown across this interface are simulated demonstration data persisted locally in your browser.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-6 sm:p-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                    Simulated Real-Time Bay Availability & Conflict Prevention
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                    Inspect floor-by-floor slot status (Available, Occupied, Reserved, Unavailable) with automatic overlap checks that prevent double-booking the same bay during overlapping hours.
                  </p>
                </div>
                <Zap className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-6 text-xs text-slate-500 dark:text-slate-400">
                <span>Green · Open for Instant Demo Hold</span>
                <span>Blue · Reserved Window</span>
                <span>Red · Simulated Active Occupancy</span>
              </div>
            </div>

            <div className="p-6 sm:p-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
              <Map className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-4" />
              <h3 className="text-base font-bold text-slate-950 dark:text-white">
                Interactive OpenStreetMap Discovery
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Browse pinned hourly rates across Kathmandu, Lalitpur, and Bhaktapur with split list-and-map navigation.
              </p>
            </div>

            <div className="p-6 sm:p-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
              <CarFront className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-4" />
              <h3 className="text-base font-bold text-slate-950 dark:text-white">
                Multi-Vehicle Profiles
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Save Cars, SUVs, Motorcycles, and Electric Vehicles with registration plates and set a default vehicle for one-click booking.
              </p>
            </div>

            <div className="p-6 sm:p-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
              <ReceiptText className="w-6 h-6 text-blue-600 dark:text-blue-400 mb-4" />
              <h3 className="text-base font-bold text-slate-950 dark:text-white">
                Instant Printable Receipts
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Every demonstration booking generates a unique SPK reference code and print-ready receipt with cost breakdown.
              </p>
            </div>

            <div className="p-6 sm:p-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
              <div className="flex items-center gap-3 mb-4">
                <ShieldCheck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <History className="w-5 h-5 text-slate-400" />
              </div>
              <h3 className="text-base font-bold text-slate-950 dark:text-white">
                Full Driver & Admin History
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Track upcoming, active, completed, and cancelled reservations—or switch to the Admin Console to manage slots and analytics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 lg:py-20 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tracking-tight">
              Sample Commuter & Operator Stories
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
              Illustrative testimonials demonstrating daily Kathmandu Valley parking workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS_DATA.map((t) => (
              <blockquote
                key={t.id}
                className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mb-3">
                    {t.metric}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    “{t.quote}”
                  </p>
                </div>
                <footer className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-sm font-bold text-slate-950 dark:text-white">{t.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t.role} · {t.organization}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tracking-tight">
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
                Quick answers about bookings, pricing, and demonstration mode.
              </p>
            </div>
            <Link
              to="/faq"
              className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              View all FAQs
            </Link>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
            {FAQ_DATA.slice(0, 4).map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

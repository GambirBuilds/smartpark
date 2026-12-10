import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  MapPin,
  Clock,
  Star,
  Bookmark,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SmartImage } from '../../components/common/SmartImage';
import { ParkingMap } from '../../components/parking/ParkingMap';
import { SlotLayoutGrid } from '../../components/parking/SlotLayoutGrid';
import { EmptyState } from '../../components/common/EmptyState';
import { useSmartPark } from '../../context/SmartParkContext';
import { ParkingSlot, VehicleCategory } from '../../types';
import { calculateDurationHours, formatCurrency, getTodayISO } from '../../utils/formatters';
import { toast } from 'sonner';

export function ParkingDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    facilities,
    bookings,
    savedFacilityIds,
    toggleSavedFacility,
    pricingSettings,
  } = useSmartPark();

  const facility = facilities.find((f) => f.id === id);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<VehicleCategory | 'All'>('All');
  const [bookingDate, setBookingDate] = useState(getTodayISO());
  const [entryTime, setEntryTime] = useState('10:00');
  const [exitTime, setExitTime] = useState('13:00');
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [slotNotice, setSlotNotice] = useState<string | null>(null);

  const durationHours = useMemo(
    () => calculateDurationHours(entryTime, exitTime),
    [entryTime, exitTime]
  );

  if (!facility) {
    return (
      <PublicLayout>
        <div className="max-w-4xl mx-auto px-4 py-16">
          <EmptyState
            icon={AlertCircle}
            title="Parking Facility Not Found"
            description="The requested parking location may have been removed or the URL is incorrect."
            action={
              <Link
                to="/explore"
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
              >
                Browse Parking Locations
              </Link>
            }
          />
        </div>
      </PublicLayout>
    );
  }

  const isSaved = savedFacilityIds.includes(facility.id);
  const effectiveHours = durationHours > 0 ? durationHours : 0;
  const rawBase = effectiveHours * facility.pricePerHour;
  const baseCharge = Math.min(rawBase, facility.pricePerDay);
  const evAddon =
    selectedSlot?.hasEvCharger || selectedCategory === 'Electric Vehicle'
      ? effectiveHours * pricingSettings.evChargingSurchargePerHour
      : 0;
  const subtotal = baseCharge + evAddon;
  const serviceFee = Math.round((subtotal * pricingSettings.serviceFeePercent) / 100);
  const estimatedTotal = subtotal + serviceFee;

  const handleContinueBooking = () => {
    if (durationHours <= 0) {
      toast.error('Exit time must be later than entry time.');
      return;
    }
    if (!selectedSlot) {
      toast.error('Please click an available green slot in the parking layout first.');
      return;
    }
    const params = new URLSearchParams({
      slotId: selectedSlot.id,
      date: bookingDate,
      entry: entryTime,
      exit: exitTime,
      category: selectedSlot.vehicleCategory,
    });
    navigate(`/book/${facility.id}?${params.toString()}`);
  };

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Explore Parking
          </Link>

          <button
            type="button"
            onClick={() => {
              toggleSavedFacility(facility.id);
              toast.success(isSaved ? 'Removed from Saved Parking' : 'Added to Saved Parking');
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
              isSaved
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            {isSaved ? 'Saved' : 'Save Facility'}
          </button>
        </div>

        {/* Title & Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            {/* Gallery */}
            <div className="space-y-3">
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                <SmartImage
                  src={facility.images[activeImageIdx] || facility.images[0]}
                  alt={facility.name}
                  fallbackTitle={facility.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {facility.images.length > 1 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {facility.images.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setActiveImageIdx(i)}
                      className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                        activeImageIdx === i
                          ? 'border-blue-600'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <SmartImage
                        src={img}
                        alt={`${facility.name} view ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Facility Info */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    {facility.rating.toFixed(1)} ({facility.reviewCount} reviews)
                  </span>
                  <span>·</span>
                  <span>{facility.city}</span>
                  <span>·</span>
                  <span>{facility.distanceKm.toFixed(1)} km from center</span>
                  <span>·</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    {facility.availableSlots} / {facility.totalSlots} slots open (Simulated)
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white mt-2">
                  {facility.name}
                </h1>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>{facility.address}</span>
                </p>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {facility.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Hourly Rate</div>
                  <div className="text-base font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-0.5">
                    {formatCurrency(facility.pricePerHour)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Daily Cap</div>
                  <div className="text-base font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-0.5">
                    {formatCurrency(facility.pricePerDay)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Opening Hours</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{facility.openingHours}</span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Status</div>
                  <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {facility.isOpenNow ? 'Open Now' : 'Closed'}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                    Available Facilities & Amenities
                  </h3>
                  <ul className="grid grid-cols-2 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {facility.amenities.map((a) => (
                      <li key={a} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                    Supported Vehicle Categories
                  </h3>
                  <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {facility.vehicleCategories.join(' · ')}
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Visual Parking Slot Layout */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                    Interactive Parking Slot Map
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Select an available green slot for {bookingDate} ({entryTime} – {exitTime})
                  </p>
                </div>

                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value as VehicleCategory | 'All');
                    setSelectedSlot(null);
                    setSlotNotice(null);
                  }}
                  aria-label="Filter slots by vehicle category"
                  className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                >
                  <option value="All">Show All Vehicle Bays</option>
                  {facility.vehicleCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} Bays Only
                    </option>
                  ))}
                </select>
              </div>

              {slotNotice && (
                <div className="mb-5 p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{slotNotice}</span>
                </div>
              )}

              <SlotLayoutGrid
                facilityId={facility.id}
                slots={facility.slots}
                selectedSlotId={selectedSlot?.id || null}
                selectedCategory={selectedCategory}
                selectedDate={bookingDate}
                entryTime={entryTime}
                exitTime={exitTime}
                bookings={bookings}
                onSelectSlot={(slot) => {
                  setSelectedSlot(slot);
                  setSlotNotice(null);
                  toast.success(`Selected bay ${slot.code} (${slot.floor})`);
                }}
                onUnavailableClick={(_slot, reason) => {
                  setSlotNotice(reason);
                  toast.error(reason);
                }}
              />
            </div>

            {/* Map Location */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
              <h2 className="text-lg font-bold text-slate-950 dark:text-white mb-4">
                Facility Location Map
              </h2>
              <ParkingMap facilities={[facility]} selectedFacilityId={facility.id} heightClass="h-[300px]" zoom={15} />
            </div>

            {/* Reviews */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
              <h2 className="text-lg font-bold text-slate-950 dark:text-white mb-4">
                Driver Feedback ({facility.reviews.length})
              </h2>
              {facility.reviews.length === 0 ? (
                <p className="text-sm text-slate-500">No reviews logged yet for this facility.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {facility.reviews.map((rev) => (
                    <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {rev.author} · {rev.role}
                        </span>
                        <span className="text-slate-500 tabular-nums">{rev.date}</span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Booking Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                Reserve a Demonstration Bay
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Configure your window and click an available green slot to continue.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Vehicle Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value as VehicleCategory | 'All');
                    setSelectedSlot(null);
                  }}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                >
                  <option value="All">Any Compatible Category</option>
                  {facility.vehicleCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Booking Date
                </label>
                <input
                  type="date"
                  value={bookingDate}
                  min={getTodayISO()}
                  onChange={(e) => {
                    setBookingDate(e.target.value);
                    setSelectedSlot(null);
                  }}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg tabular-nums"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Entry Time
                  </label>
                  <input
                    type="time"
                    value={entryTime}
                    onChange={(e) => {
                      setEntryTime(e.target.value);
                      setSelectedSlot(null);
                    }}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Exit Time
                  </label>
                  <input
                    type="time"
                    value={exitTime}
                    onChange={(e) => {
                      setExitTime(e.target.value);
                      setSelectedSlot(null);
                    }}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Selected Slot</span>
                <span className="font-mono font-bold text-slate-950 dark:text-white">
                  {selectedSlot ? `${selectedSlot.code} (${selectedSlot.floor})` : 'None selected'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Duration</span>
                <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                  {durationHours > 0 ? `${durationHours} hrs` : 'Invalid time window'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Parking Charge</span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCurrency(baseCharge)}
                </span>
              </div>
              {evAddon > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">EV Charging Add-on</span>
                  <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatCurrency(evAddon)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">
                  Platform Service Fee ({pricingSettings.serviceFeePercent}%)
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formatCurrency(serviceFee)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm font-bold text-slate-950 dark:text-white">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums">{formatCurrency(estimatedTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleContinueBooking}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Continue to Booking Steps
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>
                Reservations are simulated demonstration bookings saved in your browser. No real payment is charged.
              </span>
            </p>
          </aside>
        </div>
      </div>
    </PublicLayout>
  );
}

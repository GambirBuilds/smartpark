import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Printer,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Car,
  ShieldCheck,
} from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SlotLayoutGrid } from '../../components/parking/SlotLayoutGrid';
import { useSmartPark } from '../../context/SmartParkContext';
import { Booking, VehicleCategory } from '../../types';
import { calculateDurationHours, formatCurrency, getTodayISO } from '../../utils/formatters';
import { toast } from 'sonner';

const STEPS = [
  '1. Facility',
  '2. Vehicle',
  '3. Slot',
  '4. Date & Time',
  '5. Review',
  '6. Confirmation',
];

export function BookingWizardPage() {
  const { facilityId } = useParams<{ facilityId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    facilities,
    bookings,
    vehicles,
    pricingSettings,
    createBooking,
  } = useSmartPark();

  const [selectedFacilityId, setSelectedFacilityId] = useState(
    facilityId || facilities[0]?.id || ''
  );
  const facility = facilities.find((f) => f.id === selectedFacilityId) || facilities[0];

  const defaultVehicle = vehicles.find((v) => v.isDefault) || vehicles[0];

  const [step, setStep] = useState<number>(() => {
    if (searchParams.get('slotId') && facilityId) return 5;
    if (facilityId) return 2;
    return 1;
  });

  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>(
    (searchParams.get('category') as VehicleCategory) || defaultVehicle?.category || 'Car'
  );
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(defaultVehicle?.id || 'custom');
  const [customVehicleName, setCustomVehicleName] = useState(defaultVehicle?.name || 'Sedan');
  const [customVehiclePlate, setCustomVehiclePlate] = useState(
    defaultVehicle?.registrationNumber || 'BA 2 CHA 4821'
  );

  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(
    searchParams.get('slotId') || null
  );
  const [date, setDate] = useState(searchParams.get('date') || getTodayISO());
  const [entryTime, setEntryTime] = useState(searchParams.get('entry') || '10:00');
  const [exitTime, setExitTime] = useState(searchParams.get('exit') || '13:00');
  const [notes, setNotes] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedSlot = facility?.slots.find((s) => s.id === selectedSlotId) || null;
  const durationHours = useMemo(() => calculateDurationHours(entryTime, exitTime), [entryTime, exitTime]);

  const activeVehicleRecord = vehicles.find((v) => v.id === selectedVehicleId);
  const finalVehicleName =
    selectedVehicleId !== 'custom' && activeVehicleRecord
      ? activeVehicleRecord.name
      : customVehicleName;
  const finalVehiclePlate =
    selectedVehicleId !== 'custom' && activeVehicleRecord
      ? activeVehicleRecord.registrationNumber
      : customVehiclePlate;

  const baseAmount = useMemo(() => {
    if (!facility || durationHours <= 0) return 0;
    return Math.min(durationHours * facility.pricePerHour, facility.pricePerDay);
  }, [facility, durationHours]);

  const evAddon =
    selectedSlot?.hasEvCharger || vehicleCategory === 'Electric Vehicle'
      ? Math.max(0, durationHours) * pricingSettings.evChargingSurchargePerHour
      : 0;
  const serviceFee = Math.round(((baseAmount + evAddon) * pricingSettings.serviceFeePercent) / 100);
  const totalAmount = baseAmount + evAddon + serviceFee;

  const handleConfirm = () => {
    setErrorMsg(null);
    if (!facility || !selectedSlot) {
      setErrorMsg('Please select a parking facility and an available slot.');
      return;
    }
    if (durationHours <= 0) {
      setErrorMsg('Exit time must be later than entry time.');
      return;
    }
    if (!finalVehiclePlate.trim()) {
      setErrorMsg('Please provide your vehicle registration plate.');
      return;
    }

    const res = createBooking({
      facilityId: facility.id,
      slotId: selectedSlot.id,
      vehicleCategory,
      vehicleName: finalVehicleName.trim() || vehicleCategory,
      vehiclePlate: finalVehiclePlate.trim().toUpperCase(),
      date,
      entryTime,
      exitTime,
      durationHours,
      baseAmount: baseAmount + evAddon,
      serviceFee,
      totalAmount,
      notes: notes.trim() || undefined,
    });

    if (!res.ok || !res.booking) {
      setErrorMsg(res.error || 'Could not complete demonstration reservation.');
      toast.error(res.error || 'Reservation failed');
      return;
    }

    setConfirmedBooking(res.booking);
    setStep(6);
    toast.success(`Demonstration booking confirmed (${res.booking.reference})`);
  };

  if (!facility) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <p className="text-slate-600 dark:text-slate-300">No parking facilities available.</p>
          <Link to="/explore" className="text-blue-600 font-semibold mt-3 inline-block">
            Return to Explore
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-6 flex items-center justify-between gap-4 no-print">
          <Link
            to={`/parking/${facility.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {facility.name}
          </Link>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Demonstration Booking Workflow
          </span>
        </div>

        {/* 6-Step Progress Bar */}
        <div className="mb-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 no-print">
          {STEPS.map((label, index) => {
            const stepNum = index + 1;
            const active = step === stepNum;
            const done = step > stepNum;
            return (
              <button
                key={label}
                type="button"
                disabled={step === 6}
                onClick={() => {
                  if (step < 6 && stepNum < step) setStep(stepNum);
                }}
                className={`px-3 py-2.5 rounded-lg text-xs font-semibold text-left border transition-colors whitespace-nowrap truncate ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600'
                    : done
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 flex items-start gap-2.5 no-print">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 print-full">
          {/* Step 1: Select Parking Facility */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-slate-950 dark:text-white">
                  Step 1: Select Parking Facility
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Choose which Kathmandu Valley parking facility you want to reserve.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {facilities.map((fac) => (
                  <button
                    key={fac.id}
                    type="button"
                    onClick={() => {
                      setSelectedFacilityId(fac.id);
                      setSelectedSlotId(null);
                    }}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      fac.id === facility.id
                        ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30 ring-2 ring-blue-600/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-950 dark:text-white">{fac.name}</span>
                      <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                        {formatCurrency(fac.pricePerHour)}/hr
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{fac.address}</p>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium tabular-nums">
                      {fac.availableSlots} bays open
                    </p>
                  </button>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Next: Vehicle Type
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Select Vehicle Type */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-slate-950 dark:text-white">
                  Step 2: Select Vehicle Type & Details
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Pick one of your saved demonstration vehicles or enter custom plate details.
                </p>
              </div>

              {vehicles.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Saved Vehicles
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {vehicles.map((veh) => (
                      <button
                        key={veh.id}
                        type="button"
                        onClick={() => {
                          setSelectedVehicleId(veh.id);
                          setVehicleCategory(veh.category);
                          setCustomVehicleName(veh.name);
                          setCustomVehiclePlate(veh.registrationNumber);
                          setSelectedSlotId(null);
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-colors ${
                          selectedVehicleId === veh.id
                            ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Car className="w-4 h-4 text-blue-600" />
                          <span className="text-[11px] font-medium text-slate-500">{veh.category}</span>
                        </div>
                        <div className="mt-2 font-semibold text-sm text-slate-950 dark:text-white">
                          {veh.name}
                        </div>
                        <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                          {veh.registrationNumber}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Vehicle Category
                  </label>
                  <select
                    value={vehicleCategory}
                    onChange={(e) => {
                      setSelectedVehicleId('custom');
                      setVehicleCategory(e.target.value as VehicleCategory);
                      setSelectedSlotId(null);
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  >
                    {facility.vehicleCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Vehicle Model
                  </label>
                  <input
                    type="text"
                    value={finalVehicleName}
                    onChange={(e) => {
                      setSelectedVehicleId('custom');
                      setCustomVehicleName(e.target.value);
                    }}
                    placeholder="e.g. BYD Atto 3"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Registration Number
                  </label>
                  <input
                    type="text"
                    value={finalVehiclePlate}
                    onChange={(e) => {
                      setSelectedVehicleId('custom');
                      setCustomVehiclePlate(e.target.value);
                    }}
                    placeholder="BA 2 CHA 4821"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg uppercase"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Next: Select Slot
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Select Available Slot */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-slate-950 dark:text-white">
                  Step 3: Select Available Slot ({facility.name})
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Filtering compatible bays for <strong>{vehicleCategory}</strong> on {date} ({entryTime}–{exitTime}).
                </p>
              </div>

              <SlotLayoutGrid
                facilityId={facility.id}
                slots={facility.slots}
                selectedSlotId={selectedSlotId}
                selectedCategory={vehicleCategory}
                selectedDate={date}
                entryTime={entryTime}
                exitTime={exitTime}
                bookings={bookings}
                onSelectSlot={(slot) => {
                  setSelectedSlotId(slot.id);
                  setErrorMsg(null);
                  toast.success(`Slot ${slot.code} selected`);
                }}
                onUnavailableClick={(_slot, reason) => {
                  setErrorMsg(reason);
                  toast.error(reason);
                }}
              />

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!selectedSlotId) {
                      setErrorMsg('Please select an available green parking slot to continue.');
                      return;
                    }
                    setErrorMsg(null);
                    setStep(4);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Next: Date & Time
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Date & Entry/Exit Time */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-slate-950 dark:text-white">
                  Step 4: Select Entry and Exit Date & Time
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  SmartPark checks for overlapping demonstration bookings on slot {selectedSlot?.code}.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    min={getTodayISO()}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Entry Time
                  </label>
                  <input
                    type="time"
                    value={entryTime}
                    onChange={(e) => setEntryTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Exit Time
                  </label>
                  <input
                    type="time"
                    value={exitTime}
                    onChange={(e) => setExitTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Optional Arrival Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Requesting near-elevator bay or Type-2 EV cable"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (durationHours <= 0) {
                      setErrorMsg('Exit time must be later than entry time.');
                      return;
                    }
                    setErrorMsg(null);
                    setStep(5);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Next: Review Booking
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 5: Review Details */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-bold text-slate-950 dark:text-white">
                  Step 5: Review Demonstration Booking
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Verify your facility, slot number, vehicle, and estimated pricing before confirming.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Facility</span>
                    <span className="font-semibold text-slate-950 dark:text-white">{facility.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Slot Number</span>
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                      {selectedSlot ? `${selectedSlot.code} (${selectedSlot.floor})` : 'Unselected'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Vehicle</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {finalVehicleName} ({vehicleCategory})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">License Plate</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {finalVehiclePlate}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Schedule</span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {date} · {entryTime}–{exitTime}
                    </span>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Duration</span>
                    <span className="font-mono tabular-nums">{durationHours} hrs</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Parking Base Rate</span>
                    <span className="font-mono tabular-nums">{formatCurrency(baseAmount)}</span>
                  </div>
                  {evAddon > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">EV Charging Surcharge</span>
                      <span className="font-mono tabular-nums">{formatCurrency(evAddon)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-500">Service Fee ({pricingSettings.serviceFeePercent}%)</span>
                    <span className="font-mono tabular-nums">{formatCurrency(serviceFee)}</span>
                  </div>
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between text-base font-bold text-slate-950 dark:text-white">
                    <span>Estimated Total</span>
                    <span className="font-mono tabular-nums">{formatCurrency(totalAmount)}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  This is a demonstration booking stored in browser localStorage. No live payment gateway or physical parking barrier is connected.
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  Edit Date & Time
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Confirm Demonstration Booking
                </button>
              </div>
            </div>
          )}

          {/* Step 6: Confirmation & Printable Receipt */}
          {step === 6 && confirmedBooking && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Demonstration Reservation Confirmed
                    </p>
                    <h1 className="text-2xl font-bold text-slate-950 dark:text-white mt-0.5">
                      Reference: <span className="font-mono">{confirmedBooking.reference}</span>
                    </h1>
                  </div>
                </div>

                <div className="flex items-center gap-3 no-print">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
                  >
                    <Printer className="w-4 h-4" />
                    Print / Save Receipt
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div className="space-y-3">
                  <div>
                    <div className="text-xs text-slate-500">Parking Location</div>
                    <div className="font-semibold text-slate-950 dark:text-white">
                      {confirmedBooking.facilityName}
                    </div>
                    <div className="text-xs text-slate-500">{confirmedBooking.facilityAddress}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Assigned Slot</div>
                    <div className="font-mono font-bold text-slate-950 dark:text-white">
                      Bay {confirmedBooking.slotCode}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Vehicle</div>
                    <div className="font-medium text-slate-900 dark:text-slate-100">
                      {confirmedBooking.vehicleName} · {confirmedBooking.vehicleCategory} (
                      <span className="font-mono">{confirmedBooking.vehiclePlate}</span>)
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="text-xs text-slate-500">Entry & Exit Window</div>
                    <div className="font-mono tabular-nums font-semibold text-slate-950 dark:text-white">
                      {confirmedBooking.date} · {confirmedBooking.entryTime} to {confirmedBooking.exitTime}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Total Estimated Price</div>
                    <div className="text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-white">
                      {formatCurrency(confirmedBooking.totalAmount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Demonstration Status</div>
                    <div className="font-semibold text-blue-600 dark:text-blue-400">
                      {confirmedBooking.status} (Demonstration Hold)
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 no-print">
                <Link
                  to="/dashboard/bookings"
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  View in My Bookings
                </Link>
                <button
                  type="button"
                  onClick={() => navigate('/explore')}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Find Another Parking Spot
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}

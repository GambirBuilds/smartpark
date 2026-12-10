import { useMemo } from 'react';
import { Zap, Car, Bike, Ban, Check, Lock } from 'lucide-react';
import { Booking, ParkingSlot, SlotStatus, VehicleCategory } from '../../types';
import { hasBookingOverlap } from '../../utils/formatters';

interface SlotLayoutGridProps {
  facilityId: string;
  slots: ParkingSlot[];
  selectedSlotId: string | null;
  selectedCategory: VehicleCategory | 'All';
  selectedDate: string;
  entryTime: string;
  exitTime: string;
  bookings: Booking[];
  onSelectSlot: (slot: ParkingSlot) => void;
  onUnavailableClick?: (slot: ParkingSlot, reason: string) => void;
  adminEditable?: boolean;
}

export function SlotLayoutGrid({
  facilityId,
  slots,
  selectedSlotId,
  selectedCategory,
  selectedDate,
  entryTime,
  exitTime,
  bookings,
  onSelectSlot,
  onUnavailableClick,
  adminEditable = false,
}: SlotLayoutGridProps) {
  const groupedByFloor = useMemo(() => {
    const groups: Record<string, ParkingSlot[]> = {};
    slots.forEach((slot) => {
      if (!groups[slot.floor]) groups[slot.floor] = [];
      groups[slot.floor].push(slot);
    });
    return groups;
  }, [slots]);

  const getEffectiveState = (
    slot: ParkingSlot
  ): { status: SlotStatus; overlapRef?: string; reason?: string } => {
    if (adminEditable) {
      return { status: slot.status };
    }
    const overlap = hasBookingOverlap(
      bookings,
      facilityId,
      slot.id,
      selectedDate,
      entryTime,
      exitTime
    );
    if (overlap) {
      return {
        status: 'reserved',
        overlapRef: overlap.reference,
        reason: `Slot ${slot.code} is already booked (${overlap.reference}) between ${overlap.entryTime} and ${overlap.exitTime} on ${overlap.date}.`,
      };
    }
    if (slot.status === 'occupied') {
      return { status: 'occupied', reason: `Slot ${slot.code} is currently occupied.` };
    }
    if (slot.status === 'reserved') {
      return { status: 'reserved', reason: `Slot ${slot.code} is currently held by another demonstration reservation.` };
    }
    if (slot.status === 'unavailable') {
      return { status: 'unavailable', reason: `Slot ${slot.code} is temporarily unavailable for maintenance.` };
    }
    return { status: 'available' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-4 h-4 rounded bg-emerald-500/15 border border-emerald-500 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[10px] font-bold">
            A
          </span>
          Available
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-4 h-4 rounded bg-red-500/15 border border-red-500 text-red-600 dark:text-red-400 flex items-center justify-center text-[10px] font-bold">
            O
          </span>
          Occupied
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-4 h-4 rounded bg-blue-500/15 border border-blue-500 text-blue-600 dark:text-blue-400 flex items-center justify-center text-[10px] font-bold">
            R
          </span>
          Reserved
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span className="w-4 h-4 rounded bg-slate-200 dark:bg-slate-800 border border-slate-400 dark:border-slate-600 text-slate-500 flex items-center justify-center text-[10px] font-bold">
            X
          </span>
          Unavailable
        </span>
      </div>

      {Object.entries(groupedByFloor).map(([floor, floorSlots]) => (
        <div
          key={floor}
          className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 bg-slate-50/70 dark:bg-slate-900/60"
        >
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{floor}</h4>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {floorSlots.filter((s) => getEffectiveState(s).status === 'available').length} / {floorSlots.length} open
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {floorSlots.map((slot) => {
              const eff = getEffectiveState(slot);
              const isSelected = slot.id === selectedSlotId;
              const categoryMismatch =
                !adminEditable &&
                selectedCategory !== 'All' &&
                slot.vehicleCategory !== selectedCategory;

              const colorClasses: Record<SlotStatus, string> = {
                available: isSelected
                  ? 'bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-500/40'
                  : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/60',
                occupied:
                  'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800/80 cursor-not-allowed opacity-90',
                reserved:
                  'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/80 cursor-not-allowed opacity-90',
                unavailable:
                  'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700 cursor-not-allowed opacity-75',
              };

              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => {
                    if (adminEditable) {
                      onSelectSlot(slot);
                      return;
                    }
                    if (eff.status !== 'available') {
                      onUnavailableClick?.(slot, eff.reason || 'This slot cannot be selected.');
                      return;
                    }
                    if (categoryMismatch) {
                      onUnavailableClick?.(
                        slot,
                        `Slot ${slot.code} is designated for ${slot.vehicleCategory}. Switch vehicle category or choose a ${selectedCategory} bay.`
                      );
                      return;
                    }
                    onSelectSlot(slot);
                  }}
                  className={`relative p-3 rounded-lg border text-left transition-all duration-150 min-h-[76px] flex flex-col justify-between ${
                    colorClasses[eff.status]
                  } ${categoryMismatch && eff.status === 'available' ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-xs font-bold tabular-nums">{slot.code}</span>
                    {isSelected ? (
                      <Check className="w-3.5 h-3.5 shrink-0" />
                    ) : slot.hasEvCharger ? (
                      <Zap className="w-3.5 h-3.5 shrink-0" />
                    ) : slot.vehicleCategory === 'Motorcycle' ? (
                      <Bike className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    ) : eff.status === 'unavailable' ? (
                      <Ban className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    ) : eff.status === 'reserved' ? (
                      <Lock className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    ) : (
                      <Car className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    )}
                  </div>

                  <div className="mt-2">
                    <div className="text-[11px] font-medium truncate">
                      {slot.vehicleCategory === 'Electric Vehicle' ? 'EV Bay' : slot.vehicleCategory}
                    </div>
                    <div className="text-[10px] opacity-80 capitalize">
                      {isSelected ? 'Selected' : eff.status}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

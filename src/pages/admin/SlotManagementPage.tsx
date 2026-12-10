import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { SlotLayoutGrid } from '../../components/parking/SlotLayoutGrid';
import { SlotStatusLabel } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { useSmartPark } from '../../context/SmartParkContext';
import { ParkingSlot, SlotStatus, VehicleCategory } from '../../types';
import { getTodayISO } from '../../utils/formatters';
import { toast } from 'sonner';

export function SlotManagementPage() {
  const { facilities, bookings, addSlot, updateSlot, deleteSlot } = useSmartPark();

  const [selectedFacilityId, setSelectedFacilityId] = useState(facilities[0]?.id || '');
  const facility = facilities.find((f) => f.id === selectedFacilityId) || facilities[0];

  const [editingSlot, setEditingSlot] = useState<ParkingSlot | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [newCode, setNewCode] = useState('');
  const [newFloor, setNewFloor] = useState('Level 1');
  const [newZone, setNewZone] = useState('A');
  const [newCategory, setNewCategory] = useState<VehicleCategory>('Car');
  const [newStatus, setNewStatus] = useState<SlotStatus>('available');
  const [newEv, setNewEv] = useState(false);

  if (!facility) {
    return (
      <AdminLayout title="Slot Management">
        <p className="text-sm text-slate-500">No facilities available.</p>
      </AdminLayout>
    );
  }

  const handleAddSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) {
      toast.error('Please enter a slot code like A-09.');
      return;
    }
    addSlot(facility.id, {
      code: newCode.trim().toUpperCase(),
      floor: newFloor.trim() || 'Level 1',
      zone: newZone.trim().toUpperCase() || 'A',
      vehicleCategory: newCategory,
      status: newStatus,
      hasEvCharger: newEv,
    });
    toast.success(`Added slot ${newCode.toUpperCase()} to ${facility.name}`);
    setAddOpen(false);
    setNewCode('');
  };

  return (
    <AdminLayout
      title="Parking Slot Management"
      subtitle="Click any parking slot below to inspect, reassign category, or toggle availability"
      actions={
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Slot
        </button>
      }
    >
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Select Facility:
            </label>
            <select
              value={facility.id}
              onChange={(e) => {
                setSelectedFacilityId(e.target.value);
                setEditingSlot(null);
              }}
              className="px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
            >
              {facilities.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.city})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums text-slate-600 dark:text-slate-300">
            <span>Total: <strong>{facility.slots.length}</strong></span>
            <span className="text-emerald-600 dark:text-emerald-400">
              Available: <strong>{facility.slots.filter((s) => s.status === 'available').length}</strong>
            </span>
            <span className="text-red-600 dark:text-red-400">
              Occupied: <strong>{facility.slots.filter((s) => s.status === 'occupied').length}</strong>
            </span>
            <span className="text-blue-600 dark:text-blue-400">
              Reserved: <strong>{facility.slots.filter((s) => s.status === 'reserved').length}</strong>
            </span>
            <span>
              Unavailable: <strong>{facility.slots.filter((s) => s.status === 'unavailable').length}</strong>
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <SlotLayoutGrid
            facilityId={facility.id}
            slots={facility.slots}
            selectedSlotId={editingSlot?.id || null}
            selectedCategory="All"
            selectedDate={getTodayISO()}
            entryTime="09:00"
            exitTime="10:00"
            bookings={bookings}
            adminEditable
            onSelectSlot={(slot) => setEditingSlot(slot)}
          />
        </div>
      </div>

      {/* Edit Slot Modal */}
      <Modal
        isOpen={Boolean(editingSlot)}
        onClose={() => setEditingSlot(null)}
        title={editingSlot ? `Manage Slot ${editingSlot.code}` : 'Edit Slot'}
        subtitle={facility.name}
        maxWidthClass="max-w-md"
      >
        {editingSlot && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">Current Status</span>
              <SlotStatusLabel status={editingSlot.status} />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Change Slot Status
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['available', 'occupied', 'reserved', 'unavailable'] as SlotStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      updateSlot(facility.id, editingSlot.id, { status: st });
                      setEditingSlot({ ...editingSlot, status: st });
                      toast.success(`Slot ${editingSlot.code} marked ${st}`);
                    }}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border capitalize transition-colors ${
                      editingSlot.status === st
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Assigned Vehicle Category
              </label>
              <select
                value={editingSlot.vehicleCategory}
                onChange={(e) => {
                  const cat = e.target.value as VehicleCategory;
                  updateSlot(facility.id, editingSlot.id, { vehicleCategory: cat });
                  setEditingSlot({ ...editingSlot, vehicleCategory: cat });
                  toast.success(`Slot ${editingSlot.code} assigned to ${cat}`);
                }}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              >
                <option value="Car">Car</option>
                <option value="SUV">SUV</option>
                <option value="Electric Vehicle">Electric Vehicle</option>
                <option value="Motorcycle">Motorcycle</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingSlot.hasEvCharger)}
                onChange={(e) => {
                  updateSlot(facility.id, editingSlot.id, { hasEvCharger: e.target.checked });
                  setEditingSlot({ ...editingSlot, hasEvCharger: e.target.checked });
                }}
                className="accent-blue-600 rounded"
              />
              <span>Equipped with EV Charger</span>
            </label>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  deleteSlot(facility.id, editingSlot.id);
                  toast.success(`Removed slot ${editingSlot.code}`);
                  setEditingSlot(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete Slot
              </button>
              <button
                type="button"
                onClick={() => setEditingSlot(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Slot Modal */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Parking Slot"
        subtitle={facility.name}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAddSlot} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Slot Code</label>
              <input
                type="text"
                required
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="A-09"
                className="w-full px-3 py-2 text-sm font-mono uppercase bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Floor / Deck</label>
              <input
                type="text"
                required
                value={newFloor}
                onChange={(e) => setNewFloor(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Vehicle Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as VehicleCategory)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              >
                <option value="Car">Car</option>
                <option value="SUV">SUV</option>
                <option value="Electric Vehicle">Electric Vehicle</option>
                <option value="Motorcycle">Motorcycle</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Initial Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as SlotStatus)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              >
                <option value="available">Available</option>
                <option value="occupied">Occupied</option>
                <option value="reserved">Reserved</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={newEv}
              onChange={(e) => setNewEv(e.target.checked)}
              className="accent-blue-600 rounded"
            />
            <span>Includes EV Charger</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg"
            >
              Add Slot
            </button>
          </div>
        </form>
      </Modal>
    </AdminLayout>
  );
}

import React, { useState } from 'react';
import { Car, Plus, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import { UserDashboardLayout } from '../../components/layout/UserDashboardLayout';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { useSmartPark } from '../../context/SmartParkContext';
import { Vehicle, VehicleCategory } from '../../types';
import { toast } from 'sonner';

const CATEGORIES: VehicleCategory[] = ['Car', 'SUV', 'Motorcycle', 'Electric Vehicle'];

export function MyVehiclesPage() {
  const { vehicles, addVehicle, updateVehicle, deleteVehicle, setDefaultVehicle } = useSmartPark();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);

  const [name, setName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [category, setCategory] = useState<VehicleCategory>('Car');
  const [color, setColor] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setRegistrationNumber('');
    setCategory('Car');
    setColor('');
    setIsDefault(vehicles.length === 0);
    setModalOpen(true);
  };

  const openEdit = (v: Vehicle) => {
    setEditing(v);
    setName(v.name);
    setRegistrationNumber(v.registrationNumber);
    setCategory(v.category);
    setColor(v.color);
    setIsDefault(v.isDefault);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !registrationNumber.trim() || !color.trim()) {
      toast.error('Please fill in all vehicle fields.');
      return;
    }

    if (editing) {
      updateVehicle(editing.id, {
        name: name.trim(),
        registrationNumber: registrationNumber.trim().toUpperCase(),
        category,
        color: color.trim(),
        isDefault,
      });
      toast.success('Vehicle updated.');
    } else {
      addVehicle({
        name: name.trim(),
        registrationNumber: registrationNumber.trim().toUpperCase(),
        category,
        color: color.trim(),
        isDefault,
      });
      toast.success('New vehicle added to your demonstration garage.');
    }
    setModalOpen(false);
  };

  return (
    <UserDashboardLayout
      title="My Vehicles"
      subtitle="Manage saved vehicles for faster bay matching and bookings"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
            {vehicles.length} registered demonstration vehicle{vehicles.length === 1 ? '' : 's'}
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Vehicle
          </button>
        </div>

        {vehicles.length === 0 ? (
          <EmptyState
            icon={Car}
            title="No Vehicles Saved"
            description="Add your Car, SUV, Motorcycle, or Electric Vehicle to pre-fill booking steps."
            action={
              <button
                type="button"
                onClick={openCreate}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg"
              >
                Add First Vehicle
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {vehicles.map((v) => (
              <div
                key={v.id}
                className={`bg-white dark:bg-slate-900 border rounded-xl p-5 flex flex-col justify-between ${
                  v.isDefault
                    ? 'border-blue-600 ring-1 ring-blue-600/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {v.category}
                    </span>
                    {v.isDefault && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Default
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white mt-2">
                    {v.name}
                  </h3>
                  <div className="mt-1 font-mono text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {v.registrationNumber}
                  </div>
                  <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Color: {v.color}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  {!v.isDefault ? (
                    <button
                      type="button"
                      onClick={() => {
                        setDefaultVehicle(v.id);
                        toast.success(`${v.name} set as default vehicle`);
                      }}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Set Default
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">Active default</span>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(v)}
                      aria-label={`Edit ${v.name}`}
                      className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(v)}
                      aria-label={`Delete ${v.name}`}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Vehicle' : 'Add Demonstration Vehicle'}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Vehicle Name / Model
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. BYD Atto 3 or Suzuki Swift"
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Registration Number
            </label>
            <input
              type="text"
              required
              value={registrationNumber}
              onChange={(e) => setRegistrationNumber(e.target.value)}
              placeholder="BA 3 CHA 8412"
              className="w-full px-3.5 py-2.5 text-sm font-mono uppercase bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as VehicleCategory)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Color
              </label>
              <input
                type="text"
                required
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="Pearl White"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 accent-blue-600 rounded"
            />
            <span>Set as default vehicle for new bookings</span>
          </label>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              {editing ? 'Save Changes' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteVehicle(deleteTarget.id);
            toast.success(`Removed ${deleteTarget.name}`);
          }
        }}
        title="Delete Vehicle?"
        description={`Remove ${deleteTarget?.name} (${deleteTarget?.registrationNumber}) from your saved vehicles?`}
        confirmLabel="Delete Vehicle"
        variant="danger"
      />
    </UserDashboardLayout>
  );
}

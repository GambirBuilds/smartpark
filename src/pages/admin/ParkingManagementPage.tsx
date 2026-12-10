import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Eye, MapPin } from 'lucide-react';
import { AdminLayout } from '../../components/layout/AdminLayout';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useSmartPark } from '../../context/SmartParkContext';
import { CityName, ParkingFacility, VehicleCategory } from '../../types';
import { HERO_BANNER_IMAGE } from '../../data/mockParking';
import { formatCurrency } from '../../utils/formatters';
import { toast } from 'sonner';

const ALL_AMENITIES = [
  '24/7 Security',
  'CCTV',
  'EV Charging',
  'Covered',
  'Solar Canopy',
  'Elevator Access',
  'Wheelchair Access',
  'Valet',
];

const ALL_VEHICLES: VehicleCategory[] = ['Car', 'SUV', 'Electric Vehicle', 'Motorcycle'];

export function ParkingManagementPage() {
  const { facilities, addFacility, updateFacility, deleteFacility } = useSmartPark();

  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState<CityName | 'All'>('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ParkingFacility | null>(null);
  const [viewing, setViewing] = useState<ParkingFacility | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ParkingFacility | null>(null);

  const [name, setName] = useState('');
  const [city, setCity] = useState<CityName>('Kathmandu');
  const [address, setAddress] = useState('');
  const [pricePerHour, setPricePerHour] = useState(100);
  const [pricePerDay, setPricePerDay] = useState(800);
  const [openingHours, setOpeningHours] = useState('24 Hours (Mon–Sun)');
  const [capacityCount, setCapacityCount] = useState(12);
  const [amenities, setAmenities] = useState<string[]>(['CCTV', '24/7 Security']);
  const [vehicleCategories, setVehicleCategories] = useState<VehicleCategory[]>(['Car', 'SUV']);
  const [description, setDescription] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return facilities.filter((f) => {
      if (cityFilter !== 'All' && f.city !== cityFilter) return false;
      if (q) {
        return f.name.toLowerCase().includes(q) || f.address.toLowerCase().includes(q);
      }
      return true;
    });
  }, [facilities, search, cityFilter]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCity('Kathmandu');
    setAddress('');
    setPricePerHour(100);
    setPricePerDay(800);
    setOpeningHours('24 Hours (Mon–Sun)');
    setCapacityCount(12);
    setAmenities(['CCTV', '24/7 Security']);
    setVehicleCategories(['Car', 'SUV']);
    setDescription('Modern commercial parking facility with automated entry control.');
    setModalOpen(true);
  };

  const openEdit = (fac: ParkingFacility) => {
    setEditing(fac);
    setName(fac.name);
    setCity(fac.city);
    setAddress(fac.address);
    setPricePerHour(fac.pricePerHour);
    setPricePerDay(fac.pricePerDay);
    setOpeningHours(fac.openingHours);
    setCapacityCount(fac.slots.length);
    setAmenities(fac.amenities);
    setVehicleCategories(fac.vehicleCategories);
    setDescription(fac.description);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim()) {
      toast.error('Facility name and address are required.');
      return;
    }

    if (editing) {
      let nextSlots = [...editing.slots];
      if (capacityCount > nextSlots.length) {
        const extra = capacityCount - nextSlots.length;
        for (let i = 0; i < extra; i += 1) {
          const num = nextSlots.length + 1;
          nextSlots.push({
            id: `${editing.id}-X-${num}-${Date.now()}`,
            code: `X-${String(num).padStart(2, '0')}`,
            floor: 'Level 1',
            zone: 'X',
            status: 'available',
            vehicleCategory: vehicleCategories[0] || 'Car',
          });
        }
      } else if (capacityCount < nextSlots.length && capacityCount >= 1) {
        nextSlots = nextSlots.slice(0, capacityCount);
      }

      updateFacility(editing.id, {
        name: name.trim(),
        city,
        address: address.trim(),
        pricePerHour: Number(pricePerHour),
        pricePerDay: Number(pricePerDay),
        openingHours: openingHours.trim(),
        amenities,
        vehicleCategories,
        description: description.trim(),
        slots: nextSlots,
      });
      toast.success(`Updated ${name}`);
    } else {
      const slots = Array.from({ length: Math.max(4, capacityCount) }).map((_, idx) => ({
        id: `new-${idx}-${Date.now()}`,
        code: `A-${String(idx + 1).padStart(2, '0')}`,
        floor: 'Level 1',
        zone: 'A',
        status: 'available' as const,
        vehicleCategory: vehicleCategories[idx % Math.max(1, vehicleCategories.length)] || 'Car',
      }));

      const cityCoords: Record<CityName, [number, number]> = {
        Kathmandu: [27.7172, 85.324],
        Lalitpur: [27.6744, 85.3188],
        Bhaktapur: [27.671, 85.4298],
      };

      addFacility({
        name: name.trim(),
        city,
        address: address.trim(),
        coordinates: cityCoords[city],
        pricePerHour: Number(pricePerHour),
        pricePerDay: Number(pricePerDay),
        totalSlots: slots.length,
        distanceKm: 2.1,
        openingHours: openingHours.trim(),
        isOpenNow: true,
        amenities,
        vehicleCategories,
        images: [HERO_BANNER_IMAGE],
        description: description.trim(),
        slots,
      });
      toast.success(`Added ${name} to demonstration directory`);
    }
    setModalOpen(false);
  };

  return (
    <AdminLayout
      title="Parking Management"
      subtitle="Create, edit, price, and manage demonstration parking facilities"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Add Facility
        </button>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search facilities by name or address..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            {(['All', 'Kathmandu', 'Lalitpur', 'Bhaktapur'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCityFilter(c)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  cityFilter === c
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/40">
                  <th className="py-3.5 px-4">Facility</th>
                  <th className="py-3.5 px-4">City</th>
                  <th className="py-3.5 px-4 text-right">Hourly</th>
                  <th className="py-3.5 px-4 text-right">Daily</th>
                  <th className="py-3.5 px-4 text-right">Capacity</th>
                  <th className="py-3.5 px-4">Hours</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filtered.map((fac) => (
                  <tr key={fac.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-950 dark:text-white">{fac.name}</div>
                      <div className="text-xs text-slate-500 truncate max-w-[240px]">{fac.address}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium">{fac.city}</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium">
                      {formatCurrency(fac.pricePerHour)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      {formatCurrency(fac.pricePerDay)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {fac.availableSlots}
                      </span>{' '}
                      / {fac.totalSlots}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {fac.openingHours}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewing(fac)}
                          title="View facility details"
                          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(fac)}
                          title="Edit facility"
                          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(fac)}
                          title="Delete facility"
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add Parking Facility'}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Facility Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                City
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value as CityName)}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              >
                <option value="Kathmandu">Kathmandu</option>
                <option value="Lalitpur">Lalitpur</option>
                <option value="Bhaktapur">Bhaktapur</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Complete Address
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Hourly (NPR)
              </label>
              <input
                type="number"
                min={20}
                value={pricePerHour}
                onChange={(e) => setPricePerHour(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Daily Cap (NPR)
              </label>
              <input
                type="number"
                min={100}
                value={pricePerDay}
                onChange={(e) => setPricePerDay(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Total Slots
              </label>
              <input
                type="number"
                min={4}
                max={60}
                value={capacityCount}
                onChange={(e) => setCapacityCount(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Opening Hours
              </label>
              <input
                type="text"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Amenities
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ALL_AMENITIES.map((am) => (
                <label key={am} className="flex items-center gap-1.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={amenities.includes(am)}
                    onChange={() =>
                      setAmenities((prev) =>
                        prev.includes(am) ? prev.filter((x) => x !== am) : [...prev, am]
                      )
                    }
                    className="accent-blue-600 rounded"
                  />
                  <span>{am}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Vehicle Categories
            </span>
            <div className="flex flex-wrap gap-3">
              {ALL_VEHICLES.map((vc) => (
                <label key={vc} className="flex items-center gap-1.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vehicleCategories.includes(vc)}
                    onChange={() =>
                      setVehicleCategories((prev) =>
                        prev.includes(vc) ? prev.filter((x) => x !== vc) : [...prev, vc]
                      )
                    }
                    className="accent-blue-600 rounded"
                  />
                  <span>{vc}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
              {editing ? 'Update Facility' : 'Create Facility'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Facility Modal */}
      <Modal
        isOpen={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.name || 'Facility Details'}
        subtitle={viewing?.city}
      >
        {viewing && (
          <div className="space-y-4 text-sm">
            <p className="text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
              <span>{viewing.address}</span>
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{viewing.description}</p>
            <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
              <div>
                <span className="text-slate-500">Hourly Rate:</span>{' '}
                <strong className="font-mono">{formatCurrency(viewing.pricePerHour)}</strong>
              </div>
              <div>
                <span className="text-slate-500">Daily Cap:</span>{' '}
                <strong className="font-mono">{formatCurrency(viewing.pricePerDay)}</strong>
              </div>
              <div>
                <span className="text-slate-500">Available Slots:</span>{' '}
                <strong className="font-mono">
                  {viewing.availableSlots} / {viewing.totalSlots}
                </strong>
              </div>
              <div>
                <span className="text-slate-500">Opening Hours:</span>{' '}
                <strong>{viewing.openingHours}</strong>
              </div>
            </div>
            <div className="text-xs text-slate-500">
              Amenities: {viewing.amenities.join(' · ')}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteFacility(deleteTarget.id);
            toast.success(`Deleted ${deleteTarget.name}`);
          }
        }}
        title="Delete Parking Facility?"
        description={`Remove ${deleteTarget?.name} from the demonstration facility list?`}
        confirmLabel="Delete Facility"
        variant="danger"
      />
    </AdminLayout>
  );
}

import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Map as MapIcon, List, Columns2, RotateCcw } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { ParkingCard } from '../../components/parking/ParkingCard';
import { ParkingMap } from '../../components/parking/ParkingMap';
import { EmptyState } from '../../components/common/EmptyState';
import { useSmartPark } from '../../context/SmartParkContext';
import { CityName, VehicleCategory } from '../../types';
import { formatCurrency } from '../../utils/formatters';

const ALL_AMENITIES = [
  'EV Charging',
  '24/7 Security',
  'CCTV',
  'Covered',
  'Solar Canopy',
  'Wheelchair Access',
  'Valet',
];

export function ExplorePage() {
  const { facilities } = useSmartPark();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [city, setCity] = useState<CityName | 'All'>('All');
  const [maxPrice, setMaxPrice] = useState<number>(200);
  const [vehicleType, setVehicleType] = useState<VehicleCategory | 'All'>('All');
  const [minSlots, setMinSlots] = useState<number>(1);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [openNowOnly, setOpenNowOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'distance' | 'slots'>('popular');
  const [viewMode, setViewMode] = useState<'split' | 'list' | 'map'>('split');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const resetFilters = () => {
    setQuery('');
    setCity('All');
    setMaxPrice(200);
    setVehicleType('All');
    setMinSlots(1);
    setSelectedAmenities([]);
    setMinRating(0);
    setOpenNowOnly(false);
    setSortBy('popular');
  };

  const filteredFacilities = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = facilities.filter((f) => {
      if (q) {
        const match =
          f.name.toLowerCase().includes(q) ||
          f.city.toLowerCase().includes(q) ||
          f.address.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (city !== 'All' && f.city !== city) return false;
      if (f.pricePerHour > maxPrice) return false;
      if (vehicleType !== 'All' && !f.vehicleCategories.includes(vehicleType)) return false;
      if (f.availableSlots < minSlots) return false;
      if (f.rating < minRating) return false;
      if (openNowOnly && !f.isOpenNow) return false;
      if (selectedAmenities.length > 0) {
        const hasAll = selectedAmenities.every((a) => f.amenities.includes(a));
        if (!hasAll) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.pricePerHour - b.pricePerHour;
      if (sortBy === 'price-desc') return b.pricePerHour - a.pricePerHour;
      if (sortBy === 'distance') return a.distanceKm - b.distanceKm;
      if (sortBy === 'slots') return b.availableSlots - a.availableSlots;
      return b.reviewCount - a.reviewCount;
    });
  }, [facilities, query, city, maxPrice, vehicleType, minSlots, selectedAmenities, minRating, openNowOnly, sortBy]);

  return (
    <PublicLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header + Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950 dark:text-white tracking-tight">
              Explore Parking Across Kathmandu Valley
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Compare simulated hourly rates, EV bays, and live-style availability in Kathmandu, Lalitpur, and Bhaktapur.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowFiltersMobile((s) => !s)}
              className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>

            <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('split')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'split'
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                Split
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  viewMode === 'map'
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                Map
              </button>
            </div>
          </div>
        </div>

        {/* Search + Sort Bar */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by facility name, area, or street..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1 overflow-x-auto">
            {(['All', 'Kathmandu', 'Lalitpur', 'Bhaktapur'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCity(c)}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  city === c
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort parking facilities"
              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="popular">Sort: Most Popular</option>
              <option value="price-asc">Sort: Price Low to High</option>
              <option value="price-desc">Sort: Price High to Low</option>
              <option value="distance">Sort: Nearest Distance</option>
              <option value="slots">Sort: Most Available Bays</option>
            </select>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Filters Sidebar */}
          <aside
            className={`lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-6 ${
              showFiltersMobile ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-950 dark:text-white">Filters</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium mb-2">
                <span className="text-slate-700 dark:text-slate-300">Max Hourly Rate</span>
                <span className="font-mono tabular-nums text-slate-950 dark:text-white font-semibold">
                  {formatCurrency(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={200}
                step={10}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Vehicle Category
              </label>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as VehicleCategory | 'All')}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              >
                <option value="All">All Vehicles</option>
                <option value="Car">Car</option>
                <option value="SUV">SUV</option>
                <option value="Electric Vehicle">Electric Vehicle</option>
                <option value="Motorcycle">Motorcycle</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Minimum Available Bays
              </label>
              <select
                value={minSlots}
                onChange={(e) => setMinSlots(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg tabular-nums"
              >
                <option value={0}>Any availability</option>
                <option value={1}>At least 1 bay open</option>
                <option value={5}>At least 5 bays open</option>
                <option value={10}>At least 10 bays open</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Minimum Rating
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[0, 4.5, 4.8].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setMinRating(r)}
                    className={`py-1.5 text-xs font-medium rounded-lg border transition-colors tabular-nums ${
                      minRating === r
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {r === 0 ? 'All' : `${r}+ ★`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Open Now Only</span>
                <input
                  type="checkbox"
                  checked={openNowOnly}
                  onChange={(e) => setOpenNowOnly(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
              </label>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2.5">
                Facility Amenities
              </span>
              <div className="space-y-2">
                {ALL_AMENITIES.map((amenity) => (
                  <label key={amenity} className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedAmenities.includes(amenity)}
                      onChange={() => toggleAmenity(amenity)}
                      className="w-4 h-4 accent-blue-600 rounded"
                    />
                    <span>{amenity}</span>
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Results + Map */}
          <div className="lg:col-span-9 space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">
                Showing <strong className="text-slate-900 dark:text-white">{filteredFacilities.length}</strong> parking facilities
              </span>
              <span>Simulated availability data</span>
            </div>

            {filteredFacilities.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No matching parking facilities"
                description="Try expanding your hourly budget, clearing amenity filters, or switching to All Cities."
                action={
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    Reset All Filters
                  </button>
                }
              />
            ) : (
              <>
                {(viewMode === 'map' || viewMode === 'split') && (
                  <ParkingMap
                    facilities={filteredFacilities}
                    selectedFacilityId={hoveredId}
                    onSelectFacility={(id) => setHoveredId(id)}
                    onOpenFacility={(id) => navigate(`/parking/${id}`)}
                    heightClass={viewMode === 'map' ? 'h-[600px]' : 'h-[340px]'}
                  />
                )}

                {viewMode !== 'map' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredFacilities.map((facility) => (
                      <ParkingCard
                        key={facility.id}
                        facility={facility}
                        isSelected={hoveredId === facility.id}
                        onHover={setHoveredId}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

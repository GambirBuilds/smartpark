import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Star, ArrowRight } from 'lucide-react';
import { ParkingFacility } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { SmartImage } from '../common/SmartImage';
import { useSmartPark } from '../../context/SmartParkContext';
import { toast } from 'sonner';

interface ParkingCardProps {
  facility: ParkingFacility;
  isSelected?: boolean;
  onHover?: (id: string | null) => void;
}

export function ParkingCard({ facility, isSelected, onHover }: ParkingCardProps) {
  const { savedFacilityIds, toggleSavedFacility } = useSmartPark();
  const isSaved = savedFacilityIds.includes(facility.id);

  const handleToggleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSavedFacility(facility.id);
    toast.success(isSaved ? `Removed ${facility.name} from saved` : `Saved ${facility.name}`);
  };

  return (
    <article
      onMouseEnter={() => onHover?.(facility.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group bg-white dark:bg-slate-900 border rounded-xl overflow-hidden transition-all duration-200 flex flex-col ${
        isSelected
          ? 'border-blue-600 ring-2 ring-blue-600/20'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <SmartImage
          src={facility.images[0]}
          alt={facility.name}
          fallbackTitle={facility.name}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={isSaved ? 'Remove from saved parking' : 'Save parking facility'}
          className={`absolute top-3 right-3 p-2 rounded-lg backdrop-blur-sm border transition-colors ${
            isSaved
              ? 'bg-blue-600 text-white border-blue-500'
              : 'bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700 hover:bg-white'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            {facility.rating.toFixed(1)} ({facility.reviewCount})
          </span>
          <span aria-hidden="true">·</span>
          <span>{facility.distanceKm.toFixed(1)} km away</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              facility.availableSlots > 0
                ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                : 'text-red-600 dark:text-red-400 font-medium'
            }
          >
            {facility.availableSlots} bays open
          </span>
        </div>

        <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white leading-snug">
          <Link to={`/parking/${facility.id}`} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            {facility.name}
          </Link>
        </h3>

        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
          <span className="line-clamp-1">{facility.address}</span>
        </p>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
          {facility.amenities.slice(0, 4).join(' · ')}
        </p>

        <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <span className="text-lg font-bold text-slate-950 dark:text-white font-mono tabular-nums">
              {formatCurrency(facility.pricePerHour)}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400"> / hr</span>
          </div>

          <Link
            to={`/parking/${facility.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            View Details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

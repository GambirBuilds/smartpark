import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { UserDashboardLayout } from '../../components/layout/UserDashboardLayout';
import { ParkingCard } from '../../components/parking/ParkingCard';
import { EmptyState } from '../../components/common/EmptyState';
import { useSmartPark } from '../../context/SmartParkContext';

export function SavedParkingPage() {
  const { facilities, savedFacilityIds } = useSmartPark();
  const savedFacilities = facilities.filter((f) => savedFacilityIds.includes(f.id));

  return (
    <UserDashboardLayout
      title="Saved Parking"
      subtitle="Quick access to your bookmarked parking locations across Kathmandu Valley"
    >
      {savedFacilities.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No Saved Parking Facilities"
          description="Tap the bookmark icon on any facility card while exploring to save it here."
          action={
            <Link
              to="/explore"
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
            >
              Explore Parking Locations
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedFacilities.map((fac) => (
            <ParkingCard key={fac.id} facility={fac} />
          ))}
        </div>
      )}
    </UserDashboardLayout>
  );
}

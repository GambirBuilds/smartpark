export type VehicleCategory = 'Car' | 'SUV' | 'Motorcycle' | 'Electric Vehicle';

export type SlotStatus = 'available' | 'occupied' | 'reserved' | 'unavailable';

export type BookingStatus = 'Upcoming' | 'Active' | 'Completed' | 'Cancelled';

export type UserRole = 'customer' | 'admin';

export type AccountStatus = 'Active' | 'Suspended';

export type CityName = 'Kathmandu' | 'Lalitpur' | 'Bhaktapur';

export interface ParkingSlot {
  id: string;
  code: string;
  floor: string;
  zone: string;
  status: SlotStatus;
  vehicleCategory: VehicleCategory;
  hasEvCharger?: boolean;
}

export interface FacilityReview {
  id: string;
  author: string;
  role: string;
  rating: number;
  date: string;
  comment: string;
}

export interface ParkingFacility {
  id: string;
  name: string;
  city: CityName;
  address: string;
  coordinates: [number, number];
  pricePerHour: number;
  pricePerDay: number;
  totalSlots: number;
  availableSlots: number;
  rating: number;
  reviewCount: number;
  distanceKm: number;
  openingHours: string;
  isOpenNow: boolean;
  isFeatured?: boolean;
  amenities: string[];
  vehicleCategories: VehicleCategory[];
  images: string[];
  description: string;
  slots: ParkingSlot[];
  reviews: FacilityReview[];
}

export interface Booking {
  id: string;
  reference: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  facilityId: string;
  facilityName: string;
  facilityAddress: string;
  slotId: string;
  slotCode: string;
  vehicleCategory: VehicleCategory;
  vehicleName: string;
  vehiclePlate: string;
  date: string;
  entryTime: string;
  exitTime: string;
  durationHours: number;
  baseAmount: number;
  serviceFee: number;
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
  notes?: string;
}

export interface Vehicle {
  id: string;
  userId: string;
  name: string;
  registrationNumber: string;
  category: VehicleCategory;
  color: string;
  isDefault: boolean;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: CityName;
  role: UserRole;
  status: AccountStatus;
  joinedDate: string;
  totalBookings: number;
  totalSpent: number;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'booking' | 'system' | 'reminder';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export interface PricingSettings {
  serviceFeePercent: number;
  evChargingSurchargePerHour: number;
  gracePeriodMinutes: number;
  peakHourMultiplier: number;
  autoReleaseHoldMinutes: number;
  maintenanceBanner: boolean;
}

export interface UserPreferences {
  emailConfirmations: boolean;
  arrivalReminders: boolean;
  evChargeAlerts: boolean;
  defaultVehicleCategory: VehicleCategory;
}

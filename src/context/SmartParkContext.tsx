import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AppNotification,
  Booking,
  BookingStatus,
  CityName,
  ParkingFacility,
  ParkingSlot,
  PricingSettings,
  UserAccount,
  UserPreferences,
  UserRole,
  Vehicle,
  VehicleCategory,
} from '../types';
import { INITIAL_FACILITIES } from '../data/mockParking';
import { INITIAL_BOOKINGS, INITIAL_NOTIFICATIONS, INITIAL_VEHICLES } from '../data/mockBookings';
import { INITIAL_USERS } from '../data/mockUsers';
import { generateBookingReference, hasBookingOverlap } from '../utils/formatters';

interface CreateBookingInput {
  facilityId: string;
  slotId: string;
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
  notes?: string;
}

interface SmartParkContextValue {
  currentUser: UserAccount | null;
  facilities: ParkingFacility[];
  bookings: Booking[];
  vehicles: Vehicle[];
  users: UserAccount[];
  notifications: AppNotification[];
  savedFacilityIds: string[];
  pricingSettings: PricingSettings;
  userPreferences: UserPreferences;
  login: (email: string, password: string) => { ok: boolean; error?: string; user?: UserAccount };
  loginAsDemo: (role: UserRole) => UserAccount;
  register: (payload: { name: string; email: string; phone: string; city?: CityName }) => { ok: boolean; error?: string; user?: UserAccount };
  logout: () => void;
  updateProfile: (updates: Partial<UserAccount>) => void;
  createBooking: (input: CreateBookingInput) => { ok: boolean; error?: string; booking?: Booking };
  cancelBooking: (bookingId: string) => void;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  addVehicle: (vehicle: Omit<Vehicle, 'id' | 'userId'>) => void;
  updateVehicle: (id: string, updates: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;
  setDefaultVehicle: (id: string) => void;
  toggleSavedFacility: (facilityId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  addFacility: (facility: Omit<ParkingFacility, 'id' | 'availableSlots' | 'reviewCount' | 'rating' | 'reviews'>) => ParkingFacility;
  updateFacility: (id: string, updates: Partial<ParkingFacility>) => void;
  deleteFacility: (id: string) => void;
  addSlot: (facilityId: string, slot: Omit<ParkingSlot, 'id'>) => void;
  updateSlot: (facilityId: string, slotId: string, updates: Partial<ParkingSlot>) => void;
  deleteSlot: (facilityId: string, slotId: string) => void;
  updateUser: (userId: string, updates: Partial<UserAccount>) => void;
  updatePricingSettings: (updates: Partial<PricingSettings>) => void;
  updateUserPreferences: (updates: Partial<UserPreferences>) => void;
  resetDemoData: () => void;
}

const DEFAULT_PRICING: PricingSettings = {
  serviceFeePercent: 10,
  evChargingSurchargePerHour: 35,
  gracePeriodMinutes: 15,
  peakHourMultiplier: 1.0,
  autoReleaseHoldMinutes: 20,
  maintenanceBanner: false,
};

const DEFAULT_PREFERENCES: UserPreferences = {
  emailConfirmations: true,
  arrivalReminders: true,
  evChargeAlerts: true,
  defaultVehicleCategory: 'Car',
};

const KEYS = {
  currentUser: 'smartpark_current_user_v1',
  facilities: 'smartpark_facilities_v1',
  bookings: 'smartpark_bookings_v1',
  vehicles: 'smartpark_vehicles_v1',
  users: 'smartpark_users_v1',
  notifications: 'smartpark_notifications_v1',
  saved: 'smartpark_saved_v1',
  pricing: 'smartpark_pricing_v1',
  preferences: 'smartpark_prefs_v1',
};

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function recalcAvailability(facility: ParkingFacility): ParkingFacility {
  const availableSlots = facility.slots.filter((s) => s.status === 'available').length;
  return {
    ...facility,
    totalSlots: facility.slots.length,
    availableSlots,
  };
}

const SmartParkContext = createContext<SmartParkContextValue | undefined>(undefined);

export function SmartParkProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<UserAccount[]>(() => loadState(KEYS.users, INITIAL_USERS));
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => loadState(KEYS.currentUser, null));
  const [facilities, setFacilities] = useState<ParkingFacility[]>(() =>
    loadState(KEYS.facilities, INITIAL_FACILITIES).map(recalcAvailability)
  );
  const [bookings, setBookings] = useState<Booking[]>(() => loadState(KEYS.bookings, INITIAL_BOOKINGS));
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => loadState(KEYS.vehicles, INITIAL_VEHICLES));
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    loadState(KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [savedFacilityIds, setSavedFacilityIds] = useState<string[]>(() =>
    loadState(KEYS.saved, ['fac-durbar-marg', 'fac-jhamsikhel-hub'])
  );
  const [pricingSettings, setPricingSettings] = useState<PricingSettings>(() =>
    loadState(KEYS.pricing, DEFAULT_PRICING)
  );
  const [userPreferences, setUserPreferences] = useState<UserPreferences>(() =>
    loadState(KEYS.preferences, DEFAULT_PREFERENCES)
  );

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.users, JSON.stringify(users));
    } catch {}
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.currentUser, JSON.stringify(currentUser));
    } catch {}
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.facilities, JSON.stringify(facilities));
    } catch {}
  }, [facilities]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.bookings, JSON.stringify(bookings));
    } catch {}
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.vehicles, JSON.stringify(vehicles));
    } catch {}
  }, [vehicles]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.notifications, JSON.stringify(notifications));
    } catch {}
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.saved, JSON.stringify(savedFacilityIds));
    } catch {}
  }, [savedFacilityIds]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.pricing, JSON.stringify(pricingSettings));
    } catch {}
  }, [pricingSettings]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.preferences, JSON.stringify(userPreferences));
    } catch {}
  }, [userPreferences]);

  const login = (email: string, password: string) => {
    if (!email.trim() || !password.trim()) {
      return { ok: false, error: 'Please enter both email and password.' };
    }
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return { ok: false, error: 'No demonstration account matched that email. Use Demo Driver or Demo Admin below.' };
    }
    if (found.status === 'Suspended') {
      return { ok: false, error: 'This demonstration account is currently suspended.' };
    }
    setCurrentUser(found);
    return { ok: true, user: found };
  };

  const loginAsDemo = (role: UserRole) => {
    const target =
      users.find((u) => u.role === role) ||
      (role === 'admin' ? INITIAL_USERS[1] : INITIAL_USERS[0]);
    setCurrentUser(target);
    return target;
  };

  const register = (payload: { name: string; email: string; phone: string; city?: CityName }) => {
    const existing = users.find((u) => u.email.toLowerCase() === payload.email.trim().toLowerCase());
    if (existing) {
      return { ok: false, error: 'An account with this email already exists in this browser.' };
    }
    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      city: payload.city || 'Kathmandu',
      role: 'customer',
      status: 'Active',
      joinedDate: new Date().toISOString().slice(0, 10),
      totalBookings: 0,
      totalSpent: 0,
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const updateProfile = (updates: Partial<UserAccount>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  };

  const createBooking = (input: CreateBookingInput) => {
    const facility = facilities.find((f) => f.id === input.facilityId);
    if (!facility) {
      return { ok: false, error: 'Selected parking facility was not found.' };
    }
    const slot = facility.slots.find((s) => s.id === input.slotId);
    if (!slot) {
      return { ok: false, error: 'Selected parking slot was not found.' };
    }
    if (slot.status !== 'available') {
      return {
        ok: false,
        error: `Slot ${slot.code} is currently ${slot.status}. Please select an available green slot.`,
      };
    }

    const overlap = hasBookingOverlap(
      bookings,
      input.facilityId,
      input.slotId,
      input.date,
      input.entryTime,
      input.exitTime
    );
    if (overlap) {
      return {
        ok: false,
        error: `Slot ${slot.code} already has a demonstration booking (${overlap.reference}) from ${overlap.entryTime} to ${overlap.exitTime} on ${overlap.date}.`,
      };
    }

    const activeUser = currentUser || INITIAL_USERS[0];
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      reference: generateBookingReference(),
      userId: activeUser.id,
      customerName: activeUser.name,
      customerEmail: activeUser.email,
      facilityId: facility.id,
      facilityName: facility.name,
      facilityAddress: facility.address,
      slotId: slot.id,
      slotCode: slot.code,
      vehicleCategory: input.vehicleCategory,
      vehicleName: input.vehicleName,
      vehiclePlate: input.vehiclePlate,
      date: input.date,
      entryTime: input.entryTime,
      exitTime: input.exitTime,
      durationHours: input.durationHours,
      baseAmount: input.baseAmount,
      serviceFee: input.serviceFee,
      totalAmount: input.totalAmount,
      status: 'Upcoming',
      createdAt: new Date().toISOString(),
      notes: input.notes,
    };

    setBookings((prev) => [newBooking, ...prev]);

    setFacilities((prev) =>
      prev.map((f) => {
        if (f.id !== facility.id) return f;
        const nextSlots = f.slots.map((s) =>
          s.id === slot.id ? { ...s, status: 'reserved' as const } : s
        );
        return recalcAvailability({ ...f, slots: nextSlots });
      })
    );

    const newNotification: AppNotification = {
      id: `notif-${Date.now()}`,
      userId: activeUser.id,
      title: 'Demonstration Booking Confirmed',
      message: `Ref ${newBooking.reference}: Bay ${slot.code} reserved at ${facility.name} for ${input.date} (${input.entryTime}–${input.exitTime}).`,
      type: 'booking',
      timestamp: new Date().toISOString(),
      read: false,
      actionUrl: `/dashboard/bookings/${newBooking.id}`,
    };
    setNotifications((prev) => [newNotification, ...prev]);

    return { ok: true, booking: newBooking };
  };

  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, status } : b)));

    setFacilities((prev) =>
      prev.map((f) => {
        if (f.id !== target.facilityId) return f;
        const nextSlots = f.slots.map((s) => {
          if (s.id !== target.slotId) return s;
          if (status === 'Cancelled' || status === 'Completed') {
            return { ...s, status: 'available' as const };
          }
          if (status === 'Active') {
            return { ...s, status: 'occupied' as const };
          }
          if (status === 'Upcoming') {
            return { ...s, status: 'reserved' as const };
          }
          return s;
        });
        return recalcAvailability({ ...f, slots: nextSlots });
      })
    );
  };

  const cancelBooking = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;
    updateBookingStatus(bookingId, 'Cancelled');
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        userId: target.userId,
        title: 'Demonstration Booking Cancelled',
        message: `Reservation ${target.reference} for ${target.facilityName} (Slot ${target.slotCode}) has been cancelled.`,
        type: 'booking',
        timestamp: new Date().toISOString(),
        read: false,
        actionUrl: `/dashboard/bookings/${target.id}`,
      },
      ...prev,
    ]);
  };

  const addVehicle = (vehicle: Omit<Vehicle, 'id' | 'userId'>) => {
    const userId = currentUser?.id || 'usr-demo-customer';
    const newVehicle: Vehicle = {
      ...vehicle,
      id: `veh-${Date.now()}`,
      userId,
    };
    setVehicles((prev) => {
      const cleaned = newVehicle.isDefault
        ? prev.map((v) => ({ ...v, isDefault: false }))
        : prev;
      return [newVehicle, ...cleaned];
    });
  };

  const updateVehicle = (id: string, updates: Partial<Vehicle>) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id === id) return { ...v, ...updates };
        if (updates.isDefault) return { ...v, isDefault: false };
        return v;
      })
    );
  };

  const deleteVehicle = (id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
  };

  const setDefaultVehicle = (id: string) => {
    setVehicles((prev) => prev.map((v) => ({ ...v, isDefault: v.id === id })));
  };

  const toggleSavedFacility = (facilityId: string) => {
    setSavedFacilityIds((prev) =>
      prev.includes(facilityId) ? prev.filter((id) => id !== facilityId) : [...prev, facilityId]
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const addFacility = (
    facility: Omit<ParkingFacility, 'id' | 'availableSlots' | 'reviewCount' | 'rating' | 'reviews'>
  ) => {
    const created: ParkingFacility = recalcAvailability({
      ...facility,
      id: `fac-${Date.now()}`,
      availableSlots: facility.slots.filter((s) => s.status === 'available').length,
      rating: 4.7,
      reviewCount: 1,
      reviews: [],
    });
    setFacilities((prev) => [created, ...prev]);
    return created;
  };

  const updateFacility = (id: string, updates: Partial<ParkingFacility>) => {
    setFacilities((prev) =>
      prev.map((f) => (f.id === id ? recalcAvailability({ ...f, ...updates }) : f))
    );
  };

  const deleteFacility = (id: string) => {
    setFacilities((prev) => prev.filter((f) => f.id !== id));
  };

  const addSlot = (facilityId: string, slot: Omit<ParkingSlot, 'id'>) => {
    setFacilities((prev) =>
      prev.map((f) => {
        if (f.id !== facilityId) return f;
        const created: ParkingSlot = { ...slot, id: `${facilityId}-${slot.code}-${Date.now()}` };
        return recalcAvailability({ ...f, slots: [...f.slots, created] });
      })
    );
  };

  const updateSlot = (facilityId: string, slotId: string, updates: Partial<ParkingSlot>) => {
    setFacilities((prev) =>
      prev.map((f) => {
        if (f.id !== facilityId) return f;
        const nextSlots = f.slots.map((s) => (s.id === slotId ? { ...s, ...updates } : s));
        return recalcAvailability({ ...f, slots: nextSlots });
      })
    );
  };

  const deleteSlot = (facilityId: string, slotId: string) => {
    setFacilities((prev) =>
      prev.map((f) => {
        if (f.id !== facilityId) return f;
        return recalcAvailability({ ...f, slots: f.slots.filter((s) => s.id !== slotId) });
      })
    );
  };

  const updateUser = (userId: string, updates: Partial<UserAccount>) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...updates } : u)));
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, ...updates } : null));
    }
  };

  const updatePricingSettings = (updates: Partial<PricingSettings>) => {
    setPricingSettings((prev) => ({ ...prev, ...updates }));
  };

  const updateUserPreferences = (updates: Partial<UserPreferences>) => {
    setUserPreferences((prev) => ({ ...prev, ...updates }));
  };

  const resetDemoData = () => {
    Object.values(KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {}
    });
    setUsers(INITIAL_USERS);
    setFacilities(INITIAL_FACILITIES.map(recalcAvailability));
    setBookings(INITIAL_BOOKINGS);
    setVehicles(INITIAL_VEHICLES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSavedFacilityIds(['fac-durbar-marg', 'fac-jhamsikhel-hub']);
    setPricingSettings(DEFAULT_PRICING);
    setUserPreferences(DEFAULT_PREFERENCES);
  };

  return (
    <SmartParkContext.Provider
      value={{
        currentUser,
        facilities,
        bookings,
        vehicles,
        users,
        notifications,
        savedFacilityIds,
        pricingSettings,
        userPreferences,
        login,
        loginAsDemo,
        register,
        logout,
        updateProfile,
        createBooking,
        cancelBooking,
        updateBookingStatus,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        setDefaultVehicle,
        toggleSavedFacility,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        addFacility,
        updateFacility,
        deleteFacility,
        addSlot,
        updateSlot,
        deleteSlot,
        updateUser,
        updatePricingSettings,
        updateUserPreferences,
        resetDemoData,
      }}
    >
      {children}
    </SmartParkContext.Provider>
  );
}

export function useSmartPark(): SmartParkContextValue {
  const ctx = useContext(SmartParkContext);
  if (!ctx) throw new Error('useSmartPark must be used inside SmartParkProvider');
  return ctx;
}

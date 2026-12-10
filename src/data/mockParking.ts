import { ParkingFacility, ParkingSlot, SlotStatus, VehicleCategory } from '../types';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_smartpark_pavilion_1796915776774.jpg';

const IMG_DURBAR_MARG = '/src/assets/images/facility_durbar_marg_1796915777395.jpg';
const IMG_THAMEL = '/src/assets/images/facility_thamel_central_1796915777262.jpg';
const IMG_JHAMSIKHEL = '/src/assets/images/facility_jhamsikhel_hub_1796915779796.jpg';
const IMG_PULCHOWK = '/src/assets/images/facility_pulchowk_plaza_1796915779414.jpg';
const IMG_BHAKTAPUR = '/src/assets/images/facility_bhaktapur_gateway_1796915777843.jpg';

function buildSlots(
  prefix: string,
  pattern: {
    floor: string;
    zone: string;
    count: number;
    category: VehicleCategory;
    ev?: boolean;
    statuses: SlotStatus[];
  }[]
): ParkingSlot[] {
  const slots: ParkingSlot[] = [];
  pattern.forEach((group) => {
    for (let i = 1; i <= group.count; i += 1) {
      const code = `${group.zone}-${String(i).padStart(2, '0')}`;
      const status = group.statuses[(i - 1) % group.statuses.length];
      slots.push({
        id: `${prefix}-${code}`,
        code,
        floor: group.floor,
        zone: group.zone,
        status,
        vehicleCategory: group.category,
        hasEvCharger: Boolean(group.ev),
      });
    }
  });
  return slots;
}

export const INITIAL_FACILITIES: ParkingFacility[] = [
  {
    id: 'fac-durbar-marg',
    name: 'Durbar Marg Smart Tower',
    city: 'Kathmandu',
    address: 'Durbar Marg Central Avenue, Ward 1, Kathmandu 44600',
    coordinates: [27.7119, 85.3177],
    pricePerHour: 120,
    pricePerDay: 950,
    totalSlots: 24,
    availableSlots: 11,
    rating: 4.9,
    reviewCount: 248,
    distanceKm: 0.6,
    openingHours: '24 Hours (Mon–Sun)',
    isOpenNow: true,
    isFeatured: true,
    amenities: ['24/7 Security', 'CCTV', 'EV Charging', 'Covered', 'Elevator Access', 'Wheelchair Access'],
    vehicleCategories: ['Car', 'SUV', 'Electric Vehicle', 'Motorcycle'],
    images: [IMG_DURBAR_MARG, HERO_BANNER_IMAGE, IMG_JHAMSIKHEL],
    description:
      'Multi-level automated concrete and glass parking tower steps away from Narayanhiti Palace Museum and Durbar Marg commercial offices. Features license-plate camera gates, dedicated EV fast-charging bays, and high-clearance SUV decks.',
    slots: buildSlots('dm', [
      {
        floor: 'Level 1',
        zone: 'A',
        count: 8,
        category: 'Car',
        statuses: ['available', 'occupied', 'available', 'reserved', 'available', 'occupied', 'available', 'unavailable'],
      },
      {
        floor: 'Level 1',
        zone: 'E',
        count: 4,
        category: 'Electric Vehicle',
        ev: true,
        statuses: ['available', 'reserved', 'available', 'occupied'],
      },
      {
        floor: 'Level 2',
        zone: 'B',
        count: 6,
        category: 'SUV',
        statuses: ['available', 'occupied', 'available', 'available', 'reserved', 'occupied'],
      },
      {
        floor: 'Level 2',
        zone: 'M',
        count: 6,
        category: 'Motorcycle',
        statuses: ['available', 'available', 'occupied', 'available', 'reserved', 'unavailable'],
      },
    ]),
    reviews: [
      {
        id: 'rev-1',
        author: 'Saurav Adhikari',
        role: 'Corporate Commuter',
        rating: 5,
        date: '2026-11-28',
        comment: 'Booked bay A-03 before leaving Patan. Entry barrier scanned smoothly and elevator goes straight to Durbar Marg.',
      },
      {
        id: 'rev-2',
        author: 'Nisha Tuladhar',
        role: 'EV Driver',
        rating: 5,
        date: '2026-11-19',
        comment: 'Dedicated EV bays on Level 1 are well lit and clearly marked. Worth every rupee compared to street parking.',
      },
    ],
  },
  {
    id: 'fac-thamel-plaza',
    name: 'Thamel Central Parking Plaza',
    city: 'Kathmandu',
    address: 'Chaksibari Marg, Thamel, Kathmandu 44600',
    coordinates: [27.7154, 85.3123],
    pricePerHour: 100,
    pricePerDay: 800,
    totalSlots: 20,
    availableSlots: 9,
    rating: 4.7,
    reviewCount: 192,
    distanceKm: 1.1,
    openingHours: '05:30 AM – 11:30 PM',
    isOpenNow: true,
    isFeatured: true,
    amenities: ['Covered', 'CCTV', '24/7 Security', 'Valet'],
    vehicleCategories: ['Car', 'SUV', 'Motorcycle'],
    images: [IMG_THAMEL, IMG_DURBAR_MARG, HERO_BANNER_IMAGE],
    description:
      'High-capacity covered parking plaza positioned at the edge of Thamel pedestrian district. Ideal for dining, boutique hotel guests, and evening shoppers avoiding narrow inner-alley congestion.',
    slots: buildSlots('th', [
      {
        floor: 'Ground Deck',
        zone: 'A',
        count: 8,
        category: 'Car',
        statuses: ['available', 'occupied', 'occupied', 'available', 'reserved', 'available', 'occupied', 'available'],
      },
      {
        floor: 'Ground Deck',
        zone: 'B',
        count: 6,
        category: 'SUV',
        statuses: ['occupied', 'available', 'available', 'reserved', 'occupied', 'unavailable'],
      },
      {
        floor: 'Mezzanine',
        zone: 'M',
        count: 6,
        category: 'Motorcycle',
        statuses: ['available', 'available', 'occupied', 'available', 'reserved', 'occupied'],
      },
    ]),
    reviews: [
      {
        id: 'rev-3',
        author: 'Bikash Shrestha',
        role: 'Restaurant Owner',
        rating: 5,
        date: '2026-12-01',
        comment: 'Wide concrete lanes make maneuvering effortless even during Friday evening rush around Thamel.',
      },
    ],
  },
  {
    id: 'fac-jhamsikhel-hub',
    name: 'Jhamsikhel EV & Smart Hub',
    city: 'Lalitpur',
    address: 'Jhamsikhel Road, Ward 3, Lalitpur 44700',
    coordinates: [27.6798, 85.3081],
    pricePerHour: 90,
    pricePerDay: 720,
    totalSlots: 20,
    availableSlots: 10,
    rating: 4.8,
    reviewCount: 164,
    distanceKm: 3.4,
    openingHours: '24 Hours (Mon–Sun)',
    isOpenNow: true,
    isFeatured: true,
    amenities: ['EV Charging', 'Covered', 'CCTV', '24/7 Security', 'Wheelchair Access'],
    vehicleCategories: ['Electric Vehicle', 'Car', 'SUV', 'Motorcycle'],
    images: [IMG_JHAMSIKHEL, HERO_BANNER_IMAGE, IMG_PULCHOWK],
    description:
      'Lalitpur’s premier underground and semi-open mobility hub featuring epoxy-coated lanes, Type-2 and CCS2 EV chargers, and direct pedestrian walkways into Jhamsikhel’s dining and coworking corridor.',
    slots: buildSlots('jh', [
      {
        floor: 'Basement 1',
        zone: 'E',
        count: 6,
        category: 'Electric Vehicle',
        ev: true,
        statuses: ['available', 'available', 'occupied', 'reserved', 'available', 'occupied'],
      },
      {
        floor: 'Basement 1',
        zone: 'A',
        count: 8,
        category: 'Car',
        statuses: ['available', 'occupied', 'available', 'available', 'reserved', 'occupied', 'available', 'unavailable'],
      },
      {
        floor: 'Basement 2',
        zone: 'B',
        count: 6,
        category: 'SUV',
        statuses: ['available', 'available', 'occupied', 'reserved', 'available', 'occupied'],
      },
    ]),
    reviews: [
      {
        id: 'rev-4',
        author: 'Prashant Maharjan',
        role: 'Product Lead',
        rating: 5,
        date: '2026-11-25',
        comment: 'Cleanest basement parking in Lalitpur. Being able to reserve an EV charging stall ahead of client meetings saves 20 minutes.',
      },
    ],
  },
  {
    id: 'fac-pulchowk-plaza',
    name: 'Pulchowk Solar Parkade',
    city: 'Lalitpur',
    address: 'Pulchowk Engineering Corridor, Harihar Bhawan, Lalitpur 44700',
    coordinates: [27.6805, 85.3188],
    pricePerHour: 80,
    pricePerDay: 640,
    totalSlots: 20,
    availableSlots: 10,
    rating: 4.6,
    reviewCount: 131,
    distanceKm: 2.9,
    openingHours: '06:00 AM – 10:00 PM',
    isOpenNow: true,
    isFeatured: true,
    amenities: ['Solar Canopy', 'CCTV', '24/7 Security', 'EV Charging'],
    vehicleCategories: ['Car', 'SUV', 'Motorcycle', 'Electric Vehicle'],
    images: [IMG_PULCHOWK, IMG_JHAMSIKHEL, IMG_BHAKTAPUR],
    description:
      'Solar-shaded commercial parkade serving Pulchowk offices, UN House, and Labim Mall visitors. Features ticketless entry kiosks, wide turning radii, and discounted full-day commuter rates.',
    slots: buildSlots('pu', [
      {
        floor: 'Solar Deck',
        zone: 'A',
        count: 8,
        category: 'Car',
        statuses: ['available', 'available', 'occupied', 'reserved', 'available', 'occupied', 'available', 'available'],
      },
      {
        floor: 'Solar Deck',
        zone: 'B',
        count: 6,
        category: 'SUV',
        statuses: ['occupied', 'available', 'reserved', 'available', 'occupied', 'unavailable'],
      },
      {
        floor: 'East Wing',
        zone: 'M',
        count: 6,
        category: 'Motorcycle',
        statuses: ['available', 'occupied', 'available', 'available', 'reserved', 'occupied'],
      },
    ]),
    reviews: [
      {
        id: 'rev-5',
        author: 'Anjana Karki',
        role: 'Architect',
        rating: 4,
        date: '2026-11-12',
        comment: 'Solar canopy keeps the cabin cool all afternoon. Very fair daily cap for full-day office visits.',
      },
    ],
  },
  {
    id: 'fac-bhaktapur-gateway',
    name: 'Bhaktapur Heritage Transit Hub',
    city: 'Bhaktapur',
    address: 'Kamalbinayak & Durbar Gateway Road, Bhaktapur 44800',
    coordinates: [27.6736, 85.4301],
    pricePerHour: 65,
    pricePerDay: 480,
    totalSlots: 20,
    availableSlots: 11,
    rating: 4.8,
    reviewCount: 117,
    distanceKm: 12.8,
    openingHours: '05:00 AM – 10:30 PM',
    isOpenNow: true,
    isFeatured: true,
    amenities: ['Solar Canopy', 'CCTV', 'Wheelchair Access', 'EV Charging'],
    vehicleCategories: ['Car', 'SUV', 'Motorcycle', 'Electric Vehicle'],
    images: [IMG_BHAKTAPUR, IMG_PULCHOWK, HERO_BANNER_IMAGE],
    description:
      'Designed to protect Bhaktapur’s pedestrian heritage core, this brick-and-solar park-and-walk facility sits three minutes from Durbar Square with shaded walkways and dedicated EV bays.',
    slots: buildSlots('bh', [
      {
        floor: 'North Courtyard',
        zone: 'A',
        count: 8,
        category: 'Car',
        statuses: ['available', 'available', 'occupied', 'available', 'reserved', 'available', 'occupied', 'available'],
      },
      {
        floor: 'North Courtyard',
        zone: 'E',
        count: 4,
        category: 'Electric Vehicle',
        ev: true,
        statuses: ['available', 'available', 'occupied', 'reserved'],
      },
      {
        floor: 'South Courtyard',
        zone: 'B',
        count: 4,
        category: 'SUV',
        statuses: ['available', 'occupied', 'available', 'unavailable'],
      },
      {
        floor: 'South Courtyard',
        zone: 'M',
        count: 4,
        category: 'Motorcycle',
        statuses: ['available', 'occupied', 'available', 'reserved'],
      },
    ]),
    reviews: [
      {
        id: 'rev-6',
        author: 'Ramesh Prajapati',
        role: 'Heritage Guide',
        rating: 5,
        date: '2026-11-30',
        comment: 'Guests love parking here before walking into Taumadhi and Durbar Square. Clean pathways and zero street hassle.',
      },
    ],
  },
  {
    id: 'fac-airport-pavilion',
    name: 'Sinamangal Airport Smart Pavilion',
    city: 'Kathmandu',
    address: 'Ring Road Terminal Approach, Sinamangal, Kathmandu 44600',
    coordinates: [27.6986, 85.3522],
    pricePerHour: 110,
    pricePerDay: 850,
    totalSlots: 20,
    availableSlots: 10,
    rating: 4.9,
    reviewCount: 289,
    distanceKm: 4.7,
    openingHours: '24 Hours (Mon–Sun)',
    isOpenNow: true,
    isFeatured: true,
    amenities: ['24/7 Security', 'CCTV', 'EV Charging', 'Covered', 'Valet', 'Elevator Access'],
    vehicleCategories: ['Car', 'SUV', 'Electric Vehicle', 'Motorcycle'],
    images: [HERO_BANNER_IMAGE, IMG_DURBAR_MARG, IMG_THAMEL],
    description:
      'Flagship twilight-lit smart pavilion serving Tribhuvan International Airport travelers and Ring Road commuters. Offers 24/7 security patrols, long-stay covered bays, and rapid shuttle access.',
    slots: buildSlots('ap', [
      {
        floor: 'Level 1',
        zone: 'A',
        count: 8,
        category: 'Car',
        statuses: ['available', 'occupied', 'available', 'available', 'reserved', 'occupied', 'available', 'unavailable'],
      },
      {
        floor: 'Level 1',
        zone: 'E',
        count: 6,
        category: 'Electric Vehicle',
        ev: true,
        statuses: ['available', 'available', 'occupied', 'reserved', 'available', 'occupied'],
      },
      {
        floor: 'Level 2',
        zone: 'B',
        count: 6,
        category: 'SUV',
        statuses: ['available', 'occupied', 'available', 'reserved', 'available', 'occupied'],
      },
    ]),
    reviews: [
      {
        id: 'rev-7',
        author: 'Deepak Gurung',
        role: 'Frequent Flyer',
        rating: 5,
        date: '2026-12-03',
        comment: 'Reserved a 3-day spot online before my Pokhara flight. Lighting, security, and exit speed were top-tier.',
      },
    ],
  },
];

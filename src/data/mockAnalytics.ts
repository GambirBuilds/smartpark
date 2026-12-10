export const DAILY_RESERVATIONS_DATA = [
  { day: 'Mon', bookings: 142, revenue: 54200, occupancy: 68 },
  { day: 'Tue', bookings: 168, revenue: 63800, occupancy: 74 },
  { day: 'Wed', bookings: 159, revenue: 60400, occupancy: 71 },
  { day: 'Thu', bookings: 184, revenue: 71200, occupancy: 79 },
  { day: 'Fri', bookings: 226, revenue: 89400, occupancy: 91 },
  { day: 'Sat', bookings: 214, revenue: 84100, occupancy: 86 },
  { day: 'Sun', bookings: 149, revenue: 56900, occupancy: 64 },
];

export const MONTHLY_REVENUE_DATA = [
  { month: 'Jul', revenue: 1240000, bookings: 3120 },
  { month: 'Aug', revenue: 1380000, bookings: 3490 },
  { month: 'Sep', revenue: 1520000, bookings: 3840 },
  { month: 'Oct', revenue: 1790000, bookings: 4410 },
  { month: 'Nov', revenue: 1680000, bookings: 4180 },
  { month: 'Dec', revenue: 1920000, bookings: 4720 },
];

export const PEAK_HOURS_DATA = [
  { hour: '06:00', utilization: 22 },
  { hour: '08:00', utilization: 54 },
  { hour: '10:00', utilization: 82 },
  { hour: '12:00', utilization: 91 },
  { hour: '14:00', utilization: 85 },
  { hour: '16:00', utilization: 89 },
  { hour: '18:00', utilization: 94 },
  { hour: '20:00', utilization: 68 },
  { hour: '22:00', utilization: 31 },
];

export const VEHICLE_DISTRIBUTION_DATA = [
  { name: 'Car', value: 48, color: '#2563EB' },
  { name: 'SUV', value: 24, color: '#0F172A' },
  { name: 'Electric Vehicle', value: 18, color: '#16A34A' },
  { name: 'Motorcycle', value: 10, color: '#F59E0B' },
];

export const TESTIMONIALS_DATA = [
  {
    id: 'test-1',
    name: 'Saurav Adhikari',
    role: 'Operations Manager',
    organization: 'Himalayan Fintech Labs, Kathmandu',
    quote:
      'Before SmartPark, our visiting clients circled Durbar Marg for 20 minutes before morning briefings. Pre-reserving bays cut arrival delays to zero across 40+ client visits.',
    metric: '20 min saved per arrival',
  },
  {
    id: 'test-2',
    name: 'Nisha Tuladhar',
    role: 'Architect & EV Commuter',
    organization: 'Patan Design Collective, Lalitpur',
    quote:
      'Filtering directly for EV charging bays in Jhamsikhel and Pulchowk changed my daily routine. I always know a Type-2 stall is held before I leave home.',
    metric: '100% predictable EV bay access',
  },
  {
    id: 'test-3',
    name: 'Ramesh Prajapati',
    role: 'Director of Guest Mobility',
    organization: 'Bhaktapur Heritage Tours',
    quote:
      'Coordinating group sedans near Durbar Square used to mean chaotic curbside drop-offs. Having a visual bay map and digital receipts streamlined our entire schedule.',
    metric: '3 min walk to Heritage Core',
  },
];

export const FAQ_DATA = [
  {
    category: 'Booking & Reservations',
    question: 'Are reservations on this website live or demonstration bookings?',
    answer:
      'This SmartPark application is a frontend interactive demonstration platform. All facility availability, slot layouts, user accounts, and booking references are simulated locally in your browser using mock data and localStorage.',
  },
  {
    category: 'Booking & Reservations',
    question: 'How does SmartPark prevent double-booking a parking slot?',
    answer:
      'When you choose a date, entry time, and exit time, the slot selector checks all active and upcoming demonstration bookings stored in browser state for overlapping time windows and blocks conflicting reservations.',
  },
  {
    category: 'Pricing & Cancellations',
    question: 'How are hourly and daily parking charges calculated?',
    answer:
      'Charges are computed from the duration between your selected entry and exit times multiplied by the facility hourly rate, capped at the facility daily rate when applicable, plus the configurable demonstration service fee.',
  },
  {
    category: 'Pricing & Cancellations',
    question: 'Can I cancel a booking or print a receipt after confirming?',
    answer:
      'Yes. Open My Bookings or the Booking Details page to print or save a clean formatted receipt, or cancel an upcoming demonstration reservation with instant slot release.',
  },
  {
    category: 'Vehicles & EV Charging',
    question: 'Which vehicle categories are supported across Kathmandu Valley?',
    answer:
      'SmartPark facilities support standard Cars, high-clearance SUVs, Motorcycles, and Electric Vehicles (EVs) with dedicated charging bays marked with lightning indicators.',
  },
  {
    category: 'Demonstration Mode',
    question: 'How can I explore both the Driver Dashboard and Admin Console?',
    answer:
      'Visit the Login page and use the one-click Demo Driver or Demo Administrator sign-in buttons, or switch workspaces anytime after signing in.',
  },
];

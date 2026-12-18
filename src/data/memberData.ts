export type MemberNavSection =
  | 'dashboard'
  | 'progress'
  | 'membership'
  | 'payments'
  | 'profile'

export interface MemberProfile {
  id: string
  name: string
  email: string
  phone: string
  avatarInitials: string
  joinDate: string
  fitnessGoal: string
  preferredShift: string
  assignedCoach: string
  emergencyContact: string
  heightCm: number
  weightKg: number
  targetWeightKg: number
}

export interface MembershipInfo {
  planName: string
  billingCycle: string
  status: 'Active' | 'Expiring Soon' | 'Paused' | 'Expired'
  priceLabel: string
  startDate: string
  expiryDate: string
  nextBillingDate: string
  autoRenew: boolean
  memberCode: string
  benefits: string[]
}

export interface WorkoutExercise {
  id: string
  name: string
  muscleGroup: string
  sets: number
  reps: string
  targetLoad: string
  restSeconds: number
  completed: boolean
}

export interface WorkoutPlan {
  id: string
  title: string
  dayLabel: string
  focus: string
  durationMinutes: number
  intensity: 'Moderate' | 'High' | 'Recovery'
  isToday?: boolean
  exercises: WorkoutExercise[]
}

export interface GymClass {
  id: string
  title: string
  instructor: string
  category: 'Strength' | 'HIIT' | 'Mobility' | 'Conditioning'
  day: string
  time: string
  duration: string
  studio: string
  spotsTotal: number
  spotsLeft: number
  booked: boolean
}

export interface WeeklyActivityPoint {
  day: string
  minutes: number
  calories: number
  sessions: number
}

export interface FitnessGoal {
  id: string
  title: string
  category: string
  currentValue: number
  targetValue: number
  unit: string
  deadline: string
  highlight?: boolean
}

export interface PersonalRecord {
  id: string
  exercise: string
  weight: string
  achievedOn: string
  delta: string
}

export interface AttendanceMonthStat {
  month: string
  visits: number
  target: number
}

export interface PaymentRecord {
  id: string
  invoiceNumber: string
  date: string
  description: string
  method: string
  amount: string
  status: 'Paid' | 'Pending' | 'Refunded' | 'Cancelled'
}

export interface GymAnnouncement {
  id: string
  title: string
  category: 'Facility' | 'Event' | 'Coaching'
  date: string
  summary: string
  isNew?: boolean
}

export const initialMemberProfile: MemberProfile = {
  id: 'DPG-2026-0418',
  name: 'Aarav Kulkarni',
  email: 'aarav.kulkarni@diamondprogym.in',
  phone: '+91 98204 51729',
  avatarInitials: 'AK',
  joinDate: '15 Jan 2026',
  fitnessGoal: 'Lean Hypertrophy & 5K Conditioning',
  preferredShift: 'Morning (6:30 AM – 8:00 AM)',
  assignedCoach: 'Marcus Thorne',
  emergencyContact: 'Rohan Kulkarni (+91 98204 11902)',
  heightCm: 178,
  weightKg: 76.4,
  targetWeightKg: 74.0,
}

export const initialMembershipInfo: MembershipInfo = {
  planName: 'Pro',
  billingCycle: 'Annual',
  status: 'Active',
  priceLabel: '₹2,239 / month (Billed Annually)',
  startDate: '15 Jan 2026',
  expiryDate: '15 Jan 2027',
  nextBillingDate: '15 Jan 2027',
  autoRenew: true,
  memberCode: 'DPG-PRO-8492',
  benefits: [
    '24/7 Unlimited Main Floor & Turf Access',
    'Personalized Strength & Hypertrophy Programming',
    'Bi-weekly Body Composition & Progress Analytics',
    'Weekly Coach Check-ins & Form Audits',
    'Unlimited Group Conditioning & Mobility Classes',
    'Complimentary Locker, Towel & Recovery Lounge Access',
  ],
}

export const initialWorkoutPlans: WorkoutPlan[] = [
  {
    id: 'upper-power',
    title: 'Upper Body Power & Push',
    dayLabel: 'Today · Day 1',
    focus: 'Chest, Shoulders & Triceps',
    durationMinutes: 55,
    intensity: 'High',
    isToday: true,
    exercises: [
      {
        id: 'ex-1',
        name: 'Barbell Bench Press',
        muscleGroup: 'Chest',
        sets: 4,
        reps: '6–8',
        targetLoad: '80 kg',
        restSeconds: 120,
        completed: true,
      },
      {
        id: 'ex-2',
        name: 'Incline Dumbbell Press',
        muscleGroup: 'Upper Chest',
        sets: 3,
        reps: '10',
        targetLoad: '28 kg / hand',
        restSeconds: 90,
        completed: true,
      },
      {
        id: 'ex-3',
        name: 'Standing Overhead Press',
        muscleGroup: 'Shoulders',
        sets: 4,
        reps: '8',
        targetLoad: '52.5 kg',
        restSeconds: 90,
        completed: false,
      },
      {
        id: 'ex-4',
        name: 'Weighted Cable Lateral Raises',
        muscleGroup: 'Lateral Delts',
        sets: 3,
        reps: '14',
        targetLoad: '10 kg',
        restSeconds: 60,
        completed: false,
      },
      {
        id: 'ex-5',
        name: 'Rope Tricep Pushdowns',
        muscleGroup: 'Triceps',
        sets: 3,
        reps: '12–15',
        targetLoad: '27.5 kg',
        restSeconds: 60,
        completed: false,
      },
    ],
  },
  {
    id: 'lower-strength',
    title: 'Lower Body Strength',
    dayLabel: 'Tomorrow · Day 2',
    focus: 'Quads, Hamstrings & Core',
    durationMinutes: 60,
    intensity: 'High',
    exercises: [
      {
        id: 'ex-6',
        name: 'Back Squat',
        muscleGroup: 'Quads & Glutes',
        sets: 4,
        reps: '5',
        targetLoad: '115 kg',
        restSeconds: 150,
        completed: false,
      },
      {
        id: 'ex-7',
        name: 'Romanian Deadlift',
        muscleGroup: 'Hamstrings',
        sets: 3,
        reps: '8–10',
        targetLoad: '95 kg',
        restSeconds: 120,
        completed: false,
      },
      {
        id: 'ex-8',
        name: 'Bulgarian Split Squats',
        muscleGroup: 'Unilateral Legs',
        sets: 3,
        reps: '10 / leg',
        targetLoad: '20 kg DBs',
        restSeconds: 90,
        completed: false,
      },
      {
        id: 'ex-9',
        name: 'Hanging Leg Raises',
        muscleGroup: 'Core',
        sets: 3,
        reps: '15',
        targetLoad: 'Bodyweight',
        restSeconds: 60,
        completed: false,
      },
    ],
  },
  {
    id: 'pull-conditioning',
    title: 'Back Density & Conditioning',
    dayLabel: 'Day 3',
    focus: 'Back, Rear Delts & Biceps',
    durationMinutes: 50,
    intensity: 'Moderate',
    exercises: [
      {
        id: 'ex-10',
        name: 'Weighted Pull-Ups',
        muscleGroup: 'Lats',
        sets: 4,
        reps: '8',
        targetLoad: '+10 kg',
        restSeconds: 120,
        completed: true,
      },
      {
        id: 'ex-11',
        name: 'Chest-Supported T-Bar Row',
        muscleGroup: 'Mid Back',
        sets: 3,
        reps: '10',
        targetLoad: '60 kg',
        restSeconds: 90,
        completed: true,
      },
      {
        id: 'ex-12',
        name: 'Face Pulls',
        muscleGroup: 'Rear Delts',
        sets: 3,
        reps: '15',
        targetLoad: '22.5 kg',
        restSeconds: 60,
        completed: true,
      },
      {
        id: 'ex-13',
        name: 'EZ-Bar Preacher Curl',
        muscleGroup: 'Biceps',
        sets: 3,
        reps: '12',
        targetLoad: '30 kg',
        restSeconds: 60,
        completed: true,
      },
    ],
  },
  {
    id: 'active-mobility',
    title: 'Athletic Mobility & Zone 2',
    dayLabel: 'Day 4',
    focus: 'Hip Mobility, Thoracic Spine & Aerobic Base',
    durationMinutes: 40,
    intensity: 'Recovery',
    exercises: [
      {
        id: 'ex-14',
        name: 'Zone 2 Assault Bike / Row',
        muscleGroup: 'Cardio Base',
        sets: 1,
        reps: '25 min',
        targetLoad: '135–145 bpm',
        restSeconds: 0,
        completed: false,
      },
      {
        id: 'ex-15',
        name: '90/90 Hip Switches & Cossack Flow',
        muscleGroup: 'Hips',
        sets: 3,
        reps: '10 / side',
        targetLoad: 'Controlled',
        restSeconds: 30,
        completed: false,
      },
      {
        id: 'ex-16',
        name: 'Thoracic Open-Book Rotations',
        muscleGroup: 'Upper Back',
        sets: 3,
        reps: '12 / side',
        targetLoad: 'Bodyweight',
        restSeconds: 30,
        completed: false,
      },
    ],
  },
]

export const initialGymClasses: GymClass[] = [
  {
    id: 'cls-1',
    title: 'Iron Barbell Club',
    instructor: 'Marcus Thorne',
    category: 'Strength',
    day: 'Today',
    time: '06:30 PM',
    duration: '55 min',
    studio: 'Main Lifting Platform',
    spotsTotal: 16,
    spotsLeft: 4,
    booked: true,
  },
  {
    id: 'cls-2',
    title: 'Metabolic Burn HIIT',
    instructor: 'Sarah Jenkins',
    category: 'HIIT',
    day: 'Tomorrow',
    time: '07:00 AM',
    duration: '45 min',
    studio: 'Turf Zone A',
    spotsTotal: 20,
    spotsLeft: 7,
    booked: true,
  },
  {
    id: 'cls-3',
    title: 'Vinyasa Recovery & Mobility',
    instructor: 'Elena Rodriguez',
    category: 'Mobility',
    day: 'Tomorrow',
    time: '06:00 PM',
    duration: '50 min',
    studio: 'Studio B',
    spotsTotal: 18,
    spotsLeft: 6,
    booked: false,
  },
  {
    id: 'cls-4',
    title: 'Hypertrophy Engine: Pull Focus',
    instructor: 'Marcus Thorne',
    category: 'Strength',
    day: 'Thu, 15 Dec',
    time: '07:30 AM',
    duration: '60 min',
    studio: 'Strength Bay 2',
    spotsTotal: 14,
    spotsLeft: 3,
    booked: false,
  },
  {
    id: 'cls-5',
    title: 'Kettlebell & Sled Conditioning',
    instructor: 'David Chen',
    category: 'Conditioning',
    day: 'Fri, 16 Dec',
    time: '05:30 PM',
    duration: '45 min',
    studio: 'Turf Zone A',
    spotsTotal: 18,
    spotsLeft: 9,
    booked: false,
  },
  {
    id: 'cls-6',
    title: 'Saturday Diamond Team WOD',
    instructor: 'Sarah Jenkins',
    category: 'Conditioning',
    day: 'Sat, 17 Dec',
    time: '09:00 AM',
    duration: '60 min',
    studio: 'Full Performance Floor',
    spotsTotal: 24,
    spotsLeft: 5,
    booked: false,
  },
]

export const weeklyActivityData: WeeklyActivityPoint[] = [
  { day: 'Mon', minutes: 62, calories: 540, sessions: 1 },
  { day: 'Tue', minutes: 48, calories: 420, sessions: 1 },
  { day: 'Wed', minutes: 0, calories: 0, sessions: 0 },
  { day: 'Thu', minutes: 70, calories: 615, sessions: 1 },
  { day: 'Fri', minutes: 55, calories: 485, sessions: 1 },
  { day: 'Sat', minutes: 75, calories: 670, sessions: 1 },
  { day: 'Sun', minutes: 40, calories: 330, sessions: 1 },
]

export const initialFitnessGoals: FitnessGoal[] = [
  {
    id: 'goal-1',
    title: 'Monthly Gym Attendance',
    category: 'Consistency',
    currentValue: 18,
    targetValue: 22,
    unit: 'visits',
    deadline: '31 Dec 2026',
    highlight: true,
  },
  {
    id: 'goal-2',
    title: 'Barbell Squat Target',
    category: 'Strength PR',
    currentValue: 115,
    targetValue: 130,
    unit: 'kg',
    deadline: '31 Jan 2027',
  },
  {
    id: 'goal-3',
    title: 'Bench Press 1RM Goal',
    category: 'Strength PR',
    currentValue: 92.5,
    targetValue: 100,
    unit: 'kg',
    deadline: '15 Feb 2027',
  },
  {
    id: 'goal-4',
    title: 'Weekly Cardio Volume',
    category: 'Conditioning',
    currentValue: 110,
    targetValue: 150,
    unit: 'min',
    deadline: 'Every Sunday',
  },
]

export const personalRecords: PersonalRecord[] = [
  {
    id: 'pr-1',
    exercise: 'Conventional Deadlift',
    weight: '145 kg',
    achievedOn: '04 Dec 2026',
    delta: '+7.5 kg',
  },
  {
    id: 'pr-2',
    exercise: 'Back Squat',
    weight: '115 kg',
    achievedOn: '29 Nov 2026',
    delta: '+5 kg',
  },
  {
    id: 'pr-3',
    exercise: 'Barbell Bench Press',
    weight: '92.5 kg',
    achievedOn: '22 Nov 2026',
    delta: '+2.5 kg',
  },
  {
    id: 'pr-4',
    exercise: '5K Row Ergometer',
    weight: '19:42',
    achievedOn: '16 Nov 2026',
    delta: '-28 sec',
  },
]

export const attendanceHistory: AttendanceMonthStat[] = [
  { month: 'Jul', visits: 16, target: 20 },
  { month: 'Aug', visits: 19, target: 20 },
  { month: 'Sep', visits: 21, target: 20 },
  { month: 'Oct', visits: 17, target: 22 },
  { month: 'Nov', visits: 22, target: 22 },
  { month: 'Dec', visits: 18, target: 22 },
]

export const paymentRecords: PaymentRecord[] = [
  {
    id: 'pay-1',
    invoiceNumber: 'INV-2026-1104',
    date: '15 Jan 2026',
    description: 'Pro Membership — Annual Plan (12 Months)',
    method: 'UPI · HDFC Bank',
    amount: '₹26,868',
    status: 'Paid',
  },
  {
    id: 'pay-2',
    invoiceNumber: 'INV-2026-0982',
    date: '02 Nov 2026',
    description: '1:1 Biomechanics & Squat Assessment Add-on',
    method: 'Visa •••• 4821',
    amount: '₹1,500',
    status: 'Paid',
  },
  {
    id: 'pay-3',
    invoiceNumber: 'INV-2026-0741',
    date: '18 Aug 2026',
    description: 'InBody 770 Composition Scan Package (3 Scans)',
    method: 'UPI · HDFC Bank',
    amount: '₹1,200',
    status: 'Paid',
  },
  {
    id: 'pay-4',
    invoiceNumber: 'INV-2025-1208',
    date: '15 Dec 2025',
    description: 'Starter 14-Day Trial Activation',
    method: 'No Charge',
    amount: '₹0',
    status: 'Paid',
  },
]

export const gymAnnouncements: GymAnnouncement[] = [
  {
    id: 'ann-1',
    title: 'New Competition Squat Racks Installed in Bay 1',
    category: 'Facility',
    date: '2 hours ago',
    summary: 'Three calibrated IPF-spec power racks and new bumper plates are now open for all Pro & Elite members.',
    isNew: true,
  },
  {
    id: 'ann-2',
    title: 'Winter PR Night — Friday, 18 Dec at 7:00 PM',
    category: 'Event',
    date: 'Yesterday',
    summary: 'Sign up with Coach Marcus at the front desk for our quarterly deadlift & bench press community showcase.',
    isNew: true,
  },
  {
    id: 'ann-3',
    title: 'Holiday Operating Hours Update',
    category: 'Facility',
    date: '08 Dec 2026',
    summary: '24/7 keycard access remains uninterrupted. Staffed coaching hours run 7:00 AM – 6:00 PM on Dec 25.',
  },
]

export const dashboardKpiDefaults = {
  totalWorkoutsCompleted: 142,
  monthlyAttendanceDays: 18,
  monthlyAttendanceGoal: 22,
  currentStreakDays: 9,
}

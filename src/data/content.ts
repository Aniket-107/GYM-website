import { images } from './images'

export const navLinks = [
  { label: 'Programs', href: '#programs' },
  { label: 'Nutrition', href: '#nutrition' },
  { label: 'Coaching', href: '#coaching' },
  { label: 'Success Stories', href: '#stories' },
  { label: 'Pricing', href: '#pricing' },
] as const

export const programs = [
  {
    id: 'fat-loss',
    title: 'Fat Loss',
    description: 'Build a leaner, stronger body.',
    meta: '12 Programs',
    image: images.fatLoss,
    alt: 'Athlete performing a high-intensity kettlebell swing',
  },
  {
    id: 'muscle-gain',
    title: 'Muscle Gain',
    description: 'Build strength and increase performance.',
    meta: '14 Programs',
    image: images.muscleGain,
    alt: 'Athlete performing a barbell squat in a gym',
  },
  {
    id: 'yoga',
    title: 'Yoga & Mobility',
    description: 'Improve flexibility and reduce stress.',
    meta: '10 Programs',
    image: images.yoga,
    alt: 'Person practicing yoga in a calm studio',
  },
  {
    id: 'nutrition',
    title: 'Nutrition Plans',
    description: 'Eat smarter with custom meal plans.',
    meta: '8 Plans',
    image: images.nutrition,
    alt: 'Fresh, balanced meal prepared with vegetables and protein',
  },
] as const

export const testimonials = [
  {
    name: 'Maya Chen',
    goal: 'Lost 9 kg in 16 weeks',
    quote:
      'Diamond Pro gym completely changed how I approach fitness. I finally have a routine I can actually stick with.',
    rating: 5,
    avatar: images.testimonials[0],
  },
  {
    name: 'Jordan Hale',
    goal: 'Added 18 kg to my deadlift',
    quote:
      'The coaching felt personal without being overwhelming. I got stronger, slept better, and stopped guessing.',
    rating: 5,
    avatar: images.testimonials[1],
  },
  {
    name: 'Priya Nair',
    goal: 'Built a 5-day weekly habit',
    quote:
      'Nutrition and training finally live in the same place. The plans flex around my workdays instead of fighting them.',
    rating: 5,
    avatar: images.testimonials[2],
  },
] as const

export const pricingPlans = [
  {
    name: 'Starter',
    price: 'Free',
    period: '14-day trial',
    features: ['Guided starter plan', 'Habit tracker', 'Community access'],
    featured: false,
  },
  {
    name: 'Pro',
    price: '₹2,799',
    period: '/ month',
    features: [
      'Personalized training',
      'Nutrition coaching',
      'Progress analytics',
      'Weekly check-ins',
    ],
    featured: true,
  },
  {
    name: 'Elite',
    price: '₹5,699',
    period: '/ month',
    features: ['1:1 coach pairing', 'Custom meal design', 'Priority support'],
    featured: false,
  },
] as const

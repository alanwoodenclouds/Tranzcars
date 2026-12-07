export type Branch = {
  id: string;
  name: string;
  city: string;
  type: "office" | "airport" | "railway" | "delivery";
  lat: number;
  lng: number;
};

export type Car = {
  id: string;
  slug: string;
  name: string;
  /** Fleet kind — cars vs bikes/scooters */
  category: "car" | "bike";
  type: string;
  transmission: "Automatic" | "Manual";
  seats: number;
  fuel: string;
  pricePerDay: number;
  image: string;
  popular?: boolean;
  tripHint?: string;
  features: string[];
  kmPerDay: number;
};

export type Testimonial = {
  id: string;
  name: string;
  title: string;
  body: string;
};

export type FaqCategory =
  | "eligibility"
  | "pricing"
  | "pickup"
  | "trip"
  | "booking";

export type Faq = {
  id: string;
  question: string;
  answer: string;
  category: FaqCategory;
};

export const FAQ_CATEGORY_LABELS: Record<FaqCategory, string> = {
  eligibility: "Eligibility",
  pricing: "Pricing & km",
  pickup: "Pickup & delivery",
  trip: "During your trip",
  booking: "Booking & refunds",
};

export type UserSession = {
  token: string;
  refresh?: string;
  mobile?: string | null;
  name?: string;
  email?: string;
  mobileBound?: boolean;
};

export { BUSINESS_RULES } from "@/constants/businessRules";

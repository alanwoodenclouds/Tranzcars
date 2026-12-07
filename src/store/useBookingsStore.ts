"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type BookingStatus = "upcoming" | "completed" | "cancelled";

export type DemoBooking = {
  id: string;
  carId: string;
  carSlug: string;
  carName: string;
  carImage: string;
  pickupBranchId: string;
  pickupLabel: string;
  dropoffBranchId: string;
  dropoffLabel: string;
  pickupDate: string;
  pickupTime: string;
  dropoffDate: string;
  dropoffTime: string;
  days: number;
  subtotal: number;
  delivery: number;
  discount: number;
  total: number;
  status: BookingStatus;
  createdAt: string;
  mobile: string;
};

type BookingsState = {
  bookings: DemoBooking[];
  seededForMobile: string[];
  addBooking: (booking: Omit<DemoBooking, "id" | "createdAt"> & { id?: string }) => DemoBooking;
  cancelBooking: (id: string) => void;
  getById: (id: string) => DemoBooking | undefined;
  listForMobile: (mobile: string) => DemoBooking[];
  seedForMobile: (mobile: string) => void;
};

function uid() {
  return `bk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export const useBookingsStore = create<BookingsState>()(
  persist(
    (set, get) => ({
      bookings: [],
      seededForMobile: [],
      addBooking: (partial) => {
        const booking: DemoBooking = {
          ...partial,
          id: partial.id ?? uid(),
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ bookings: [booking, ...s.bookings] }));
        return booking;
      },
      cancelBooking: (id) =>
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === id && b.status === "upcoming"
              ? { ...b, status: "cancelled" as const }
              : b
          ),
        })),
      getById: (id) => get().bookings.find((b) => b.id === id),
      listForMobile: (mobile) =>
        get().bookings.filter((b) => b.mobile === mobile),
      // Demo seed removed — trips come from WoQuick portal only.
      seedForMobile: (mobile) => {
        const { seededForMobile } = get();
        if (seededForMobile.includes(mobile)) return;
        set({ seededForMobile: [...seededForMobile, mobile] });
      },
    }),
    { name: "tranzcars-bookings" }
  )
);

export type TripSearchFields = {
  pickupBranchId: string;
  dropoffBranchId: string;
  pickupDate: string;
  pickupTime: string;
  dropoffDate: string;
  dropoffTime: string;
};

function toDateTime(date: string, time: string) {
  if (!date || !time) return null;
  const d = new Date(`${date}T${time}`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Shared validation for search-first booking. Returns error message or null. */
export function assertSearchValid(
  search: TripSearchFields,
  minHours = 24
): string | null {
  if (!search.pickupBranchId) return "Choose a pickup location.";
  if (!search.dropoffBranchId) return "Choose a drop-off location.";
  if (!search.pickupDate || !search.pickupTime)
    return "Select pickup date and time.";
  if (!search.dropoffDate || !search.dropoffTime)
    return "Select drop-off date and time.";
  const pickup = toDateTime(search.pickupDate, search.pickupTime);
  const dropoff = toDateTime(search.dropoffDate, search.dropoffTime);
  if (!pickup || !dropoff) return "Enter valid pickup and drop-off date-times.";
  const minMs = minHours * 60 * 60 * 1000;
  if (dropoff.getTime() - pickup.getTime() < minMs) {
    return `Minimum rental is ${minHours} hours. Adjust drop-off date or time.`;
  }
  return null;
}

export function isSearchComplete(search: TripSearchFields) {
  return assertSearchValid(search) === null;
}

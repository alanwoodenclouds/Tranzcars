"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { usePortalBranches } from "@/hooks/usePortalCatalog";
import { useBookingStore } from "@/store/useBookingStore";

/** Mirrors /cars URL params into the booking store. Renders nothing. */
export function SearchHydrator() {
  const params = useSearchParams();
  const setSearch = useBookingStore((s) => s.setSearch);
  const { branches } = usePortalBranches();

  useEffect(() => {
    const pickup = params.get("pickup");
    const dropoff = params.get("dropoff");
    const from = params.get("from");
    const to = params.get("to");
    const fromTime = params.get("fromTime");
    const toTime = params.get("toTime");
    const category = params.get("category");

    if (!pickup && !dropoff && !from && !to && !category) return;

    const labelFor = (id: string) => {
      const b = branches.find((x) => x.id === id);
      return b ? `${b.name}, ${b.city}` : "";
    };

    const current = useBookingStore.getState().search;

    setSearch({
      ...(pickup
        ? {
            pickupBranchId: pickup,
            pickupLabel: labelFor(pickup) || current.pickupLabel,
            dropoffBranchId: dropoff || pickup,
            dropoffLabel: labelFor(dropoff || pickup) || current.dropoffLabel,
          }
        : dropoff
          ? {
              dropoffBranchId: dropoff,
              dropoffLabel: labelFor(dropoff) || current.dropoffLabel,
            }
          : {}),
      ...(from ? { pickupDate: from } : {}),
      ...(to ? { dropoffDate: to } : {}),
      ...(fromTime ? { pickupTime: fromTime } : {}),
      ...(toTime ? { dropoffTime: toTime } : {}),
      ...(category === "bike" || category === "car" ? { category } : {}),
    });
  }, [params, setSearch, branches]);

  return null;
}

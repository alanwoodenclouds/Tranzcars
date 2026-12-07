"use client";

import { useEffect, useState } from "react";
import type { Branch, Car } from "@/content/site";

export function usePortalBranches() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch("/api/branches", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return [];
        return (await res.json()) as Branch[];
      })
      .then((rows) => {
        if (!cancelled) setBranches(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (!cancelled) setBranches([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { branches, loading };
}

export function usePortalCars(category?: string) {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const qs = category ? `?category=${encodeURIComponent(category)}` : "";
    fetch(`/api/cars${qs}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) return [];
        return (await res.json()) as Car[];
      })
      .then((rows) => {
        if (!cancelled) setCars(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (!cancelled) setCars([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [category]);

  return { cars, loading };
}

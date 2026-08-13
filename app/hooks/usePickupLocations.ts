"use client";

import { useCallback, useEffect, useState } from "react";

export interface PickupLocation {
  id: string;
  name: string;
  description?: string;
  regionName?: string;
  cityName?: string;
  areaName?: string;
  landmark?: string;
  additionalInstructions?: string;
  contactPhone?: string;
  contactEmail?: string;
  operatingHours?: Record<string, string>;
  googleMapsLink?: string;
  createdAt?: string;
}

interface PickupLocationsResponse {
  success: boolean;
  message: string;
  count: number;
  locations: PickupLocation[];
}

const CACHE_TTL_MS = 5 * 60_000;
let pickupCache: { data: PickupLocation[]; fetchedAt: number } | null = null;
let pickupInflight: Promise<PickupLocation[]> | null = null;

async function fetchPickup(apiBaseUrl: string): Promise<PickupLocation[]> {
  const response = await fetch(`${apiBaseUrl}/pickup-locations`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to fetch pickup locations");
  }

  const data: PickupLocationsResponse = await response.json();
  if (!Array.isArray(data.locations)) {
    throw new Error("Invalid response format");
  }
  return data.locations;
}

export function usePickupLocations() {
  const [locations, setLocations] = useState<PickupLocation[]>(
    () => pickupCache?.data ?? []
  );
  const [loading, setLoading] = useState(() => !pickupCache);
  const [error, setError] = useState<string | null>(null);

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  const fetchPickupLocations = useCallback(
    async (force = false) => {
      try {
        const now = Date.now();
        if (
          !force &&
          pickupCache &&
          now - pickupCache.fetchedAt < CACHE_TTL_MS
        ) {
          setLocations(pickupCache.data);
          setLoading(false);
          setError(null);
          return;
        }

        setLoading(true);
        setError(null);

        if (!pickupInflight || force) {
          pickupInflight = fetchPickup(API_BASE_URL).finally(() => {
            pickupInflight = null;
          });
        }

        const data = await pickupInflight;
        pickupCache = { data, fetchedAt: Date.now() };
        setLocations(data);
      } catch (err) {
        console.error("Error fetching pickup locations:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch pickup locations"
        );
        if (!pickupCache) setLocations([]);
      } finally {
        setLoading(false);
      }
    },
    [API_BASE_URL]
  );

  useEffect(() => {
    fetchPickupLocations();
  }, [fetchPickupLocations]);

  return {
    locations,
    loading,
    error,
    refetch: () => fetchPickupLocations(true),
  };
}

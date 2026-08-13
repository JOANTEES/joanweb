"use client";

import { useState, useEffect, useCallback } from "react";

interface DeliveryZone {
  id: string;
  name: string;
  description: string;
  deliveryFee: number;
  estimatedDays: string;
  coverageAreas: string[];
  isActive: boolean;
  createdAt: string;
}

interface DeliveryZonesResponse {
  success: boolean;
  message: string;
  zones: DeliveryZone[];
  count: number;
}

const CACHE_TTL_MS = 5 * 60_000;
let zonesCache: { data: DeliveryZone[]; fetchedAt: number } | null = null;
let zonesInflight: Promise<DeliveryZone[]> | null = null;

async function fetchZones(apiBaseUrl: string): Promise<DeliveryZone[]> {
  const response = await fetch(`${apiBaseUrl}/delivery-zones`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to fetch delivery zones");
  }

  const data: DeliveryZonesResponse = await response.json();
  if (!data.zones) throw new Error("Invalid response format");
  return data.zones.filter((zone) => zone.isActive);
}

export function useDeliveryZones() {
  const [zones, setZones] = useState<DeliveryZone[]>(
    () => zonesCache?.data ?? []
  );
  const [loading, setLoading] = useState(() => !zonesCache);
  const [error, setError] = useState<string | null>(null);

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  const fetchDeliveryZones = useCallback(
    async (force = false) => {
      try {
        const now = Date.now();
        if (!force && zonesCache && now - zonesCache.fetchedAt < CACHE_TTL_MS) {
          setZones(zonesCache.data);
          setLoading(false);
          setError(null);
          return;
        }

        setLoading(true);
        setError(null);

        if (!zonesInflight || force) {
          zonesInflight = fetchZones(API_BASE_URL).finally(() => {
            zonesInflight = null;
          });
        }

        const data = await zonesInflight;
        zonesCache = { data, fetchedAt: Date.now() };
        setZones(data);
      } catch (err) {
        console.error("Error fetching delivery zones:", err);
        setError(
          err instanceof Error ? err.message : "Failed to fetch delivery zones"
        );
        if (!zonesCache) setZones([]);
      } finally {
        setLoading(false);
      }
    },
    [API_BASE_URL]
  );

  useEffect(() => {
    fetchDeliveryZones();
  }, [fetchDeliveryZones]);

  return {
    zones,
    loading,
    error,
    refetch: () => fetchDeliveryZones(true),
  };
}

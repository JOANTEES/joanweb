"use client";

import { useState, useEffect, useCallback } from "react";

interface Region {
  id: number;
  name: string;
  code: string;
}

interface City {
  id: number;
  name: string;
  region_id: number;
  region_name: string;
  region_code: string;
}

interface RegionsResponse {
  success: boolean;
  message: string;
  count: number;
  regions: Region[];
}

interface CitiesResponse {
  success: boolean;
  message: string;
  count: number;
  cities: City[];
}

const CACHE_TTL_MS = 10 * 60_000;
let regionsCache: { data: Region[]; fetchedAt: number } | null = null;
let regionsInflight: Promise<Region[]> | null = null;
const citiesCache = new Map<string, { data: City[]; fetchedAt: number }>();
const citiesInflight = new Map<string, Promise<City[]>>();

export function useGhanaLocations() {
  const [regions, setRegions] = useState<Region[]>(
    () => regionsCache?.data ?? []
  );
  const [cities, setCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  const fetchRegions = useCallback(async () => {
    try {
      const now = Date.now();
      if (regionsCache && now - regionsCache.fetchedAt < CACHE_TTL_MS) {
        setRegions(regionsCache.data);
        return;
      }

      setLoading(true);
      setError(null);

      if (!regionsInflight) {
        regionsInflight = (async () => {
          const response = await fetch(`${API_BASE_URL}/ghana/regions`, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          });
          if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || "Failed to fetch regions");
          }
          const data: RegionsResponse = await response.json();
          if (!data.regions) throw new Error("Invalid response format");
          return data.regions;
        })().finally(() => {
          regionsInflight = null;
        });
      }

      const data = await regionsInflight;
      regionsCache = { data, fetchedAt: Date.now() };
      setRegions(data);
    } catch (err) {
      console.error("Error fetching regions:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch regions");
      if (!regionsCache) setRegions([]);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  const fetchCities = useCallback(
    async (regionId?: number) => {
      const cacheKey = regionId ? String(regionId) : "all";
      try {
        const now = Date.now();
        const hit = citiesCache.get(cacheKey);
        if (hit && now - hit.fetchedAt < CACHE_TTL_MS) {
          setCities(hit.data);
          return;
        }

        setLoading(true);
        setError(null);

        let inflight = citiesInflight.get(cacheKey);
        if (!inflight) {
          inflight = (async () => {
            const url = regionId
              ? `${API_BASE_URL}/ghana/cities/${regionId}`
              : `${API_BASE_URL}/ghana/cities`;
            const response = await fetch(url, {
              method: "GET",
              headers: { "Content-Type": "application/json" },
            });
            if (!response.ok) {
              const errorData = await response.json().catch(() => ({}));
              throw new Error(errorData.message || "Failed to fetch cities");
            }
            const data: CitiesResponse = await response.json();
            if (!data.cities) throw new Error("Invalid response format");
            return data.cities;
          })().finally(() => {
            citiesInflight.delete(cacheKey);
          });
          citiesInflight.set(cacheKey, inflight);
        }

        const data = await inflight;
        citiesCache.set(cacheKey, { data, fetchedAt: Date.now() });
        setCities(data);
      } catch (err) {
        console.error("Error fetching cities:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch cities");
        setCities([]);
      } finally {
        setLoading(false);
      }
    },
    [API_BASE_URL]
  );

  useEffect(() => {
    fetchRegions();
  }, [fetchRegions]);

  return {
    regions,
    cities,
    loading,
    error,
    fetchRegions,
    fetchCities,
  };
}

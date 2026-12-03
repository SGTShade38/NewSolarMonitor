// lib/noaa.ts
// Server-side helpers for NOAA SWPC active-region data.
// Runs on the server only (call from Server Components), so there are no CORS problems.

const SWPC_JSON = "https://services.swpc.noaa.gov/json/solar_regions.json";

// Field names as I remember them from SWPC's solar_regions.json.
// VERIFY against a real response and adjust if a column comes up blank.
export type ActiveRegion = {
  observed_date: string; // "2026-12-03"
  region: number; // NOAA number
  location: string; // "N14W62"
  area: number | null; // millionths of solar hemisphere
  spot_class: string | null; // McIntosh class, e.g. "DAO"
  mag_class: string | null; // Hale class, e.g. "Beta-Gamma"
  number_spots: number | null;
  c_xray_events?: number | null;
  m_xray_events?: number | null;
  x_xray_events?: number | null;
};

export type RegionRow = {
  region: number;
  today: ActiveRegion;
  yesterday: ActiveRegion | null; // null if the region wasn't listed the day before
};

export function previousDay(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * One row per region listed on `date`, paired with its record from the day before.
 * This feed only covers recent days; older dates need the archived daily SRS reports.
 */
export async function getRegionRows(date: string): Promise<RegionRow[]> {
  const res = await fetch(SWPC_JSON, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`NOAA SWPC request failed: ${res.status}`);
  const all = (await res.json()) as ActiveRegion[];

  const prevDate = previousDay(date);
  const prev = new Map(
    all.filter((r) => r.observed_date === prevDate).map((r) => [r.region, r])
  );

  return all
    .filter((r) => r.observed_date === date)
    .sort((a, b) => a.region - b.region)
    .map((r) => ({ region: r.region, today: r, yesterday: prev.get(r.region) ?? null }));
}

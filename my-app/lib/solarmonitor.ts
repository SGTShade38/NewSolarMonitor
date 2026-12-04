// lib/solarmonitor.ts
// Server-side helpers for https://www.solarmonitor.org/data/YYYY/MM/DD/pngs/
//
//   thumbnail : pngs/thmb/<key>_thumb.png
//   parent    : pngs/<dir>/<key>_fd_YYYYMMDD_HHMMSS.png   (we want the newest)
import "server-only";
import { shiftDate } from "./dates"; 
// used to get the latest images from a satellite in the last 2 days correctly (previously would try to grab images from yesterday in today's folders)


const BASE = "https://www.solarmonitor.org/data";
const UA = "Mozilla/5.0 (SolarMonitorRemake university project)";

export type PanelDef = {
  label: string;
  key: string; // e.g. "saia_00171"
  dir: string; // parent folder, e.g. "saia"
  parentPrefix?: string; // override if the parent isn't `${key}_fd_`
};

const aia = (wave: string): PanelDef => ({
  label: `AIA ${Number(wave)} Å`,
  key: `saia_${wave}`,
  dir: "saia",
});

export const PANELS: Record<string, PanelDef> = {
  "AIA 94 Å": aia("00094"),
  "AIA 131 Å": aia("00131"),
  "AIA 171 Å": aia("00171"),
  "AIA 193 Å": aia("00193"),
  "AIA 211 Å": aia("00211"),
  "AIA 304 Å": aia("00304"),
  "AIA 335 Å": aia("00335"),
  "AIA 1600 Å": aia("01600"),
  "AIA 1700 Å": aia("01700"),
  "AIA 4500 Å": aia("04500"),
  "XRT": { label: "XRT", key: "hxrt_flter", dir: "hxrt" },
  // Thumb name confirmed (gong_farsd_thumb.png). Parent prefix is a GUESS: check gong/.
  "GONG Farside": { label: "GONG Farside", key: "gong_farsd", dir: "gong" },
  // Thumb name confirmed (chmi_06173_thumb.png). Parent prefix is a GUESS: check chmi/.
  "HMI Continuum": { label: "HMI Continuum", key: "chmi_06173", dir: "chmi" },
  // Thumb and parent both confirmed.
  "HMI Magnetogram": { label: "HMI Magnetogram", key: "shmi_maglc", dir: "shmi" },
  // Thumb names confirmed. Parent prefixes (stra_00195_fd_, swap_00174_fd_) are GUESSES.
  "STEREO A": { label: "STEREO A", key: "stra_00195", dir: "stra" },
  "SWAP": { label: "SWAP", key: "swap_00174", dir: "swap" },
  // TODO: NOAA and "SDO Short-wave" have no thumbnail in thmb/, so they come from elsewhere.
};

export type PanelResult = {
  label: string;
  thumbUrl: string;
  parentUrl: string | null;
  timestamp: string | null; // "2026-12-03 14:58:30 UT"
};

export function pngsUrl(date: string) {
  const [y, m, d] = date.split("-");
  return `${BASE}/${y}/${m}/${d}/pngs`;
}

/** "..._20261203_145830.png" -> "2026-12-03 14:58:30 UT" (UTC assumed; confirm) */
export function timestampLabel(filename: string): string | null {
  const m = filename.match(/_(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})(\d{2})\.png$/);
  return m ? `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}:${m[6]} UT` : null;
}

/** One request per folder: returns every .png filename listed in it. */
async function listFolder(date: string, dir: string): Promise<string[]> {
  try {
    const res = await fetch(`${pngsUrl(date)}/${dir}/`, {
      headers: { "User-Agent": UA },
    });
    if (!res.ok) return [];
    const html = await res.text();
    return [...new Set([...html.matchAll(/href="([^"?\/][^"]*\.png)"/g)].map((m) => m[1]))];
  } catch {
    return [];
  }
}

/** Resolve thumbnails + parent timestamps for a set of panels on one date. */
export async function getPanels(date: string, labels: string[]): Promise<PanelResult[]> {
  const prev = shiftDate(date, -1);

  // Which thumbnails exist on each day? (2 requests)
  const [thumbsToday, thumbsPrev] = await Promise.all([
    listFolder(date, "thmb"),
    listFolder(prev, "thmb"),
  ]);

  // Pick a day for each panel: the chosen date if it has the thumb, else the day before.
  const picks = labels.map((label) => {
    const def = PANELS[label];
    if (!def) return { label, def: null, day: null };
    const thumb = `${def.key}_thumb.png`;
    const day = thumbsToday.includes(thumb) ? date : thumbsPrev.includes(thumb) ? prev : null;
    return { label, def, day };
  });

  // Fetch each needed parent-folder listing once, in parallel.
  const listings = new Map<string, string[]>();
  const needed = [...new Set(picks.filter((p) => p.day && p.def).map((p) => `${p.day}|${p.def!.dir}`))];
  await Promise.all(
    needed.map(async (k) => {
      const [day, dir] = k.split("|");
      listings.set(k, await listFolder(day, dir));
    })
  );

  return picks.map(({ label, def, day }) => {
    if (!def || !day) return { label: def?.label ?? label, thumbUrl: "", parentUrl: null, timestamp: null };

    const prefix = def.parentPrefix ?? `${def.key}_fd_`;
    const re = new RegExp(`^${prefix}\\d{8}_\\d{6}\\.png$`);
    const latest = (listings.get(`${day}|${def.dir}`) ?? []).filter((f) => re.test(f)).sort().at(-1) ?? null;

    return {
      label: def.label,
      thumbUrl: `${pngsUrl(day)}/thmb/${def.key}_thumb.png`,
      parentUrl: latest ? `${pngsUrl(day)}/${def.dir}/${latest}` : null,
      timestamp: latest ? timestampLabel(latest) : null,
    };
  });
}



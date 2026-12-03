import type { ActiveRegion, RegionRow } from "@/lib/noaa";

const DASH = "–";
const show = (v: string | number | null | undefined) =>
  v === null || v === undefined || v === "" ? DASH : String(v);

// Counts of C/M/X flares, e.g. "C2 M1". The feed gives counts, not individual flares.
function flares(r: ActiveRegion): string {
  const parts = [
    r.c_xray_events ? `C${r.c_xray_events}` : "",
    r.m_xray_events ? `M${r.m_xray_events}` : "",
    r.x_xray_events ? `X${r.x_xray_events}` : "",
  ].filter(Boolean);
  if (r.c_xray_events == null && r.m_xray_events == null && r.x_xray_events == null) return DASH;
  return parts.length ? parts.join(" ") : "none";
}

// "today / yesterday", with yesterday in a lighter colour.
function Pair({
  row,
  get,
}: {
  row: RegionRow;
  get: (r: ActiveRegion) => string;
}) {
  return (
    <>
      {get(row.today)} / <span className="prev">{row.yesterday ? get(row.yesterday) : DASH}</span>
    </>
  );
}

export default function RegionsTable({ rows }: { rows: RegionRow[] }) {
  return (
    <>
      <table>
        <thead>
          <tr>
            <th>NOAA Number</th>
            <th>Latest Position</th>
            <th>Hale Class</th>
            <th>McIntosh Class</th>
            <th>Sunspot Area [millionths]</th>
            <th>Number of Spots</th>
            <th>Recent Flares</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.region}>
              <td>{row.region}</td>
              <td>{show(row.today.location)}</td>
              <td><Pair row={row} get={(r) => show(r.mag_class)} /></td>
              <td><Pair row={row} get={(r) => show(r.spot_class)} /></td>
              <td><Pair row={row} get={(r) => show(r.area)} /></td>
              <td><Pair row={row} get={(r) => show(r.number_spots)} /></td>
              <td><Pair row={row} get={flares} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="table-note">
        Where two values are shown: selected day / <span className="prev">previous day</span>.
      </p>
    </>
  );
}

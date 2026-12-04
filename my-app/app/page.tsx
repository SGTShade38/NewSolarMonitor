import { Suspense } from "react";
import DatePicker from "@/components/DatePicker";
import TabNav from "@/components/TabNav";
import SolarPanel from "@/components/SolarPanel";
import RegionsTable from "@/components/RegionsTable";
import { TABS, TAB_NAMES } from "@/lib/tabs";
import { getPanels } from "@/lib/solarmonitor";
import { getRegionRows, type RegionRow } from "@/lib/noaa";
import DateNav from "@/components/DateNav";
import { todayUTC } from "@/lib/dates";
import { connection } from "next/server";


type SearchParams = Promise<{ date?: string; tab?: string }>;

const isValidDate = (s?: string): s is string =>
  !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

// Page shell is static; everything that reads the URL or fetches data sits under <Suspense>.
export default function Home({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="solar-page">
      <Suspense fallback={<p className="loading">Loading…</p>}>
        <Monitor searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Monitor({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  await connection();
  const today = todayUTC();
  const date = isValidDate(sp.date) ? sp.date : today;
  const tab = sp.tab && TABS[sp.tab] ? sp.tab : "Main";
  const items = TABS[tab];

  const panelKeys = [
    ...new Set(
      Object.values(TABS)
        .flatMap((tabItems) => tabItems.map((item) => item.panel))
        .filter((key): key is string => !!key)
    ),
  ];
  const results = await getPanels(date, panelKeys);
  const byKey = new Map(panelKeys.map((key, i) => [key, results[i]]));

  const heading = new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <>
      <div className="monitor">
        <h1>
          www.S<span className="sun-letter">o</span>larM<span className="sun-letter">o</span>nitor.org
        </h1>

        <div className="top-bar">
          <DatePicker date={date} />
          <h2>{heading}</h2>
          <button type="button">NOAA Search 🔎</button> {/* TODO: not wired up yet */}
          
        </div>
        <div id="timeNav"><DateNav date={date} tab={tab} today={today} /></div>
        <TabNav tabs={TAB_NAMES} selected={tab} date={date} />

        <div hidden aria-hidden="true">
          {results.map((result) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={result.label} src={result.thumbUrl} alt="" loading="eager" />
          ))}
        </div>

        <div className="solar-grid">
          {items.map((item, i) => (
            <SolarPanel
              key={i}
              title={item.label}
              result={item.panel ? byKey.get(item.panel) : undefined}
            />
          ))}
        </div>
      </div>

      <section className="regions">
        <h2>NOAA Active Regions</h2>
        <Suspense fallback={<p>Loading regions…</p>}>
          <Regions date={date} />
        </Suspense>
      </section>
    </>
  );
}

async function Regions({ date }: { date: string }) {
  let rows: RegionRow[] = [];
  try {
    rows = await getRegionRows(date);
  } catch {
    return <p>NOAA data is temporarily unavailable.</p>;
  }
  if (rows.length === 0) return <p>No NOAA region data for {date}.</p>;
  return <RegionsTable rows={rows} />;
}

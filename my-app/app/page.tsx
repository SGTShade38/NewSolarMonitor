
"use client";

import { useState } from "react";

const tabs = [
  "Main",
  "Far-side",
  "SDO short-wave",
  "SDO long-wave",
];

const panels: Record<string, string[]> = {
  Main: [
    "NOAA",
    "HMI Magnetogram",
    "SDO Short-wave",
    "AIA 171 Å",
    "AIA 193 Å",
    "XRT",
  ],
  "Far-side": [
    "HMI Magnetogram",
    "NO Data Available",
    "GONG Farside",
    "NO Data Available",
    "AIA 193 Å",
    "STEREO A",
  ],
  "SDO short-wave": [
    "AIA 94 Å",
    "AIA 131 Å",
    "AIA 171 Å",
    "AIA 193 Å",
    "AIA 211 Å",
    "AIA 335 Å",
  ],
  "SDO long-wave": [
    "AIA 304 Å",
    "AIA 1600 Å",
    "AIA 1700 Å",
    "AIA 4500 Å",
    "AIA 304 Å",
    "AIA 1600 Å",
  ],
};

export default function Home() {
  const [selectedTab, setSelectedTab] = useState("Main");

  const [selectedDate, setSelectedDate] = useState(
    "2026-12-03"
  );

  return (
    <main className="solar-page">
      <div className="monitor">
        <h1>
          www.S<span className="sun-letter">o</span>
          larM<span className="sun-letter">o</span>
          nitor.org
        </h1>

        <div className="top-bar">
          <label>
            Date Search
            <input
              type="date"
              value={selectedDate}
              onChange={(e) =>
                setSelectedDate(e.target.value)
              }
            />
          </label>

          <h2>
            {new Date(selectedDate + "T12:00:00")
              .toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
          </h2>

          <button>NOAA Search 🔎</button>
        </div>

        <nav className="navigation">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={
                selectedTab === tab ? "active" : ""
              }
              onClick={() => setSelectedTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>

        <div className="solar-grid">
          {panels[selectedTab].map((panel, index) => (
            <div className="solar-panel" key={index}>
              <div className="panel-title">
                {panel}
              </div>

              <div className="solar-placeholder">
                <div className="sun-disc">☀</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="regions">
        <h2>Today's NOAA Active Regions</h2>
        <p>
          Selected date: {selectedDate}
        </p>
        <p>
          NOAA data will be connected in our next step.
        </p>
      </section>
    </main>
  );
}

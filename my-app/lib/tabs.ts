// What each tab shows. `panel` must be a key of PANELS in solarmonitor.ts.
// Entries without `panel` render as a "No Data Available" placeholder.

export type TabItem = { label: string; panel?: string };

export const TABS: Record<string, TabItem[]> = {
  Main: [
    { label: "HMI Magnetogram", panel: "HMI Magnetogram" },
    // GUESS: which AIA wavelength the original shows here. Change `panel` to taste.
    { label: "HMI Continuum", panel: "HMI Continuum" },
    { label: "No Time Data Available"},
    { label: "SWAP", panel: "SWAP" },
    { label: "AIA 193 Å", panel: "AIA 193 Å" },
    { label: "XRT", panel: "XRT" },
  ],
  "Far-side": [
    { label: "HMI Magnetogram", panel: "HMI Magnetogram" },
    { label: "No Time Data Available" },
    { label: "GONG Farside", panel: "GONG Farside" },
    { label: "No Time Data Available" },
    { label: "AIA 193 Å", panel: "AIA 193 Å" },
    { label: "STEREO A", panel: "STEREO A" },
  ],
  "SDO short-wave": [
    { label: "HMI Magnetogram", panel: "HMI Magnetogram" },
    { label: "AIA 94 Å", panel: "AIA 94 Å" },
    { label: "AIA 131 Å", panel: "AIA 131 Å" },
    { label: "AIA 171 Å", panel: "AIA 171 Å" },
    { label: "AIA 193 Å", panel: "AIA 193 Å" },
    { label: "AIA 211 Å", panel: "AIA 211 Å" },
  ],
  // The last two repeat 304/1600 as in your template; replace if that was filler.
  "SDO long-wave": [
    { label: "HMI Magnetogram", panel: "HMI Magnetogram" },
    { label: "AIA 304 Å", panel: "AIA 304 Å" },
    { label: "AIA 335 Å", panel: "AIA 335 Å" },
    { label: "AIA 1600 Å", panel: "AIA 1600 Å" },
    { label: "AIA 1700 Å", panel: "AIA 1700 Å" },
    { label: "HMI Continuum", panel: "HMI Continuum" },
  ],
};

export const TAB_NAMES = Object.keys(TABS);

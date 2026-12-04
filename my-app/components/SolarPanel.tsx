import type { PanelResult } from "@/lib/solarmonitor";

export default function SolarPanel({
  title,
  result,
}: {
  title: string;
  result?: PanelResult;
}) {
  return (
    <div className="solar-panel">
      <div className="panel-title">{title}</div>

      <div className="solar-placeholder">
        {result?.thumbUrl ? (
          <a href={result.parentUrl ?? result.thumbUrl} target="_blank" rel="noopener noreferrer">
            <img className="solar-image" src={result.thumbUrl} alt={title} />
          </a>
        ) : (
          <span className="no-data">No Data Available</span>
        )}
      </div>

      {result && <div className="panel-caption">{result.timestamp ?? "timestamp unavailable"}</div>}
    </div>
  );
}

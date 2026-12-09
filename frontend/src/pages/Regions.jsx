import { useState } from "react";
import RegionCard from "../components/RegionCard.jsx";
import { db } from "../data/db.js";

function Regions() {
  // The climates the regions use, for the filter buttons (Set drops duplicates).
  const CLIMATES = ["all", ...new Set(db.regions.map((r) => r.climate))];

  // The chosen climate is state; the visible list is derived from it.
  const [climate, setClimate] = useState("all");

  const visibleRegions =
    climate === "all"
      ? db.regions
      : db.regions.filter((region) => region.climate === climate);

  return (
    <div className="regions-page">
      <header className="page-head">
        <p className="overline">The world map</p>
        <h1>Regions</h1>
        <p className="page-head__lead">
          Pick the region you're in to see what grows, lives and can be built there.
        </p>
      </header>

      <div className="filter-bar" role="group" aria-label="Filter by climate">
        <span className="filter-bar__label">Climate</span>
        {CLIMATES.map((c) => (
          <button
            key={c}
            type="button"
            className="filter-chip filter-chip--climate"
            aria-pressed={climate === c}
            onClick={() => setClimate(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="card-grid card-grid--regions">
        {visibleRegions.map((region) => (
          <RegionCard key={region._id} region={region} />
        ))}
        {visibleRegions.length === 0 && (
          <p className="empty-state">No region with this climate yet.</p>
        )}
      </div>
    </div>
  );
}

export default Regions;

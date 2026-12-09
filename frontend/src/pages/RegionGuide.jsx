import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import ResourceCard from "../components/ResourceCard.jsx";
import ShelterCard from "../components/ShelterCard.jsx";
import { db } from "../data/db.js";

// The four tabs. "key" goes in the URL (?tab=plants), "label" is shown.
const TABS = [
  { key: "plants", label: "Plants" },
  { key: "animals", label: "Animals" },
  { key: "materials", label: "Materials" },
  { key: "shelters", label: "Shelters" },
];

// The safety filter buttons (plants and animals tabs only).
// Which resource type each tab shows (the shelters tab uses shelters.json).
const TAB_TYPES = { plants: "plant", animals: "animal", materials: "material" };

const SAFETY_FILTERS = [
  { key: "all", label: "All" },
  { key: "edible", label: "Edible" },
  { key: "needs_preparation", label: "Prepare first" },
  { key: "toxic", label: "Toxic" },
];

function RegionGuide() {
  // 1. The region comes from the URL: /regions/:id
  const { id } = useParams();
  const region = db.regions.find((r) => r._id === id);

  // 2. The tab lives in the URL too (?tab=animals), so a refresh keeps it.
  const [searchParams] = useSearchParams();
  const tab = searchParams.get("tab") || "plants";

  // 3. The safety filter is local to this page.
  const [safetyFilter, setSafetyFilter] = useState("all");

  // 4. Filter step by step: this region, then this tab's type, then safety.
  //    useMemo recalculates only when one of these values changes.
  const items = useMemo(() => {
    const type = TAB_TYPES[tab];
    if (!region || !type) return [];
    // Only approved resources are public: user suggestions wait for an admin.
    return db.resources
      .filter((r) => r.status === "approved")
      .filter((r) => r.regions.includes(region._id))
      .filter((r) => r.type === type)
      .filter((r) => safetyFilter === "all" || r.safety === safetyFilter);
  }, [region, tab, safetyFilter]);

  const regionShelters = useMemo(
    () => (region ? db.shelters.filter((s) => s.regions.includes(region._id)) : []),
    [region]
  );

  // Hooks are all called above; only now may the page return early.
  if (!region) {
    return (
      <div className="guide">
        <Link to="/regions" className="back-link">
          All regions
        </Link>
        <p className="empty-state">Region not found.</p>
      </div>
    );
  }

  const showSafetyFilter = tab === "plants" || tab === "animals";

  return (
    <div className="guide">
      <Link to="/regions" className="back-link">
        All regions
      </Link>

      <header className="guide-hero jss-olive">
        <p className="hero__overline">{region.continent}</p>
        <h1 className="guide-hero__title">{region.name}</h1>
        <div className="tag-row">
          <span className={`climate-badge climate-badge--${region.climate}`}>
            {region.climate}
          </span>
          <span className="jss-tag">{region.terrain}</span>
        </div>
        <p className="guide-hero__text">{region.description}</p>
      </header>

      <section className="biomes">
        <h2 className="overline">Biomes</h2>
        <ul className="tag-row">
          {region.biomes.map((biome) => (
            <li key={biome} className="jss-tag">
              {biome}
            </li>
          ))}
        </ul>
      </section>

      <nav className="jss-tabs" aria-label="Guide sections">
        {TABS.map((t) => (
          <Link
            key={t.key}
            to={`?tab=${t.key}`}
            className="jss-tab"
            aria-selected={tab === t.key}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      <section className="tab-panel">
        {showSafetyFilter && (
          <div className="filter-bar" role="group" aria-label="Filter by safety">
            <span className="filter-bar__label">Show</span>
            {SAFETY_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`filter-chip filter-chip--${f.key}`}
                aria-pressed={safetyFilter === f.key}
                onClick={() => setSafetyFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {tab === "shelters" ? (
          <div className="card-grid card-grid--shelters">
            {regionShelters.map((shelter) => (
              <ShelterCard key={shelter._id} shelter={shelter} />
            ))}
          </div>
        ) : (
          <div className="card-grid card-grid--resources">
            {items.map((r) => (
              <ResourceCard key={r._id} resource={r} />
            ))}
          </div>
        )}

        {(tab === "shelters" ? regionShelters : items).length === 0 && (
          <p className="empty-state">Nothing here yet. Try another filter.</p>
        )}
      </section>

      <aside className="jss-alert jss-alert--note disclaimer">
        <div className="jss-alert__body">
          Study project, not survival advice. Never eat a plant or animal you
          can't identify for sure.
        </div>
      </aside>
    </div>
  );
}

export default RegionGuide;

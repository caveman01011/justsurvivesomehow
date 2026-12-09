import { Link } from "react-router";
import regions from "../data/regions.json";
import resources from "../data/resources.json";
import shelters from "../data/shelters.json";
import ResourceCard from "../components/ResourceCard.jsx";
import ShelterCard from "../components/ShelterCard.jsx";

// The four tabs. "key" goes in the URL (?tab=plants), "label" is shown.
const TABS = [
  { key: "plants", label: "Plants" },
  { key: "animals", label: "Animals" },
  { key: "materials", label: "Materials" },
  { key: "shelters", label: "Shelters" },
];

// The safety filter buttons (plants and animals tabs only).
const SAFETY_FILTERS = [
  { key: "all", label: "All" },
  { key: "edible", label: "Edible" },
  { key: "needs_preparation", label: "Prepare first" },
  { key: "toxic", label: "Toxic" },
];

function RegionGuide() {
  // ---------------------------------------------------------------
  // LOGIC SPOT 1, find the region (added in the walkthrough)
  //   - const { id } = useParams()
  //   - region = regions.find(...) with that id
  //   - if no region: return a "Region not found" message
  // TEMP line so the page renders until then:
  const region = regions[0];
  // ---------------------------------------------------------------

  // ---------------------------------------------------------------
  // LOGIC SPOT 2, the current tab (added in the walkthrough)
  //   - useSearchParams, reading ?tab= with "plants" as the default
  // TEMP line:
  const tab = "plants";
  // ---------------------------------------------------------------

  // ---------------------------------------------------------------
  // LOGIC SPOT 3, safety filter state (added in the walkthrough)
  //   - useState, starting at "all"
  // TEMP line:
  const safetyFilter = "all";
  // ---------------------------------------------------------------

  // ---------------------------------------------------------------
  // LOGIC SPOT 4, the filtered lists (added in the walkthrough)
  //   - items: resources in this region, of the current tab's type,
  //     then the safety filter (useMemo)
  //   - regionShelters: shelters whose regions include this region
  // TEMP lines (one sample each, so the cards show):
  const items = [resources[0]];
  const regionShelters = [shelters[0]];
  // ---------------------------------------------------------------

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
              // LOGIC SPOT 3: add onClick to set the safety filter
              <button
                key={f.key}
                type="button"
                className={`filter-chip filter-chip--${f.key}`}
                aria-pressed={safetyFilter === f.key}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {tab === "shelters" ? (
          <div className="card-grid card-grid--shelters">
            {/* -----------------------------------------------------------
                LOGIC SPOT 5, shelter list (added in the walkthrough)
                Replace the line below with regionShelters.map(...),
                one <ShelterCard shelter={shelter} key={shelter._id} /> each.
                ----------------------------------------------------------- */}
            <ShelterCard shelter={regionShelters[0]} />
          </div>
        ) : (
          <div className="card-grid card-grid--resources">
            {/* -----------------------------------------------------------
                LOGIC SPOT 5, resource list (added in the walkthrough)
                Replace the line below with items.map(...),
                one <ResourceCard resource={r} key={r._id} /> each.
                ----------------------------------------------------------- */}
            <ResourceCard resource={items[0]} />
          </div>
        )}

        {/* -------------------------------------------------------------
            LOGIC SPOT 6, empty state (added in the walkthrough)
            Show this block only when the list is empty, with &&.
            ------------------------------------------------------------- */}
        <p className="empty-state">Nothing here yet. Try another filter.</p>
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

import { Link } from "react-router";
import regions from "../data/regions.json";
import SafetyBadge from "../components/SafetyBadge.jsx";

function Home() {
  // ---------------------------------------------------------------
  // LOGIC SPOT 1, region picker state (added in the walkthrough)
  //   - useState for the chosen region id: const [regionId, setRegionId] = useState("")
  //   - handleChange calls setRegionId(event.target.value)
  //   - useNavigate, and handlePick sends the user to /regions/<regionId>
  // TEMP lines so the page renders until then:
  const regionId = "";
  function handleChange() {}
  function handlePick(event) {
    event.preventDefault();
  }
  // ---------------------------------------------------------------

  return (
    <div className="home">
      <section className="hero jss-olive">
        <p className="hero__overline">Just Survive Somehow</p>
        <h1 className="hero__title">Know what the land gives you.</h1>
        <p className="hero__lead">
          Pick your region and find out what you can build, hunt, fish and eat
          there, and what to stay away from.
        </p>

        <form className="picker" onSubmit={handlePick}>
          <label htmlFor="region-select" className="picker__label">
            Where are you?
          </label>
          <div className="picker__row">
            {/* LOGIC SPOT 1: handleChange updates regionId */}
            <select
              id="region-select"
              className="jss-input"
              value={regionId}
              onChange={handleChange}
            >
              <option value="">Choose a region</option>
              {regions.map((region) => (
                <option key={region._id} value={region._id}>
                  {region.name}
                </option>
              ))}
            </select>
            <button type="submit" className="jss-btn jss-btn--ember jss-btn--lg">
              Open the guide
            </button>
          </div>
        </form>
      </section>

      <section className="section">
        <h2 className="section__title">How it works</h2>
        <ol className="how-steps">
          <li className="jss-card">
            <img src="/icons/camp/leather-pack.png" alt="" className="how-steps__icon" />
            <h3>Pick your region</h3>
            <p>Five regions, each with its own climate, plants and animals.</p>
          </li>
          <li className="jss-card">
            <img src="/icons/food/magic-berries.png" alt="" className="how-steps__icon" />
            <h3>Read the guide</h3>
            <p>Plants, animals, materials and shelters, with how to use each one.</p>
          </li>
          <li className="jss-card">
            <img src="/icons/materials/log.png" alt="" className="how-steps__icon" />
            <h3>Build and keep a log</h3>
            <p>Follow the build steps, then track what you built, planted and raised.</p>
          </li>
        </ol>
      </section>

      <section className="section">
        <h2 className="section__title">Read the labels</h2>
        <ul className="legend">
          <li>
            <SafetyBadge safety="edible" />
            <span>Safe to eat as described.</span>
          </li>
          <li>
            <SafetyBadge safety="needs_preparation" />
            <span>Only after cooking, peeling or another step.</span>
          </li>
          <li>
            <SafetyBadge safety="toxic" />
            <span>Do not eat. Some are dangerous to touch.</span>
          </li>
          <li>
            <SafetyBadge safety="unknown" />
            <span>Not checked yet. Treat it as unsafe.</span>
          </li>
        </ul>
        <p className="hand-note">
          Not sure where to start? <Link to="/regions">Browse all regions</Link>.
        </p>
      </section>
    </div>
  );
}

export default Home;

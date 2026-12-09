import { STAGE_LABELS } from "../store/journalSlice.js";

// Shows each stage an entry went through, oldest first, from its history.
function GrowthTimeline({ history }) {
  if (history.length === 0) {
    return <p className="hand-note">No stage recorded yet.</p>;
  }

  return (
    <ol className="timeline">
      {history.map((step, index) => (
        <li key={index} className={index === history.length - 1 ? "timeline__step current" : "timeline__step"}>
          <span className="timeline__stage">{STAGE_LABELS[step.stage]}</span>
          <time className="timeline__date">{step.date}</time>
        </li>
      ))}
    </ol>
  );
}

export default GrowthTimeline;

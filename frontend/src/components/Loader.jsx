// Shown while a page waits for the API, or when the call failed.
function Loader({ error, text = "Loading..." }) {
  if (error) return <p className="form-error">{error}</p>;
  return <p className="empty-state">{text}</p>;
}

export default Loader;

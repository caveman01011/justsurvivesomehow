// Shown while a page waits for the API, or when the call failed.
function Loader({ error, text = "Loading..." }) {
  if (error) {
    return (
      <p className="form-error" role="alert">
        {error}
      </p>
    );
  }
  return (
    <p className="empty-state loader" role="status">
      {text}
    </p>
  );
}

export default Loader;

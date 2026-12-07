import { Routes, Route } from "react-router";
import Layout from "./components/Layout.jsx";
import Accueil from "./pages/Accueil.jsx";
import NotFound from "./pages/NotFound.jsx";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Accueil />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
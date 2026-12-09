import { Routes, Route } from "react-router";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Regions from "./pages/Regions.jsx";
import RegionGuide from "./pages/RegionGuide.jsx";
import ResourceDetail from "./pages/ResourceDetail.jsx";
import ShelterDetail from "./pages/ShelterDetail.jsx";
import NotFound from "./pages/NotFound.jsx";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="regions" element={<Regions />} />
        <Route path="regions/:id" element={<RegionGuide />} />
        <Route path="resources/:id" element={<ResourceDetail />} />
        <Route path="shelters/:id" element={<ShelterDetail />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;

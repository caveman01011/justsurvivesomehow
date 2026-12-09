import { Routes, Route } from "react-router";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Regions from "./pages/Regions.jsx";
import RegionGuide from "./pages/RegionGuide.jsx";
import ResourceDetail from "./pages/ResourceDetail.jsx";
import ShelterDetail from "./pages/ShelterDetail.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import UserHome from "./pages/user/UserHome.jsx";
import AdminHome from "./pages/admin/AdminHome.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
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
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        {/* Survivor pages: logged-in users only */}
        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<UserHome />} />
        </Route>

        {/* Admin pages: role "admin" only */}
        <Route element={<AdminRoute />}>
          <Route path="admin" element={<AdminHome />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;

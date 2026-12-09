import { Routes, Route } from "react-router";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Regions from "./pages/Regions.jsx";
import RegionGuide from "./pages/RegionGuide.jsx";
import ResourceDetail from "./pages/ResourceDetail.jsx";
import ShelterDetail from "./pages/ShelterDetail.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import UserLayout from "./pages/user/UserLayout.jsx";
import UserHome from "./pages/user/UserHome.jsx";
import Journal from "./pages/user/Journal.jsx";
import LogForm from "./pages/user/LogForm.jsx";
import LogDetail from "./pages/user/LogDetail.jsx";
import Reminders from "./pages/user/Reminders.jsx";
import Suggestions from "./pages/user/Suggestions.jsx";
import Profile from "./pages/user/Profile.jsx";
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
          <Route path="dashboard" element={<UserLayout />}>
            <Route index element={<UserHome />} />
            <Route path="journal" element={<Journal />} />
            <Route path="journal/new" element={<LogForm />} />
            <Route path="journal/:id" element={<LogDetail />} />
            <Route path="reminders" element={<Reminders />} />
            <Route path="suggestions" element={<Suggestions />} />
            <Route path="profile" element={<Profile />} />
          </Route>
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

import { Outlet } from "react-router";
import Navbar from "./components/Navbar.jsx";

function Layout() {
  return (
    <div className="app">
      <Navbar />
      <main className="page">
        <Outlet />
      </main>
      <footer className="site-footer jss-wood">
        <p>JSS: Just Survive Somehow</p>
        <p className="site-footer__note">
          A study project, not survival advice. When in doubt, don't eat it.
        </p>
      </footer>
    </div>
  );
}

export default Layout;
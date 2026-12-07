import { Outlet } from "react-router";
import Navbar from "./Navbar.jsx";

function Layout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <footer>
        <p>JSS: Just Survive Somehow</p>
      </footer>
    </>
  );
}

export default Layout;
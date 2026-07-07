import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { logout as apiLogout } from "../api/auth";

export function AppLayout() {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await apiLogout();
    await refresh();
    navigate("/login", { replace: true });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__left">
          <span className="app-header__title">Ticket Tracker</span>
          <nav className="app-nav">
            <NavLink
              to="/board"
              className={({ isActive }) =>
                isActive ? "app-nav__link app-nav__link--active" : "app-nav__link"
              }
            >
              Board
            </NavLink>
            <NavLink
              to="/teams"
              className={({ isActive }) =>
                isActive ? "app-nav__link app-nav__link--active" : "app-nav__link"
              }
            >
              Teams
            </NavLink>
            <NavLink
              to="/epics"
              className={({ isActive }) =>
                isActive ? "app-nav__link app-nav__link--active" : "app-nav__link"
              }
            >
              Epics
            </NavLink>
          </nav>
        </div>
        <div className="user-menu">
          <button
            type="button"
            className="user-menu__trigger"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {user?.email}
          </button>
          {menuOpen && (
            <div className="user-menu__dropdown">
              <button type="button" className="user-menu__item" onClick={handleLogout}>
                Log out
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="app-content">
        <Outlet />
      </main>
    </div>
  );
}

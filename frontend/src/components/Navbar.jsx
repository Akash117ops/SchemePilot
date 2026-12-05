
import { Link, NavLink } from "react-router-dom";
import {
  Home,
  LogIn,
  LogOut,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { isAuthenticated, logout } = useAuth();

  const getLinkClass = ({ isActive }) =>
    isActive ? "navbar-link active" : "navbar-link";

  return (
    <nav className="navbar" aria-label="Main navigation">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <div className="navbar-brand-icon">
            <Sparkles size={19} aria-hidden="true" />
          </div>
          <span>SchemePilot</span>
        </Link>

        <div className="navbar-actions">
          <NavLink to="/" end className={getLinkClass}>
            <Home size={16} aria-hidden="true" />
            Home
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink
                to="/dashboard"
                end
                className={getLinkClass}
              >
                Dashboard
              </NavLink>

              <NavLink to="/profile" className={getLinkClass}>
                <User size={16} aria-hidden="true" />
                Profile
              </NavLink>

              <button
                type="button"
                onClick={logout}
                className="navbar-button navbar-button-outline"
              >
                <LogOut size={16} aria-hidden="true" />
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={getLinkClass}>
                <LogIn size={16} aria-hidden="true" />
                Login
              </NavLink>

              <NavLink
                to="/register"
                className={({ isActive }) =>
                  isActive
                    ? "navbar-button navbar-button-primary active"
                    : "navbar-button navbar-button-primary"
                }
              >
                <UserPlus size={16} aria-hidden="true" />
                Get started
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

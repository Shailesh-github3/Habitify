import "./css/menubar.css";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

function Menu() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login");
    }
  };

  return (
    <nav className="menu-sidebar" aria-label="Main navigation">
      <div>
        <div className="menu-header">
          <h1>Habitify</h1>
        </div>
        <ul className="menu-links">
          <li>
            <NavLink to="/" className={({ isActive }) => (isActive ? "active" : undefined)}>
              Today&apos;s Habits
            </NavLink>
          </li>
          <li>
            <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : undefined)}>
              Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/addForm" className={({ isActive }) => (isActive ? "active" : undefined)}>
              Create Habit
            </NavLink>
          </li>
          <li>
            <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : undefined)}>
              Profile
            </NavLink>
          </li>
        </ul>
      </div>

      <div className="logout-container">
        <button type="button" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}

export default Menu;

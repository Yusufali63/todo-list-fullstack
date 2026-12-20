import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="topbar">
      <a className="brand" href="/dashboard" aria-label="Taskflow home">
        <span className="brand-mark">✓</span>
        <span>taskflow</span>
      </a>
      <div className="topbar-right">
        <div className="user-chip">
          <span className="avatar">{user?.name?.charAt(0)?.toUpperCase() || "U"}</span>
          <span className="user-name">{user?.name || "User"}</span>
        </div>
        <button className="button button-ghost button-small" onClick={logout}>
          Log out
        </button>
      </div>
    </header>
  );
}

export default Navbar;

import { Link, useLocation } from "react-router-dom";
import { useTimer } from "../context/TimerContext";
import { useUser } from "../context/UserContext";

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { isActive } = useTimer();
  const { currentUser, setCurrentUser, users } = useUser();

  const navItems = [
    { path: "/", label: "Home", icon: "🏠" },
    { path: "/library", label: "Library", icon: "📚" },
    { path: "/history", label: "History", icon: "📋" },
    { path: "/stats", label: "Stats", icon: "📊" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <div className="navbar bg-base-200 shadow-lg">
        <div className="navbar-start">
          <Link to="/" className="btn btn-ghost text-xl">
            TOEFL Timer
          </Link>
        </div>
        <div className="navbar-center hidden sm:flex">
          <ul className="menu menu-horizontal px-1 gap-1">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={location.pathname === item.path ? "active" : ""}
                >
                  <span className="hidden md:inline">{item.icon}</span> {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="navbar-end gap-2">
          {isActive && (
            <Link to="/timer" className="btn btn-primary btn-sm animate-pulse">
              Continue Timer
            </Link>
          )}

          {/* User Switcher Dropdown */}
          <div className="dropdown dropdown-end">
            <div tabIndex={0} role="button" className="btn btn-ghost gap-2">
              <span className="text-xl">{currentUser?.avatar || "👤"}</span>
              <span className="hidden sm:inline">{currentUser?.name || "Guest"}</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            <ul tabIndex={0} className="dropdown-content z-[1] menu p-2 shadow-lg bg-base-200 rounded-box w-52">
              <li className="menu-title">
                <span>Who's practicing?</span>
              </li>
              {users.map((user) => (
                <li key={user.id}>
                  <button
                    onClick={() => setCurrentUser(user)}
                    className={currentUser?.id === user.id ? "active" : ""}
                  >
                    <span className="text-xl">{user.avatar}</span>
                    {user.name}
                    {currentUser?.id === user.id && (
                      <span className="badge badge-primary badge-sm">Active</span>
                    )}
                  </button>
                </li>
              ))}
              <div className="divider my-1"></div>
              <li>
                <button
                  onClick={() => setCurrentUser(null)}
                  className={!currentUser ? "active" : ""}
                >
                  <span className="text-xl">👤</span>
                  Guest Mode
                </button>
              </li>
            </ul>
          </div>

          <Link to="/settings" className="btn btn-ghost btn-circle">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <div className="btm-nav sm:hidden z-50">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={location.pathname === item.path ? "active" : ""}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="btm-nav-label text-xs">{item.label}</span>
          </Link>
        ))}
      </div>

      {/* Main content */}
      <main className="flex-1 container mx-auto px-4 py-6 pb-20 sm:pb-6">
        {children}
      </main>
    </div>
  );
}

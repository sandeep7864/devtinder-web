import axios from "axios";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, NavLink } from "react-router-dom";
import { BASE_URL } from "../UTILS/constants";
import { removeUser } from "../UTILS/userSlice";
import { clearFeed } from "../UTILS/feedSlice";

const Navbar = () => {
  const user = useSelector((store) => store.user);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await axios.post(
        BASE_URL + "/logout",
        {},
        {
          withCredentials: true,
          timeout: 15000,
        },
      );

      dispatch(clearFeed());
      dispatch(removeUser());

      navigate("/login", { replace: true });
    } catch (err) {
      setLogoutError("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const navClass = ({ isActive }) =>
    `btn btn-sm ${isActive ? "btn-primary" : "btn-ghost"}`;

  return (
    <header className="bg-base-300 shadow-sm border-b border-base-content/10">
      <div className="navbar max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        {/* Application branding */}

        <div className="flex-1 min-w-0">
          <Link
            to="/"
            className="btn btn-ghost px-2 sm:px-4 text-base sm:text-xl font-bold tracking-tight whitespace-nowrap"
          >
            <img
              src="/favicon.svg"
              alt=""
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg"
            />

            <span>
              DevConnect <span className="text-primary">AI</span>
            </span>
          </Link>
        </div>

        {/* Authenticated navigation */}

        {user && (
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Desktop navigation */}

            <nav
              aria-label="Main navigation"
              className="hidden lg:flex items-center gap-2"
            >
              <NavLink to="/" end className={navClass}>
                Discover
              </NavLink>

              <NavLink to="/connections" className={navClass}>
                Connections
              </NavLink>

              <NavLink to="/requests" className={navClass}>
                Requests
              </NavLink>
            </nav>

            {/* Welcome message */}

            <div className="hidden sm:block text-sm max-w-36 truncate">
              Welcome, <span className="font-semibold">{user.firstName}</span>
            </div>

            {/* Profile dropdown */}

            <div className="dropdown dropdown-end">
              <button
                type="button"
                tabIndex={0}
                aria-label="Open profile menu"
                className="btn btn-ghost btn-circle avatar"
              >
                <div className="w-9 sm:w-10 rounded-full ring-2 ring-primary/30">
                  <img alt="Your profile" src={user.photoUrl} />
                </div>
              </button>

              <ul
                tabIndex={-1}
                className="menu menu-sm dropdown-content bg-base-100 rounded-xl z-50 mt-3 w-52 p-2 shadow-xl border border-base-content/10"
              >
                <li className="menu-title">
                  {user.firstName} {user.lastName}
                </li>

                <li>
                  <Link to="/">Discover Developers</Link>
                </li>

                <li>
                  <Link to="/profile">My Profile</Link>
                </li>

                <li>
                  <Link to="/connections">Connections</Link>
                </li>

                <li>
                  <Link to="/requests">Requests</Link>
                </li>

                <li>
                  <button
                    type="button"
                    className="text-error"
                    onClick={handleLogout}
                    disabled={loggingOut}
                  >
                    {loggingOut && (
                      <span className="loading loading-spinner loading-xs" />
                    )}

                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Logout failure */}

      {logoutError && (
        <div className="max-w-7xl mx-auto px-4 pb-3">
          <p role="alert" className="alert alert-error text-sm">
            {logoutError}
          </p>
        </div>
      )}
    </header>
  );
};

export default Navbar;

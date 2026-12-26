import axios from "axios";
import { useEffect, useState } from "react";
import { BASE_URL } from "../UTILS/constants";
import { useDispatch, useSelector } from "react-redux";
import { addConnections } from "../UTILS/connectionSlice";
import { Link } from "react-router-dom";

const Connections = () => {
  const connections = useSelector((store) => store.connections);

  const userId = useSelector((store) => store.user?._id);

  const dispatch = useDispatch();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshVersion, setRefreshVersion] = useState(0);

  // Fetch developer connections

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    const fetchConnections = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await axios.get(BASE_URL + "/user/connections", {
          withCredentials: true,
          signal: controller.signal,
          timeout: 15000,
        });

        if (!Array.isArray(res.data?.data)) {
          throw new Error("Invalid response");
        }

        if (!controller.signal.aborted) {
          dispatch(addConnections(res.data.data));
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError("Unable to load your connections. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchConnections();

    return () => controller.abort();
  }, [dispatch, userId, refreshVersion]);

  // Refresh connections

  const refreshConnections = () => {
    if (loading) return;

    setRefreshVersion((version) => version + 1);
  };

  // Search connections locally

  const connectionList = Array.isArray(connections)
    ? connections.filter(Boolean)
    : [];

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredConnections = connectionList.filter((connection) => {
    const searchableText = [
      connection.firstName,
      connection.lastName,
      connection.about,
      ...(Array.isArray(connection.skills) ? connection.skills : []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });

  if (!userId) return null;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Page heading */}

      <header className="mb-8">
        <span className="badge badge-primary badge-outline mb-3">
          Your Network
        </span>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold">
          My Connections
        </h1>

        <p className="text-sm sm:text-base opacity-70 mt-2">
          Manage and grow your professional developer network.
        </p>
      </header>

      {/* Network summary */}

      {!loading && !error && (
        <div className="bg-base-200 border border-base-content/10 rounded-2xl p-5 sm:p-6 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm opacity-70">Total Connections</p>

              <p className="text-3xl sm:text-4xl font-bold text-primary mt-1">
                {connectionList.length}
              </p>

              <p className="text-xs opacity-60 mt-2">
                Developers in your professional network
              </p>
            </div>

            <Link to="/" className="btn btn-primary btn-sm sm:btn-md">
              Discover Developers
            </Link>
          </div>
        </div>
      )}

      {/* Search and refresh */}

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="search"
          aria-label="Search connections"
          className="input input-bordered w-full min-w-0 sm:flex-1 h-12 text-base"
          placeholder="Search by name or technical skills..."
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          disabled={loading || Boolean(error)}
        />

        {searchQuery && (
          <button
            type="button"
            className="btn btn-ghost h-12"
            onClick={() => setSearchQuery("")}
          >
            Clear
          </button>
        )}

        <button
          type="button"
          className="btn btn-outline h-12"
          onClick={refreshConnections}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Loading state */}

      {loading && (
        <div role="status" className="flex flex-col items-center gap-4 py-20">
          <span className="loading loading-spinner loading-lg text-primary" />

          <p className="text-sm opacity-70">Loading your connections...</p>
        </div>
      )}

      {/* Error state */}

      {!loading && error && (
        <div
          role="alert"
          className="alert alert-error flex flex-col sm:flex-row"
        >
          <span>{error}</span>

          <button
            type="button"
            className="btn btn-sm"
            onClick={refreshConnections}
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty network */}

      {!loading && !error && connectionList.length === 0 && (
        <div className="bg-base-200 border border-base-content/10 rounded-2xl text-center py-16 px-6">
          <div className="text-5xl mb-4">🤝</div>

          <h2 className="text-xl font-bold">Build your developer network</h2>

          <p className="text-sm opacity-70 mt-2">
            You haven't connected with any developers yet. Discover talented
            developers and start collaborating.
          </p>

          <Link to="/" className="btn btn-primary mt-6">
            Discover Developers
          </Link>
        </div>
      )}

      {/* No search results */}

      {!loading &&
        !error &&
        connectionList.length > 0 &&
        filteredConnections.length === 0 && (
          <div className="bg-base-200 rounded-2xl text-center py-12 px-4">
            <div className="text-4xl mb-3">🔍</div>

            <h2 className="text-xl font-semibold">No matching connections</h2>

            <p className="text-sm opacity-70 mt-2">
              Try searching with another name or skill.
            </p>

            <button
              type="button"
              className="btn btn-outline mt-5"
              onClick={() => setSearchQuery("")}
            >
              Clear Search
            </button>
          </div>
        )}

      {/* Connection cards */}

      {!loading && !error && filteredConnections.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-semibold">Your Network</h2>

            <p className="text-sm opacity-70">
              {filteredConnections.length} of {connectionList.length}{" "}
              connections
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {filteredConnections.map((connection) => {
              const { _id, firstName, lastName, photoUrl, about, skills } =
                connection;

              const fullName =
                [firstName, lastName].filter(Boolean).join(" ") || "Developer";

              const initials =
                `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase() ||
                "D";

              const biography =
                about &&
                about.trim().toLowerCase() !== "this is default about user"
                  ? about
                  : "No biography provided.";

              return (
                <article
                  key={_id}
                  className="flex flex-col min-w-0 bg-base-200 border border-base-content/10 rounded-2xl p-4 sm:p-6 shadow-sm transition-colors hover:border-primary/40"
                >
                  {/* Developer identity */}

                  <div className="flex items-center gap-4">
                    {/* Profile photo */}

                    <div className="relative shrink-0 w-16 h-16 sm:w-20 sm:h-20">
                      <div className="absolute inset-0 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xl font-bold">
                        {initials}
                      </div>

                      {photoUrl && (
                        <img
                          src={photoUrl}
                          alt={`${fullName} profile`}
                          loading="lazy"
                          className="relative w-full h-full rounded-full object-cover ring-2 ring-primary/20"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </div>

                    {/* Developer name */}

                    <div className="flex-1 min-w-0 space-y-2">
                      <h3 className="text-lg sm:text-xl font-bold wrap-break-word">
                        {fullName}
                      </h3>

                      <span className="badge badge-success badge-outline">
                        ✓ Connected
                      </span>
                    </div>
                  </div>

                  <div className="divider my-3" />

                  {/* Biography */}

                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold">About</h4>

                    <p className="text-sm leading-relaxed opacity-80 wrap-break-word">
                      {biography}
                    </p>
                  </div>

                  {/* Technical skills */}

                  <div className="mt-5 space-y-3">
                    <h4 className="text-sm font-semibold">Technical Skills</h4>

                    {Array.isArray(skills) && skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {skills.map((skill, index) => (
                          <span
                            key={index}
                            className="badge badge-primary badge-outline h-auto min-h-6 py-1 whitespace-normal break-all"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs opacity-60">No skills listed</p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default Connections;

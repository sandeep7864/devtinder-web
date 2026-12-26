import axios from "axios";
import { useEffect, useState, useRef } from "react";
import { BASE_URL } from "../UTILS/constants";
import { useDispatch, useSelector } from "react-redux";
import { addRequests, removeRequest } from "../UTILS/requestSlice";

const Requests = () => {
  const requests = useSelector((store) => store.requests);
  const userId = useSelector((store) => store.user?._id);

  const dispatch = useDispatch();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [pendingRequest, setPendingRequest] = useState(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const requestLock = useRef(false);

  // Fetch received connection requests

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    const fetchRequests = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await axios.get(BASE_URL + "/user/requests/received", {
          withCredentials: true,
          signal: controller.signal,
          timeout: 15000,
        });

        if (!Array.isArray(res.data?.data)) {
          throw new Error("Invalid response");
        }

        if (!controller.signal.aborted) {
          dispatch(addRequests(res.data.data));
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError("Unable to load connection requests. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchRequests();

    return () => controller.abort();
  }, [dispatch, userId, refreshVersion]);

  // Accept or reject a connection request

  const reviewRequest = async (status, requestId) => {
    if (requestLock.current || loading) return;

    requestLock.current = true;

    setPendingRequest({
      id: requestId,
      status,
    });

    setActionError("");

    try {
      await axios.post(
        BASE_URL + "/request/review/" + status + "/" + requestId,
        {},
        {
          withCredentials: true,
          timeout: 15000,
        },
      );

      dispatch(removeRequest(requestId));
    } catch (err) {
      setActionError(
        "Unable to update the request. Please refresh and try again.",
      );
    } finally {
      requestLock.current = false;
      setPendingRequest(null);
    }
  };

  const refreshRequests = () => {
    if (loading || requestLock.current) return;

    setActionError("");
    setRefreshVersion((version) => version + 1);
  };

  const requestList = Array.isArray(requests) ? requests : [];

  if (!userId) return null;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Page heading */}

      <header className="mb-8">
        <span className="badge badge-primary badge-outline mb-3">
          Your Network
        </span>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold">
          Connection Requests
        </h1>

        <p className="text-sm sm:text-base opacity-70 mt-2">
          Grow your professional network and connect with talented developers.
        </p>
      </header>

      {/* Request summary */}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <h2 className="font-semibold text-base sm:text-lg">
            Pending Requests
          </h2>

          {!loading && !error && (
            <span className="badge badge-primary">{requestList.length}</span>
          )}
        </div>

        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={refreshRequests}
          disabled={loading || Boolean(pendingRequest)}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Loading state */}

      {loading && (
        <div role="status" className="flex flex-col items-center gap-4 py-20">
          <span className="loading loading-spinner loading-lg text-primary" />

          <p className="text-sm opacity-70">Loading connection requests...</p>
        </div>
      )}

      {/* Fetch error */}

      {!loading && error && (
        <div
          role="alert"
          className="alert alert-error flex flex-col sm:flex-row"
        >
          <span>{error}</span>

          <button className="btn btn-sm" onClick={refreshRequests}>
            Retry
          </button>
        </div>
      )}

      {/* Action error */}

      {actionError && (
        <div role="alert" className="alert alert-error mb-4 text-sm">
          {actionError}
        </div>
      )}

      {/* Empty state */}

      {!loading && !error && requestList.length === 0 && (
        <div className="bg-base-200 rounded-2xl border border-base-content/10 text-center py-16 px-6">
          <div className="text-5xl mb-4">🤝</div>

          <h2 className="text-xl font-bold">You're all caught up!</h2>

          <p className="text-sm opacity-70 mt-2">
            New connection requests will appear here.
          </p>

          <button className="btn btn-primary mt-6" onClick={refreshRequests}>
            Check for Requests
          </button>
        </div>
      )}

      {/* Connection request cards */}

      {!loading && !error && (
        <div className="flex flex-col gap-4">
          {requestList.map((request) => {
            const developer = request.fromUserId;

            if (!developer) return null;

            const { firstName, lastName, photoUrl, about, skills } = developer;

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

            const isProcessing = pendingRequest?.id === request._id;

            return (
              <article
                key={request._id}
                className="bg-base-200 border border-base-content/10 rounded-2xl p-4 sm:p-5 shadow-sm transition-colors hover:border-primary/40"
              >
                <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                  {/* Developer information */}

                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    {/* Profile image */}

                    <div className="relative shrink-0 w-14 h-14 sm:w-20 sm:h-20">
                      <div className="absolute inset-0 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-lg">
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

                    {/* Developer details */}

                    <div className="flex-1 min-w-0 space-y-2">
                      <h3 className="text-lg sm:text-xl font-bold wrap-break-word">
                        {fullName}
                      </h3>

                      <p className="text-xs text-primary font-medium">
                        Wants to connect with you
                      </p>

                      <p className="text-sm opacity-80 leading-relaxed wrap-break-word">
                        {biography}
                      </p>

                      {/* Technical skills */}

                      {Array.isArray(skills) && skills.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {skills.slice(0, 5).map((skill, index) => (
                            <span
                              key={index}
                              className="badge badge-outline text-xs h-auto py-1 whitespace-normal break-all"
                            >
                              {skill}
                            </span>
                          ))}

                          {skills.length > 5 && (
                            <span className="badge badge-ghost">
                              +{skills.length - 5}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Request actions */}

                  <div className="grid grid-cols-2 gap-3 w-full md:w-auto md:shrink-0">
                    <button
                      type="button"
                      className="btn btn-outline h-11 md:min-w-24"
                      disabled={Boolean(pendingRequest)}
                      onClick={() => reviewRequest("rejected", request._id)}
                    >
                      {isProcessing && pendingRequest.status === "rejected" ? (
                        <span className="loading loading-spinner loading-sm" />
                      ) : (
                        "Decline"
                      )}
                    </button>

                    <button
                      type="button"
                      className="btn btn-primary h-11 md:min-w-24"
                      disabled={Boolean(pendingRequest)}
                      onClick={() => reviewRequest("accepted", request._id)}
                    >
                      {isProcessing && pendingRequest.status === "accepted" ? (
                        <span className="loading loading-spinner loading-sm" />
                      ) : (
                        "✓ Accept"
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Requests;

import { useEffect, useState } from "react";
import { BASE_URL } from "../UTILS/constants";
import { useDispatch, useSelector } from "react-redux";
import { addFeed } from "../UTILS/feedSlice";
import axios from "axios";
import UserCard from "./UserCard";
import AIAssistant from "./AIAssistant";
const PAGE_SIZE = 10;

const Feed = () => {
  const dispatch = useDispatch();

  const feed = useSelector((store) => store.feed);

  const userId = useSelector((store) => store.user?._id);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [pagination, setPagination] = useState(null);
  const [recommendationMode, setRecommendationMode] = useState(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [actionPending, setActionPending] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  const [activeQuery, setActiveQuery] = useState("");

  const [searchMode, setSearchMode] = useState(null);

  const [semanticAvailable, setSemanticAvailable] = useState(true);
  const [activeTab, setActiveTab] = useState("discover");
  useEffect(() => {
    if (!userId) {
      return;
    }

    const controller = new AbortController();

    const getFeed = async () => {
      setLoading(true);
      setError("");

      try {
        const res = activeQuery
          ? await axios.post(
              BASE_URL + "/developers/search",
              { query: activeQuery },
              {
                withCredentials: true,
                signal: controller.signal,
              },
            )
          : await axios.get(BASE_URL + "/feed", {
              params: {
                page: 1,
                limit: PAGE_SIZE,
              },
              withCredentials: true,
              signal: controller.signal,
            });

        if (!Array.isArray(res.data?.data)) {
          throw new Error("Invalid feed response");
        }

        if (controller.signal.aborted) {
          return;
        }

        dispatch(addFeed(res.data.data));

        setPagination(res.data.pagination ?? null);
        setRecommendationMode(res.data.recommendationMode ?? null);
        setSearchMode(res.data.searchMode ?? null);
        setSemanticAvailable(res.data.semanticAvailable ?? true);
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        const data = err.response?.data;

        setError(
          typeof data === "string"
            ? data
            : data?.message || "Unable to load recommendations",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    getFeed();

    return () => {
      controller.abort();
    };
  }, [dispatch, userId, refreshVersion, activeQuery]);

  const refreshFeed = () => {
    if (loading || actionPending) {
      return;
    }

    setLoading(true);

    setRefreshVersion((version) => version + 1);
  };

  if (!userId) {
    return (
      <div className="flex justify-center my-10">
        <span
          className="loading loading-spinner loading-lg"
          role="status"
          aria-label="Loading user"
        />
      </div>
    );
  }
  const handleSearch = (event) => {
    event.preventDefault();

    if (loading || actionPending || searchQuery.trim().length < 3) {
      return;
    }
    setActiveTab("discover");
    setLoading(true);
    setActiveQuery(searchQuery.trim());
    setRefreshVersion((version) => version + 1);
  };

  const clearSearch = () => {
    if (loading || actionPending) return;

    setSearchQuery("");
    setActiveQuery("");
    setLoading(true);

    setRefreshVersion((version) => version + 1);
  };
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Dashboard heading */}

      <header className="mb-6">
        <span className="badge badge-primary badge-outline mb-3">
          AI-Powered Networking
        </span>

        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold">
          Discover your next collaborator
        </h1>

        <p className="text-sm sm:text-base opacity-70 mt-2">
          Build meaningful developer connections powered by AI.
        </p>
      </header>

      {/* AI Search */}

      <form
        onSubmit={handleSearch}
        className="flex flex-col sm:flex-row gap-3 mb-6 bg-base-200 p-3 sm:p-4 rounded-2xl"
      >
        <input
          type="text"
          aria-label="Search developers"
          className="input input-bordered w-full min-w-0 sm:flex-1 h-12 text-base"
          placeholder="Find React, Python, AI developers..."
          value={searchQuery}
          maxLength={300}
          onChange={(event) => setSearchQuery(event.target.value)}
          disabled={loading || actionPending}
        />

        <button
          type="submit"
          className="btn btn-primary h-12 w-full sm:w-auto"
          disabled={loading || actionPending || searchQuery.trim().length < 3}
        >
          ✨ AI Search
        </button>

        {activeQuery && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={clearSearch}
            disabled={loading || actionPending}
          >
            Clear
          </button>
        )}
      </form>

      {/* Mobile navigation */}

      <div className="grid grid-cols-2 gap-2 bg-base-300 p-2 rounded-xl mb-6 lg:hidden">
        <button
          type="button"
          aria-pressed={activeTab === "discover"}
          className={`btn ${
            activeTab === "discover" ? "btn-primary" : "btn-ghost"
          }`}
          onClick={() => setActiveTab("discover")}
        >
          Discover
        </button>

        <button
          type="button"
          aria-pressed={activeTab === "assistant"}
          className={`btn ${
            activeTab === "assistant" ? "btn-primary" : "btn-ghost"
          }`}
          onClick={() => setActiveTab("assistant")}
        >
          AI Assistant
        </button>
      </div>

      {/* Responsive dashboard */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Developer recommendations */}

        <section
          className={`min-w-0 bg-base-200 rounded-2xl p-4 sm:p-6 shadow-sm ${
            activeTab === "discover" ? "block" : "hidden"
          } lg:block`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-xl font-bold">Discover Developers</h2>

            <button
              className="btn btn-outline btn-sm"
              onClick={refreshFeed}
              disabled={loading || actionPending}
            >
              ↻ Refresh
            </button>
          </div>

          {/* Recommendation mode */}

          {!loading && !error && !activeQuery && recommendationMode && (
            <div className="mb-4">
              {recommendationMode === "vector-search" && (
                <span className="badge badge-success">AI Vector Search</span>
              )}

              {recommendationMode === "hybrid" && (
                <span className="badge badge-primary">
                  Hybrid AI Recommendations
                </span>
              )}

              {recommendationMode === "fallback" && (
                <span className="badge badge-outline">
                  Standard Recommendations
                </span>
              )}
            </div>
          )}

          {/* Search results */}

          {activeQuery && !loading && !error && (
            <div className="mb-4 space-y-2">
              <span className="badge badge-primary">
                {searchMode === "hybrid"
                  ? "Hybrid AI Search"
                  : searchMode === "semantic"
                    ? "Semantic Search"
                    : searchMode === "keyword"
                      ? "Keyword Search"
                      : "No Search Results"}
              </span>

              <p className="text-sm wrap-break-word">
                Results for: {activeQuery}
              </p>

              {!semanticAvailable && (
                <p className="text-xs text-warning">
                  AI search unavailable. Showing keyword results.
                </p>
              )}
            </div>
          )}

          {/* Loading */}

          {loading && (
            <div
              role="status"
              className="flex flex-col items-center gap-3 py-16"
            >
              <span className="loading loading-spinner loading-lg text-primary" />

              <p className="text-sm opacity-70">Loading recommendations...</p>
            </div>
          )}

          {/* Error */}

          {!loading && error && (
            <div
              role="alert"
              className="alert alert-error flex flex-col sm:flex-row"
            >
              <span className="wrap-break-word">{error}</span>

              <button className="btn btn-sm" onClick={refreshFeed}>
                Retry
              </button>
            </div>
          )}

          {/* Candidate limit information */}

          {!loading && !error && pagination?.candidatePoolTruncated && (
            <p className="text-xs opacity-70 mb-4">
              {recommendationMode === "vector-search"
                ? "Showing a limited batch of AI recommendations."
                : "Recommendations are ranked within a limited candidate pool."}
            </p>
          )}

          {/* Developer card */}

          {!loading && !error && Array.isArray(feed) && feed.length > 0 && (
            <div className="flex flex-col items-center gap-4">
              <p className="text-sm opacity-70 text-center">
                {feed.length} recommendations remaining
              </p>

              <UserCard
                key={feed[0]._id}
                user={feed[0]}
                actionsDisabled={loading || actionPending}
                onRequestLoadingChange={setActionPending}
              />
            </div>
          )}

          {/* Empty state */}

          {!loading && !error && Array.isArray(feed) && feed.length === 0 && (
            <div className="text-center py-12 space-y-4">
              <div className="text-4xl">🔍</div>

              <h3 className="text-xl font-semibold">
                {activeQuery
                  ? "No more matching developers"
                  : pagination?.totalCandidates === 0
                    ? "No eligible developers found"
                    : "You have completed this batch"}
              </h3>

              <p className="text-sm opacity-70">
                Discover more developers or try another search.
              </p>

              <button
                className="btn btn-primary"
                onClick={activeQuery ? clearSearch : refreshFeed}
              >
                {activeQuery ? "Clear Search" : "Find More Developers"}
              </button>
            </div>
          )}
        </section>

        {/* AI Assistant */}

        <section
          className={`min-w-0 ${
            activeTab === "assistant" ? "block" : "hidden"
          } lg:block`}
        >
          <AIAssistant key={userId} />
        </section>
      </div>
    </div>
  );
};

export default Feed;

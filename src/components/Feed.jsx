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
    <div className="flex flex-col items-center px-4 my-10 gap-4">
      <h1 className="text-2xl font-bold text-center">
        ✨ AI Developer Recommendations
      </h1>

      <p className="text-sm opacity-70 text-center max-w-md">
        Discover developers through semantic similarity and eligible standard
        recommendations.
      </p>

      <button
        className="btn btn-outline btn-sm"
        onClick={refreshFeed}
        disabled={loading || actionPending}
      >
        Refresh Recommendations
      </button>

      {loading && (
        <div role="status" className="flex items-center gap-2">
          <span className="loading loading-spinner" />
          Loading recommendations...
        </div>
      )}

      {!loading && !error && recommendationMode && (
        <div className="flex justify-center">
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

      <form
        onSubmit={handleSearch}
        className="flex flex-wrap gap-2 w-full max-w-lg"
      >
        <input
          type="text"
          className="input input-bordered flex-1"
          placeholder="Find React, Python, AI developers..."
          value={searchQuery}
          maxLength={300}
          onChange={(event) => setSearchQuery(event.target.value)}
          disabled={loading || actionPending}
        />

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || actionPending || searchQuery.trim().length < 3}
        >
          AI Search
        </button>
        <AIAssistant key={userId} />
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

      {activeQuery && !loading && !error && (
        <div className="text-center">
          <span className="badge badge-primary">
            {searchMode === "hybrid"
              ? "Hybrid AI Search"
              : searchMode === "semantic"
                ? "Semantic Search"
                : searchMode === "keyword"
                  ? "Keyword Search"
                  : "No Search Results"}
          </span>

          <p className="text-sm mt-2">Results for: {activeQuery}</p>

          {!semanticAvailable && (
            <p className="text-xs text-warning">
              AI search unavailable. Showing keyword results.
            </p>
          )}
        </div>
      )}
      {!loading && error && (
        <div role="alert" className="alert alert-error max-w-md">
          <span>{error}</span>

          <button className="btn btn-sm" onClick={refreshFeed}>
            Retry
          </button>
        </div>
      )}
      {!loading && !error && pagination?.candidatePoolTruncated && (
        <p className="text-xs opacity-70 text-center max-w-md">
          {recommendationMode === "vector-search"
            ? "Showing a limited batch of AI recommendations."
            : "Recommendations are ranked within a limited candidate pool."}
        </p>
      )}

      {!loading && !error && Array.isArray(feed) && feed.length > 0 && (
        <>
          <p className="text-sm opacity-70">
            {feed.length} recommendations remaining in this batch
          </p>

          <UserCard
            key={feed[0]._id}
            user={feed[0]}
            actionsDisabled={loading || actionPending}
            onRequestLoadingChange={setActionPending}
          />
        </>
      )}

      {!loading && !error && Array.isArray(feed) && feed.length === 0 && (
        <div className="card bg-base-200 p-6 text-center max-w-md">
          <h2 className="text-lg font-semibold">
            {pagination?.totalCandidates === 0
              ? "No eligible developers found"
              : "You have completed this batch"}
          </h2>

          <p className="text-sm opacity-70 my-3">
            Check for more eligible recommendations.
          </p>

          <button className="btn btn-primary" onClick={refreshFeed}>
            Find More Developers
          </button>
        </div>
      )}
      {activeQuery
        ? "No more matching developers"
        : pagination?.totalCandidates === 0
          ? "No eligible developers found"
          : "You have completed this batch"}
      {/* {!loading && !error && pagination?.candidatePoolTruncated && (
        <p className="text-xs opacity-70 text-center max-w-md">
          Recommendations are ranked within a limited candidate pool.
        </p>
      )} */}
    </div>
  );
};

export default Feed;

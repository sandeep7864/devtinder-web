import axios from "axios";
import { useRef, useState } from "react";
import { BASE_URL } from "../UTILS/constants";
import { useDispatch } from "react-redux";
import { removeUserFromFeed } from "../UTILS/feedSlice";
import SimilarityBadge from "./SimilarityBadge";

const UserCard = ({
  user,
  isPreview = false,
  actionsDisabled = false,
  onRequestLoadingChange,
}) => {
  const dispatch = useDispatch();

  const [requestLoading, setRequestLoading] = useState(false);
  const [requestError, setRequestError] = useState("");

  const requestLock = useRef(false);

  const {
    _id,
    firstName,
    lastName,
    photoUrl,
    skills,
    age,
    gender,
    about,
    similarityScore,
    recommendationSource,
  } = user;

  const handleSendRequest = async (status, userId) => {
    if (isPreview || actionsDisabled || requestLock.current) {
      return;
    }

    requestLock.current = true;

    setRequestLoading(true);
    onRequestLoadingChange?.(true);
    setRequestError("");

    try {
      await axios.post(
        BASE_URL + "/request/send/" + status + "/" + userId,
        {},
        {
          withCredentials: true,
        },
      );

      dispatch(removeUserFromFeed(userId));
    } catch (err) {
      const data = err.response?.data;

      setRequestError(
        typeof data === "string"
          ? data
          : data?.message || "Unable to send request",
      );
    } finally {
      requestLock.current = false;

      setRequestLoading(false);
      onRequestLoadingChange?.(false);
    }
  };

  return (
    <div className="card bg-base-300 w-full max-w-md min-w-0 rounded-2xl shadow-lg border border-base-content/10">
      {/* Profile photo */}

      <figure className="pt-6 px-4">
        <img
          src={photoUrl}
          alt={`${firstName} profile`}
          className="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-primary/30"
        />
      </figure>

      <div className="card-body p-4 sm:p-6 min-w-0 gap-4">
        {/* Developer identity */}

        <div className="text-center space-y-2">
          <h2 className="card-title justify-center text-center text-xl sm:text-2xl wrap-break-word">
            {firstName} {lastName}
          </h2>

          {age && gender && (
            <p className="text-sm opacity-60">
              {age} years · {gender}
            </p>
          )}

          {!isPreview && (
            <div className="flex justify-center">
              <SimilarityBadge score={similarityScore} />
            </div>
          )}

          {!isPreview && recommendationSource && (
            <p className="text-xs opacity-70">
              {recommendationSource === "vector-search"
                ? "Retrieved using semantic vector search"
                : "Retrieved using standard recommendations"}
            </p>
          )}
        </div>

        <div className="divider my-0" />

        {/* About section */}

        <div className="space-y-2">
          <h3 className="font-semibold text-sm">About</h3>

          <p className="text-sm leading-relaxed wrap-break-word">
            {about || "No biography provided."}
          </p>
        </div>

        {/* Skills */}

        <div className="space-y-2">
          <h3 className="font-semibold text-sm">Technical Skills</h3>

          <div className="flex flex-wrap gap-2">
            {Array.isArray(skills) && skills.length > 0 ? (
              skills.map((skill, index) => (
                <span
                  key={index}
                  className="badge badge-primary badge-outline h-auto min-h-6 py-1 whitespace-normal break-all"
                >
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-sm opacity-60">No skills listed</p>
            )}
          </div>
        </div>

        {/* Request error */}

        {requestError && (
          <p role="alert" className="text-error text-sm wrap-break-word">
            {requestError}
          </p>
        )}

        {/* Connection actions */}

        {!isPreview && (
          <div className="space-y-3">
            <div className="divider my-1" />

            <div className="card-actions grid grid-cols-2 gap-3">
              <button
                className="btn btn-outline w-full h-12"
                disabled={requestLoading || actionsDisabled}
                onClick={() => handleSendRequest("ignored", _id)}
              >
                Ignore
              </button>

              <button
                className="btn btn-primary w-full h-12"
                disabled={requestLoading || actionsDisabled}
                onClick={() => handleSendRequest("interested", _id)}
              >
                Interested
              </button>
            </div>

            {requestLoading && (
              <div className="flex justify-center">
                <span
                  className="loading loading-spinner text-primary"
                  role="status"
                  aria-label="Sending request"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserCard;

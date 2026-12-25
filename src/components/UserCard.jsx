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
        { withCredentials: true },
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
    <div className="card bg-base-300 w-full max-w-96 shadow-xl">
      <figure>
        <img
          src={photoUrl}
          alt={`${firstName} profile`}
          className="w-full h-64 object-cover"
        />
      </figure>

      <div className="card-body">
        <h2 className="card-title">
          {firstName} {lastName}
        </h2>

        {!isPreview && <SimilarityBadge score={similarityScore} />}

        {!isPreview && recommendationSource && (
          <p className="text-xs opacity-70">
            {recommendationSource === "vector-search"
              ? "Retrieved using semantic vector search"
              : "Retrieved using standard recommendations"}
          </p>
        )}

        {age && gender && <p>{age + " " + gender}</p>}

        <p>{about}</p>

        <div className="flex flex-wrap gap-2 my-2">
          {skills?.map((skill, index) => (
            <span key={index} className="badge badge-outline">
              {skill}
            </span>
          ))}
        </div>

        {requestError && (
          <p role="alert" className="text-error text-sm">
            {requestError}
          </p>
        )}

        {!isPreview && (
          <div className="card-actions justify-center my-4">
            <button
              className="btn btn-primary"
              disabled={requestLoading || actionsDisabled}
              onClick={() => handleSendRequest("ignored", _id)}
            >
              Ignore
            </button>

            <button
              className="btn btn-secondary"
              disabled={requestLoading || actionsDisabled}
              onClick={() => handleSendRequest("interested", _id)}
            >
              Interested
            </button>

            {requestLoading && (
              <span
                className="loading loading-spinner"
                role="status"
                aria-label="Sending request"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserCard;

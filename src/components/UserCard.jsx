import axios from "axios";
import React from "react";
import { BASE_URL } from "../UTILS/constants";
import { useDispatch } from "react-redux";
import { removeUserFromFeed } from "../UTILS/feedSlice";

const UserCard = ({ user, isPreview = false }) => {
  //   console.log(user);
  const dispatch = useDispatch();
  const handleSendRequest = async (status, userId) => {
    try {
      const res = await axios.post(
        BASE_URL + "/request/send/" + status + "/" + userId,
        {},
        { withCredentials: true },
      );
      dispatch(removeUserFromFeed(userId));
    } catch (err) {
      //
    }
  };
  const { _id, firstName, lastName, photoUrl, skills, age, gender, about } =
    user;
  return (
    <div className="card bg-base-300 w-96 shadow-xl">
      <figure>
        <img src={user.photoUrl} alt="photourl" />
      </figure>
      <div className="card-body">
        <h2 className="card-title">{firstName + " " + lastName}</h2>
        {age && gender && <p>{age + " " + gender}</p>}
        <p>{about}</p>
        {/* added to show the skills */}
        <div className="flex flex-wrap gap-2 my-2">
          {skills?.map((skill, index) => (
            <span key={index} className="badge badge-outline">
              {skill}
            </span>
          ))}
        </div>
        {!isPreview && (
          <div className="card-actions justify-center my-4">
            <button
              className="btn btn-primary"
              onClick={() => handleSendRequest("ignored", _id)}
            >
              Ignore
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => handleSendRequest("interested", _id)}
            >
              Interested
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserCard;

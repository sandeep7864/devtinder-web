import React, { useState } from "react";
import UserCard from "./UserCard";
import axios from "axios";
import { BASE_URL } from "../UTILS/constants";
import { useDispatch } from "react-redux";
import { addUser } from "../UTILS/userSlice";

const EditProfile = ({ user }) => {
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [photoUrl, setPhotourl] = useState(user.photoUrl);
  const [age, setAge] = useState(user.age || "");
  const [gender, setGender] = useState(user.gender || "");
  const [about, setAbout] = useState(user.about || "");
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const [showToast, setShowToast] = useState(false);
  const [skills, setSkills] = useState((user.skills || []).join(", "));

  const [tone, setTone] = useState("professional");

  const [aiLoading, setAiLoading] = useState(false);

  const [aiError, setAiError] = useState("");
  const saveProfile = async () => {
    setError("");
    try {
      const res = await axios.patch(
        BASE_URL + "/profile/edit",
        {
          firstName,
          lastName,
          photoUrl,
          age,
          gender,
          about,
          skills: skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
        },
        {
          withCredentials: true,
        },
      );
      dispatch(addUser(res?.data?.data));
      console.log("showToast before" + showToast);
      setShowToast(true);
      console.log("showToast after" + showToast);
      setTimeout(() => {
        setShowToast(false);
      }, 3000);
    } catch (err) {
      setError(err?.response?.data);
    }
  };
  //   const
  //added for bio generation

  const handleGenerateBio = async () => {
    setAiLoading(true);
    setAiError("");

    try {
      const skillArray = skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      const res = await axios.post(
        BASE_URL + "/ai/generate-bio",
        {
          skills: skillArray,
          about,
          tone,
        },
        {
          withCredentials: true,
        },
      );

      setAbout(res.data.data.bio);
    } catch (err) {
      setAiError(err.response?.data?.message || "Unable to generate bio");
    } finally {
      setAiLoading(false);
    }
  };

  //end
  return (
    <>
      <div className="flex justify-center my-10">
        <div className="flex justify-center mx-10">
          <div className="card bg-base-300 w-96 shadow-sm">
            <div className="card-body">
              <h2 className="card-title justify-center">Edit profile</h2>
              <div>
                <label className="form-control w-full max-w-xs">
                  <div className="label">
                    <span className="label-text my-2">First Name</span>
                  </div>
                  <input
                    type="text"
                    value={firstName}
                    className="input input-bordered w-full max-w-xs"
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </label>
                <label className="form-control w-full max-w-xs">
                  <div className="label">
                    <span className="label-text my-2">Last Name</span>
                  </div>
                  <input
                    type="text"
                    value={lastName}
                    className="input input-bordered w-full max-w-xs"
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </label>
                <label className="form-control w-full max-w-xs">
                  <div className="label">
                    <span className="label-text my-2">PhotoUrl</span>
                  </div>
                  <input
                    type="text"
                    value={photoUrl}
                    className="input input-bordered w-full max-w-xs"
                    onChange={(e) => setPhotourl(e.target.value)}
                  />
                </label>
                <label className="form-control w-full max-w-xs">
                  <div className="label">
                    <span className="label-text my-2">Age</span>
                  </div>
                  <input
                    type="text"
                    value={age}
                    className="input input-bordered w-full max-w-xs"
                    onChange={(e) => setAge(e.target.value)}
                  />
                </label>
                <label className="form-control w-full max-w-xs">
                  <div className="label">
                    <span className="label-text my-2">Gender</span>
                  </div>
                  <input
                    type="text"
                    value={gender}
                    className="input input-bordered w-full max-w-xs"
                    onChange={(e) => setGender(e.target.value)}
                  />
                </label>

                <label className="form-control w-full">
                  <span className="label-text my-2">Skills</span>

                  <input
                    type="text"
                    value={skills}
                    placeholder="React, Node.js, MongoDB"
                    className="input input-bordered w-full"
                    onChange={(e) => setSkills(e.target.value)}
                  />
                </label>

                <label className="form-control w-full">
                  <span className="label-text my-2">Writing tone</span>

                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="select select-bordered w-full"
                  >
                    <option value="professional">Professional</option>
                    <option value="friendly">Friendly</option>
                    <option value="concise">Concise</option>
                  </select>
                </label>

                <label className="form-control w-full">
                  <span className="label-text my-2">About</span>

                  <textarea
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                    className="textarea textarea-bordered w-full"
                    rows={5}
                    maxLength={1000}
                  />
                </label>

                <button
                  type="button"
                  className="btn btn-secondary w-full my-3"
                  onClick={handleGenerateBio}
                  disabled={aiLoading}
                >
                  {aiLoading ? (
                    <>
                      <span className="loading loading-spinner" />
                      Generating bio...
                    </>
                  ) : (
                    "✨ Generate with AI"
                  )}
                </button>

                {aiError && <p className="text-red-500">{aiError}</p>}

                {/* <label className="form-control w-full max-w-xs">
                  <div className="label">
                    <span className="label-text my-2">About</span>
                  </div>
                  <input
                    type="text"
                    value={about}
                    className="input input-bordered w-full max-w-xs"
                    onChange={(e) => setAbout(e.target.value)}
                  />
                </label> */}
              </div>
              <p className="text-red-500">{error}</p>
              <div className="card-actions justify-center m-2">
                <button className="btn btn-primary" onClick={saveProfile}>
                  Save Profile
                </button>
              </div>
            </div>
          </div>
        </div>
        <UserCard
          user={{
            firstName,
            lastName,
            photoUrl,
            age,
            gender,
            about,
            skills: skills
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean),
          }}
        />
      </div>
      {showToast && (
        <div className="toast toast-top toast-center">
          <div className="alert alert-success">
            <span>Profile saved successfully.</span>
          </div>
        </div>
      )}
    </>
  );
};

export default EditProfile;

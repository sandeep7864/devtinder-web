import React, { useState } from "react";
import UserCard from "./UserCard";
import axios from "axios";
import { BASE_URL } from "../UTILS/constants";
import { useDispatch } from "react-redux";
import { addUser } from "../UTILS/userSlice";
import { clearFeed } from "../UTILS/feedSlice";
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

  const [resume, setResume] = useState(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeError, setResumeError] = useState("");
  const [resumeData, setResumeData] = useState(null);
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
      // console.log("showToast before" + showToast);
      dispatch(clearFeed());
      setShowToast(true);
      // console.log("showToast after" + showToast);
      setTimeout(() => {
        setShowToast(false);
      }, 3000);
    } catch (err) {
      const data = err.response?.data;

      setError(
        typeof data === "string"
          ? data
          : data?.message || "Unable to update profile",
      );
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
  //added for resume analyser by AI

  const handleAnalyzeResume = async () => {
    setResumeError("");
    setResumeData(null);

    if (!resume) {
      setResumeError("Please select a resume");
      return;
    }

    if (resume.size > 5 * 1024 * 1024) {
      setResumeError("Resume must be under 5 MB");
      return;
    }

    setResumeLoading(true);

    try {
      const formData = new FormData();

      formData.append("resume", resume);
      // console.log(formData);
      const res = await axios.post(BASE_URL + "/ai/analyze-resume", formData, {
        withCredentials: true,
      });

      setResumeData(res.data.data);
    } catch (err) {
      setResumeError(err.response?.data?.message || "Unable to analyze resume");
    } finally {
      setResumeLoading(false);
    }
  };

  const applyResumeData = () => {
    if (!resumeData) return;

    if (resumeData.firstName) {
      setFirstName(resumeData.firstName);
    }

    if (resumeData.lastName) {
      setLastName(resumeData.lastName);
    }

    if (resumeData.skills.length > 0) {
      setSkills(resumeData.skills.join(", "));
    }

    if (resumeData.about) {
      setAbout(resumeData.about);
    }

    setResumeData(null);
  };

  //end analyser
  return (
    <>
      <div className="flex justify-center my-10">
        <div className="flex justify-center mx-10">
          <div className="card bg-base-300 w-96 shadow-sm">
            <div className="card-body">
              <h2 className="card-title justify-center">Edit profile</h2>

              <div
                className="border border-base-content/20
                rounded-lg p-4 my-3"
              >
                <h3 className="font-semibold mb-2">AI Resume Analyzer</h3>

                <p className="text-sm opacity-70 mb-3">
                  Upload a PDF resume to extract your technical skills and
                  profile information. Maximum size: 5 MB.
                </p>

                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="file-input file-input-bordered w-full"
                  disabled={resumeLoading}
                  onChange={(e) => {
                    setResume(e.target.files?.[0] || null);
                    setResumeData(null);
                    setResumeError("");
                  }}
                />

                <p className="text-xs opacity-70 my-2">
                  By analyzing this resume, you agree to send its contents to
                  Google Gemini for processing.
                </p>

                <button
                  type="button"
                  className="btn btn-secondary w-full mt-3"
                  onClick={handleAnalyzeResume}
                  disabled={!resume || resumeLoading || aiLoading}
                >
                  {resumeLoading ? (
                    <>
                      <span className="loading loading-spinner" />
                      Analyzing resume...
                    </>
                  ) : (
                    "✨ Analyze Resume"
                  )}
                </button>

                {resumeError && (
                  <p className="text-red-500 mt-2">{resumeError}</p>
                )}

                {resumeData && (
                  <div className="bg-base-200 rounded-lg p-3 mt-4">
                    <h4 className="font-bold">Extracted profile</h4>

                    <p>
                      {resumeData.firstName} {resumeData.lastName}
                    </p>

                    <p>{resumeData.role || "Role not specified"}</p>

                    <p>
                      Experience:{" "}
                      {resumeData.experienceYears === null
                        ? "Not specified"
                        : `${resumeData.experienceYears} years`}
                    </p>

                    <div className="flex flex-wrap gap-2 my-3">
                      {resumeData.skills.map((skill, index) => (
                        <span key={index} className="badge badge-outline">
                          {skill}
                        </span>
                      ))}
                    </div>

                    <p className="text-sm my-3">{resumeData.about}</p>

                    <button
                      type="button"
                      className="btn btn-primary w-full"
                      onClick={applyResumeData}
                    >
                      Apply to Profile
                    </button>

                    <button
                      type="button"
                      className="btn btn-ghost w-full mt-2"
                      onClick={() => setResumeData(null)}
                    >
                      Discard
                    </button>
                  </div>
                )}
              </div>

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
                  disabled={aiLoading || resumeLoading}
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
          isPreview={true}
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

import { useState, useRef } from "react";
import UserCard from "./UserCard";
import axios from "axios";
import { BASE_URL } from "../UTILS/constants";
import { useDispatch } from "react-redux";
import { addUser } from "../UTILS/userSlice";
import { clearFeed } from "../UTILS/feedSlice";

const EditProfile = ({ user }) => {
  const dispatch = useDispatch();

  // Profile state

  const [firstName, setFirstName] = useState(user.firstName || "");
  const [lastName, setLastName] = useState(user.lastName || "");
  const [photoUrl, setPhotoUrl] = useState(user.photoUrl || "");
  const [age, setAge] = useState(user.age ?? "");
  const [gender, setGender] = useState(user.gender || "");
  const [about, setAbout] = useState(user.about || "");
  const [skills, setSkills] = useState((user.skills || []).join(", "));

  // UI state

  const [activeTab, setActiveTab] = useState("edit");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // AI bio generator state

  const [tone, setTone] = useState("professional");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  // Resume analyzer state

  const [resume, setResume] = useState(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeError, setResumeError] = useState("");
  const [resumeData, setResumeData] = useState(null);

  const operationLock = useRef(false);

  const busy = saving || aiLoading || resumeLoading;

  const skillArray = [
    ...new Set(
      skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    ),
  ];

  const getErrorMessage = (err, fallback) => {
    const data = err.response?.data;

    return typeof data === "string" ? data : data?.message || fallback;
  };

  // Save profile

  const saveProfile = async (event) => {
    event.preventDefault();

    if (operationLock.current) return;

    setError("");
    setSuccess("");

    if (firstName.trim().length < 4) {
      setError("First name must contain at least 4 characters.");
      return;
    }

    if (age !== "" && (!Number.isInteger(Number(age)) || Number(age) < 18)) {
      setError("Please enter a valid age of at least 18.");
      return;
    }

    if (
      skillArray.length > 20 ||
      skillArray.some((skill) => skill.length > 50)
    ) {
      setError(
        "Add up to 20 skills, with a maximum of 50 characters per skill.",
      );
      return;
    }

    operationLock.current = true;
    setSaving(true);

    try {
      const payload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        about: about.trim(),
        skills: skillArray,
        ...(photoUrl.trim() && {
          photoUrl: photoUrl.trim(),
        }),
        ...(age !== "" && {
          age: Number(age),
        }),
        ...(gender && {
          gender,
        }),
      };

      const res = await axios.patch(BASE_URL + "/profile/edit", payload, {
        withCredentials: true,
        timeout: 60000,
      });

      if (!res.data?.data?._id) {
        throw new Error("Invalid profile response");
      }

      dispatch(addUser(res.data.data));
      dispatch(clearFeed());

      setSuccess("Your profile has been saved successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update your profile."));
    } finally {
      operationLock.current = false;
      setSaving(false);
    }
  };

  // Generate AI biography

  const handleGenerateBio = async () => {
    if (operationLock.current) return;

    setAiError("");
    setSuccess("");

    if (!skillArray.length && !about.trim()) {
      setAiError(
        "Please enter your technical skills or an existing biography.",
      );
      return;
    }

    if (
      skillArray.length > 20 ||
      skillArray.some((skill) => skill.length > 50)
    ) {
      setAiError(
        "Add up to 20 skills, with a maximum of 50 characters per skill.",
      );
      return;
    }

    operationLock.current = true;
    setAiLoading(true);

    try {
      const res = await axios.post(
        BASE_URL + "/ai/generate-bio",
        {
          skills: skillArray,
          about,
          tone,
        },
        {
          withCredentials: true,
          timeout: 60000,
        },
      );

      const generatedBio = res.data?.data?.bio;

      if (
        typeof generatedBio !== "string" ||
        !generatedBio.trim() ||
        generatedBio.length > 1000
      ) {
        throw new Error("Invalid AI biography");
      }

      setAbout(generatedBio);
    } catch (err) {
      setAiError(getErrorMessage(err, "Unable to generate your biography."));
    } finally {
      operationLock.current = false;
      setAiLoading(false);
    }
  };

  // Analyze PDF resume

  const handleAnalyzeResume = async () => {
    if (operationLock.current) return;

    setResumeError("");
    setResumeData(null);

    if (!resume) {
      setResumeError("Please select a PDF resume.");
      return;
    }

    if (!resume.name.toLowerCase().endsWith(".pdf")) {
      setResumeError("Only PDF resumes are supported.");
      return;
    }

    if (resume.size === 0) {
      setResumeError("The selected file is empty.");
      return;
    }

    if (resume.size > 5 * 1024 * 1024) {
      setResumeError("Resume must not exceed 5 MB.");
      return;
    }

    operationLock.current = true;
    setResumeLoading(true);

    try {
      const formData = new FormData();

      formData.append("resume", resume);

      const res = await axios.post(BASE_URL + "/ai/analyze-resume", formData, {
        withCredentials: true,
        timeout: 90000,
      });

      if (!res.data?.data || !Array.isArray(res.data.data.skills)) {
        throw new Error("Invalid resume analysis response");
      }

      setResumeData(res.data.data);
    } catch (err) {
      setResumeError(getErrorMessage(err, "Unable to analyze your resume."));
    } finally {
      operationLock.current = false;
      setResumeLoading(false);
    }
  };

  // Apply extracted resume information

  const applyResumeData = () => {
    if (!resumeData || operationLock.current) return;

    if (resumeData.firstName) {
      setFirstName(resumeData.firstName);
    }

    if (resumeData.lastName) {
      setLastName(resumeData.lastName);
    }

    if (Array.isArray(resumeData.skills) && resumeData.skills.length > 0) {
      setSkills(resumeData.skills.join(", "));
    }

    if (resumeData.about) {
      setAbout(resumeData.about);
    }

    setResumeData(null);
    setSuccess("");
    setError("");
    setActiveTab("edit");
  };

  // Live profile preview

  const previewUser = {
    firstName,
    lastName,
    photoUrl,
    age,
    gender,
    about,
    skills: skillArray,
  };

  return (
    <div className="w-full min-w-0">
      {/* Mobile navigation */}

      <div className="grid grid-cols-3 gap-1 bg-base-300 rounded-xl p-2 mb-6 lg:hidden">
        {[
          ["edit", "Edit Profile"],
          ["resume", "AI Resume"],
          ["preview", "Preview"],
        ].map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            aria-pressed={activeTab === tab}
            className={`btn btn-sm px-1 text-xs sm:text-sm ${
              activeTab === tab ? "btn-primary" : "btn-ghost"
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Responsive dashboard */}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        {/* Profile editor */}

        <section
          className={`lg:col-span-3 min-w-0 ${
            activeTab === "edit" ? "block" : "hidden"
          } lg:block`}
        >
          <form onSubmit={saveProfile} className="flex flex-col gap-6">
            {/* Personal information */}

            <div className="bg-base-200 border border-base-content/10 rounded-2xl p-4 sm:p-6 shadow-sm">
              <h2 className="text-xl font-bold">Personal Information</h2>

              <p className="text-sm opacity-70 mt-1 mb-6">
                Update your basic profile details.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* First name */}

                <label className="flex flex-col gap-2 min-w-0">
                  <span className="text-sm font-medium">First Name</span>

                  <input
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    minLength={4}
                    maxLength={50}
                    required
                    disabled={busy}
                    className="input input-bordered w-full h-12 text-base"
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </label>

                {/* Last name */}

                <label className="flex flex-col gap-2 min-w-0">
                  <span className="text-sm font-medium">Last Name</span>

                  <input
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    maxLength={50}
                    disabled={busy}
                    className="input input-bordered w-full h-12 text-base"
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </label>

                {/* Photo URL */}

                <label className="flex flex-col gap-2 min-w-0 sm:col-span-2">
                  <span className="text-sm font-medium">Profile Photo URL</span>

                  <input
                    type="url"
                    value={photoUrl}
                    placeholder="https://example.com/photo.jpg"
                    disabled={busy}
                    className="input input-bordered w-full h-12 text-base"
                    onChange={(e) => setPhotoUrl(e.target.value)}
                  />

                  <span className="text-xs opacity-60">
                    Use a professional profile photograph.
                  </span>
                </label>

                {/* Age */}

                <label className="flex flex-col gap-2 min-w-0">
                  <span className="text-sm font-medium">Age</span>

                  <input
                    type="number"
                    min={18}
                    step={1}
                    value={age}
                    placeholder="Enter age"
                    disabled={busy}
                    className="input input-bordered w-full h-12 text-base"
                    onChange={(e) => setAge(e.target.value)}
                  />
                </label>

                {/* Gender */}

                <label className="flex flex-col gap-2 min-w-0">
                  <span className="text-sm font-medium">Gender</span>

                  <select
                    value={gender}
                    disabled={busy}
                    className="select select-bordered w-full h-12 text-base"
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="">Select gender</option>

                    <option value="male">Male</option>

                    <option value="female">Female</option>

                    <option value="others">Others</option>
                  </select>
                </label>
              </div>
            </div>

            {/* Technical skills */}

            <div className="bg-base-200 border border-base-content/10 rounded-2xl p-4 sm:p-6 shadow-sm">
              <h2 className="text-xl font-bold">Technical Skills</h2>

              <p className="text-sm opacity-70 mt-1 mb-5">
                Your skills help our AI recommendation engine discover relevant
                developers.
              </p>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium">Add your skills</span>

                <textarea
                  value={skills}
                  placeholder="React, Node.js, MongoDB, JavaScript"
                  rows={3}
                  maxLength={1100}
                  disabled={busy}
                  className="textarea textarea-bordered w-full text-base resize-y"
                  onChange={(e) => setSkills(e.target.value)}
                />
              </label>

              <div className="flex justify-between gap-3 mt-2">
                <p className="text-xs opacity-60">
                  Separate each skill with a comma.
                </p>

                <p
                  className={`text-xs ${
                    skillArray.length > 20 ? "text-error" : "opacity-60"
                  }`}
                >
                  {skillArray.length}/20 skills
                </p>
              </div>

              {skillArray.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {skillArray.map((skill) => (
                    <span
                      key={skill}
                      className="badge badge-primary badge-outline h-auto min-h-7 py-1 whitespace-normal break-all"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* AI bio generator */}

            <div className="bg-base-200 border border-base-content/10 rounded-2xl p-4 sm:p-6 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold">Professional Bio</h2>

                <span className="badge badge-primary badge-outline">
                  AI Powered
                </span>
              </div>

              <p className="text-sm opacity-70 mt-2 mb-5">
                Write your professional introduction or generate one using AI.
              </p>

              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium">About You</span>

                <textarea
                  value={about}
                  rows={6}
                  maxLength={1000}
                  disabled={busy}
                  placeholder="Describe your experience, expertise and professional interests..."
                  className="textarea textarea-bordered w-full text-base leading-relaxed resize-y"
                  onChange={(e) => setAbout(e.target.value)}
                />
              </label>

              <p className="text-xs opacity-60 text-right mt-2">
                {about.length}/1000 characters
              </p>

              <div className="bg-base-300 rounded-xl p-4 mt-5">
                <h3 className="font-semibold mb-3">✨ AI Bio Generator</h3>

                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium">Writing Tone</span>

                  <select
                    value={tone}
                    disabled={busy}
                    className="select select-bordered w-full h-12 text-base"
                    onChange={(e) => setTone(e.target.value)}
                  >
                    <option value="professional">Professional</option>

                    <option value="friendly">Friendly</option>

                    <option value="concise">Concise</option>
                  </select>
                </label>

                <button
                  type="button"
                  className="btn btn-primary btn-outline w-full h-12 mt-4"
                  disabled={busy}
                  onClick={handleGenerateBio}
                >
                  {aiLoading && (
                    <span className="loading loading-spinner loading-sm" />
                  )}

                  {aiLoading
                    ? "Generating biography..."
                    : "✨ Generate Bio with AI"}
                </button>

                <p className="text-xs opacity-60 mt-3">
                  Your skills and existing biography are sent to Gemini for
                  processing. Review generated content before saving.
                </p>

                {aiError && (
                  <p
                    role="alert"
                    className="text-error text-sm mt-3 wrap-break-word"
                  >
                    {aiError}
                  </p>
                )}
              </div>
            </div>

            {/* Save profile section */}

            <div className="bg-base-200 border border-base-content/10 rounded-2xl p-4 sm:p-6">
              {error && (
                <div role="alert" className="alert alert-error mb-4 text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div role="status" className="alert alert-success mb-4 text-sm">
                  {success}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary w-full h-12 text-base"
                disabled={busy}
              >
                {saving && (
                  <span className="loading loading-spinner loading-sm" />
                )}

                {saving ? "Saving profile..." : "✓ Save Profile"}
              </button>

              <p className="text-xs opacity-60 text-center mt-3">
                Saving your profile helps keep your developer recommendations up
                to date.
              </p>
            </div>
          </form>
        </section>

        {/* Right-side dashboard */}

        <aside className="lg:col-span-2 min-w-0 flex flex-col gap-6">
          {/* AI resume analyzer */}

          <section
            className={`bg-base-200 border border-base-content/10 rounded-2xl p-4 sm:p-6 shadow-sm ${
              activeTab === "resume" ? "block" : "hidden"
            } lg:block`}
          >
            <span className="badge badge-primary badge-outline mb-3">
              Intelligent Document Processing
            </span>

            <h2 className="text-xl font-bold">✨ AI Resume Analyzer</h2>

            <p className="text-sm opacity-70 mt-2 mb-5">
              Automatically extract your technical skills, experience and
              professional information from your resume.
            </p>

            {/* Upload area */}

            <div className="border-2 border-dashed border-primary/30 bg-base-300 rounded-xl p-4 text-center">
              <div className="text-4xl mb-3">📄</div>

              <h3 className="font-semibold">Upload Your Resume</h3>

              <p className="text-xs opacity-60 mt-2 mb-4">
                PDF format · Maximum 5 MB
              </p>

              <input
                type="file"
                accept="application/pdf,.pdf"
                aria-label="Upload PDF resume"
                className="file-input file-input-bordered w-full max-w-full text-sm"
                disabled={busy}
                onChange={(e) => {
                  setResume(e.target.files?.[0] || null);
                  setResumeData(null);
                  setResumeError("");
                }}
              />

              {resume && (
                <div className="bg-base-200 rounded-lg p-3 mt-4 text-left">
                  <p className="text-sm font-medium break-all">{resume.name}</p>

                  <p className="text-xs opacity-60 mt-1">
                    {(resume.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              )}
            </div>

            {/* Resume privacy disclosure */}

            <p className="text-xs opacity-70 leading-relaxed mt-4">
              By selecting Analyze Resume, you agree to send your PDF contents
              to Google Gemini for processing. Avoid uploading documents
              containing unnecessary sensitive personal information.
            </p>

            <button
              type="button"
              className="btn btn-primary w-full h-12 mt-4"
              disabled={!resume || busy}
              onClick={handleAnalyzeResume}
            >
              {resumeLoading && (
                <span className="loading loading-spinner loading-sm" />
              )}

              {resumeLoading ? "Analyzing resume..." : "✨ Analyze Resume"}
            </button>

            {/* Resume errors */}

            {resumeError && (
              <div
                role="alert"
                className="alert alert-error text-sm mt-4 wrap-break-word"
              >
                {resumeError}
              </div>
            )}

            {/* Extracted resume information */}

            {resumeData && (
              <div className="bg-base-300 rounded-xl p-4 mt-5 space-y-4">
                <div>
                  <span className="badge badge-success badge-outline mb-3">
                    Analysis Completed
                  </span>

                  <h3 className="text-lg font-bold">Extracted Profile</h3>

                  <p className="text-xs opacity-60 mt-1">
                    Review the extracted information before applying it to your
                    profile.
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs opacity-60">Developer Name</p>

                    <p className="font-semibold wrap-break-word">
                      {[resumeData.firstName, resumeData.lastName]
                        .filter(Boolean)
                        .join(" ") || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs opacity-60">Professional Role</p>

                    <p className="text-sm font-medium wrap-break-word">
                      {resumeData.role || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs opacity-60">Experience</p>

                    <p className="text-sm font-medium">
                      {resumeData.experienceYears == null
                        ? "Not specified"
                        : `${resumeData.experienceYears} years`}
                    </p>
                  </div>
                </div>

                <div className="divider my-1" />

                {/* Extracted skills */}

                <div>
                  <h4 className="text-sm font-semibold mb-3">
                    Extracted Skills
                  </h4>

                  <div className="flex flex-wrap gap-2">
                    {resumeData.skills.length > 0 ? (
                      resumeData.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="badge badge-primary badge-outline h-auto py-1 whitespace-normal break-all"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p className="text-xs opacity-60">No skills extracted.</p>
                    )}
                  </div>
                </div>

                {/* Extracted biography */}

                <div>
                  <h4 className="text-sm font-semibold mb-2">
                    Professional Summary
                  </h4>

                  <p className="text-sm leading-relaxed opacity-80 wrap-break-word">
                    {resumeData.about || "No summary extracted."}
                  </p>
                </div>

                {/* Resume actions */}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
                  <button
                    type="button"
                    className="btn btn-primary w-full"
                    disabled={busy}
                    onClick={applyResumeData}
                  >
                    Apply to Profile
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline w-full"
                    disabled={busy}
                    onClick={() => setResumeData(null)}
                  >
                    Discard
                  </button>
                </div>

                <p className="text-xs text-warning">
                  Applying information updates your form only. Select Save
                  Profile to persist your changes.
                </p>
              </div>
            )}
          </section>

          {/* Live profile preview */}

          <section
            className={`bg-base-200 border border-base-content/10 rounded-2xl p-4 sm:p-6 shadow-sm ${
              activeTab === "preview" ? "block" : "hidden"
            } lg:block`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold">Live Profile Preview</h2>

              <span className="badge badge-success badge-outline">Live</span>
            </div>

            <p className="text-sm opacity-70 mt-2 mb-5">
              See how your profile will appear to other developers in the
              network.
            </p>

            <div className="flex justify-center min-w-0">
              <UserCard isPreview={true} user={previewUser} />
            </div>

            <button
              type="button"
              className="btn btn-outline w-full mt-5 lg:hidden"
              onClick={() => setActiveTab("edit")}
            >
              Continue Editing
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default EditProfile;

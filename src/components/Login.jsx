import axios from "axios";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { addUser } from "../UTILS/userSlice";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../UTILS/constants";

const Login = () => {
  const [emailid, setEmailid] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isLoginForm, setIsLoginForm] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!emailid.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }

    if (!isLoginForm && !firstName.trim()) {
      setError("First name is required.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isLoginForm ? "/login" : "/signup";

      const payload = isLoginForm
        ? {
            emailid: emailid.trim(),
            password,
          }
        : {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            emailid: emailid.trim(),
            password,
          };

      const res = await axios.post(BASE_URL + endpoint, payload, {
        withCredentials: true,
        timeout: 15000,
      });

      dispatch(addUser(isLoginForm ? res.data : res.data.data));

      navigate(isLoginForm ? "/" : "/profile", { replace: true });
    } catch (err) {
      const data = err.response?.data;

      setError(
        typeof data === "string"
          ? data
          : data?.message ||
              "Unable to complete your request. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleForm = () => {
    setIsLoginForm((value) => !value);
    setError("");
    setPassword("");
    setShowPassword(false);
  };

  return (
    <div className="w-full px-4 py-8 sm:px-6 sm:py-12 lg:py-20">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16">
        {/* Application introduction */}

        <section className="text-center lg:text-left">
          <span className="badge badge-primary badge-outline mb-4">
            AI-Powered Networking
          </span>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
            Connect. Collaborate.
            <span className="block text-primary">Build smarter.</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base lg:text-lg opacity-70 max-w-lg mx-auto lg:mx-0">
            Discover the right developers, build meaningful connections and
            unlock smarter collaboration with AI.
          </p>

          {/* Feature list visible on laptops */}

          <div className="hidden lg:grid gap-4 mt-8">
            {[
              ["🤝", "Intelligent Developer Matching"],
              ["📄", "AI-Powered Resume Analysis"],
              ["🔍", "Semantic Developer Search"],
              ["🤖", "Agentic AI Assistant"],
              ["⚡", "MCP-Powered Tool Integration"],
            ].map(([icon, title]) => (
              <div key={title} className="flex items-center gap-3">
                <span className="text-xl">{icon}</span>

                <span className="font-medium">{title}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Login and signup card */}

        <section className="card bg-base-300 w-full max-w-md mx-auto shadow-xl border border-base-content/10">
          <div className="card-body p-5 sm:p-8 gap-4">
            <div className="text-center mb-2">
              <h2 className="text-2xl sm:text-3xl font-bold">
                {isLoginForm ? "Welcome back" : "Create your account"}
              </h2>

              <p className="text-sm opacity-70 mt-2">
                {isLoginForm
                  ? "Sign in to your developer network"
                  : "Start your journey with DevConnect AI"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {!isLoginForm && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-2 min-w-0">
                    <span className="text-sm font-medium">First name</span>

                    <input
                      type="text"
                      autoComplete="given-name"
                      className="input input-bordered w-full"
                      placeholder="First name"
                      value={firstName}
                      required
                      disabled={loading}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </label>

                  <label className="flex flex-col gap-2 min-w-0">
                    <span className="text-sm font-medium">Last name</span>

                    <input
                      type="text"
                      autoComplete="family-name"
                      className="input input-bordered w-full"
                      placeholder="Last name"
                      value={lastName}
                      disabled={loading}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </label>
                </div>
              )}

              {/* Email */}

              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium">Email address</span>

                <input
                  type="email"
                  autoComplete="email"
                  className="input input-bordered w-full h-12 text-base"
                  placeholder="you@example.com"
                  value={emailid}
                  required
                  disabled={loading}
                  onChange={(e) => setEmailid(e.target.value)}
                />
              </label>

              {/* Password */}

              <div className="flex flex-col gap-2">
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      isLoginForm ? "current-password" : "new-password"
                    }
                    className="input input-bordered w-full h-12 pr-20 text-base"
                    placeholder="Enter your password"
                    value={password}
                    required
                    disabled={loading}
                    onChange={(e) => setPassword(e.target.value)}
                  />

                  <button
                    type="button"
                    className="absolute right-2 top-1/2 -translate-y-1/2 btn btn-ghost btn-sm"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((value) => !value)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Error message */}

              {error && (
                <div
                  role="alert"
                  className="alert alert-error text-sm wrap-break-word"
                >
                  {error}
                </div>
              )}

              {/* Submit button */}

              <button
                type="submit"
                className="btn btn-primary w-full h-12 text-base"
                disabled={loading}
              >
                {loading && (
                  <span className="loading loading-spinner loading-sm" />
                )}

                {loading
                  ? "Please wait..."
                  : isLoginForm
                    ? "Sign in"
                    : "Create account"}
              </button>
            </form>

            <div className="divider my-1" />

            <div className="text-center text-sm">
              {isLoginForm
                ? "New to DevConnect AI?"
                : "Already have an account?"}

              <button
                type="button"
                className="btn btn-link text-primary px-2"
                disabled={loading}
                onClick={toggleForm}
              >
                {isLoginForm ? "Create account" : "Sign in"}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Login;

import { useEffect, useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";

import { Outlet, Navigate, useLocation } from "react-router-dom";

import axios from "axios";

import { BASE_URL } from "../UTILS/constants";

import { useDispatch, useSelector } from "react-redux";

import { addUser, removeUser } from "../UTILS/userSlice";

import { clearFeed } from "../UTILS/feedSlice";

const Body = () => {
  const dispatch = useDispatch();
  const location = useLocation();

  const userData = useSelector((store) => store.user);

  const [authLoading, setAuthLoading] = useState(true);

  const [authError, setAuthError] = useState("");

  const [retryVersion, setRetryVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchUser = async () => {
      setAuthLoading(true);
      setAuthError("");

      try {
        const res = await axios.get(BASE_URL + "/profile/view", {
          withCredentials: true,
          signal: controller.signal,
          timeout: 10000,
        });

        if (!controller.signal.aborted) {
          dispatch(addUser(res.data));
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        dispatch(removeUser());
        dispatch(clearFeed());

        if (err.response?.status !== 401) {
          setAuthError("Unable to connect to the server. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setAuthLoading(false);
        }
      }
    };

    fetchUser();

    return () => controller.abort();
  }, [dispatch, retryVersion]);

  const isLoginPage = location.pathname === "/login";

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {authLoading ? (
          <div className="flex flex-col items-center my-20 gap-4">
            <span
              className="loading loading-spinner loading-lg"
              role="status"
              aria-label="Checking session"
            />

            <p>Checking your session...</p>
          </div>
        ) : authError && !isLoginPage ? (
          <div className="flex flex-col items-center my-20 gap-4">
            <p className="text-error">{authError}</p>

            <button
              className="btn btn-primary"
              onClick={() => setRetryVersion((value) => value + 1)}
            >
              Retry
            </button>
          </div>
        ) : !userData && !isLoginPage ? (
          <Navigate to="/login" replace />
        ) : userData && isLoginPage ? (
          <Navigate to="/" replace />
        ) : (
          <Outlet />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Body;

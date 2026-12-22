import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import axios from "axios";

import UserCard from "./UserCard";
import feedReducer from "../UTILS/feedSlice";

vi.mock("axios");

const developer = {
  _id: "developer-1",
  firstName: "Ramesh",
  lastName: "Kumar",
  skills: ["React", "Node.js"],
  about: "MERN developer",
  similarityScore: 0.945,
};

const renderCard = (props = {}) => {
  const store = configureStore({
    reducer: {
      feed: feedReducer,
    },
    preloadedState: {
      feed: [developer],
    },
  });

  render(
    <Provider store={store}>
      <UserCard user={developer} {...props} />
    </Provider>,
  );

  return store;
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("UserCard", () => {
  it("displays AI similarity", () => {
    renderCard();

    expect(screen.getByText("94.5%")).toBeInTheDocument();
  });

  it("hides AI score and actions in preview", () => {
    renderCard({ isPreview: true });

    expect(screen.queryByText("94.5%")).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Interested",
      }),
    ).not.toBeInTheDocument();
  });

  it("removes developer after successful request", async () => {
    axios.post.mockResolvedValue({ data: {} });

    const store = renderCard();

    await userEvent.click(
      screen.getByRole("button", {
        name: "Interested",
      }),
    );

    expect(axios.post).toHaveBeenCalledTimes(1);

    expect(store.getState().feed).toEqual([]);
  });

  it("preserves developer when request fails", async () => {
    axios.post.mockRejectedValue({
      response: {
        data: {
          message: "Request failed",
        },
      },
    });

    const store = renderCard();

    await userEvent.click(
      screen.getByRole("button", {
        name: "Ignore",
      }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Request failed",
    );

    expect(store.getState().feed).toEqual([developer]);
  });
});

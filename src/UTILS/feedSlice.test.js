import { describe, it, expect } from "vitest";

import reducer, { addFeed, removeUserFromFeed, clearFeed } from "./feedSlice";

describe("feedSlice", () => {
  const users = [
    { _id: "1", firstName: "Ramesh" },
    { _id: "2", firstName: "Mohit" },
  ];

  it("initializes feed as null", () => {
    expect(reducer(undefined, { type: "unknown" })).toBeNull();
  });

  it("stores recommendations", () => {
    expect(reducer(null, addFeed(users))).toEqual(users);
  });

  it("removes a processed developer", () => {
    expect(reducer(users, removeUserFromFeed("1"))).toEqual([users[1]]);
  });

  it("clears stale recommendations", () => {
    expect(reducer(users, clearFeed())).toBeNull();
  });

  it("handles removal from uninitialized feed", () => {
    expect(reducer(null, removeUserFromFeed("1"))).toBeNull();
  });
});

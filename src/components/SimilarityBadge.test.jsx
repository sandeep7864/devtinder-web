import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import SimilarityBadge from "./SimilarityBadge";

describe("SimilarityBadge", () => {
  it("displays positive similarity", () => {
    render(<SimilarityBadge score={0.945} />);

    expect(screen.getByText("94.5%")).toBeInTheDocument();
  });

  it("displays zero as a valid score", () => {
    render(<SimilarityBadge score={0} />);

    expect(screen.getByText("0.0%")).toBeInTheDocument();
  });

  it("displays negative similarity correctly", () => {
    render(<SimilarityBadge score={-0.25} />);

    expect(screen.getByText("-25.0%")).toBeInTheDocument();

    expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0");
  });

  it("handles missing embeddings", () => {
    render(<SimilarityBadge score={null} />);

    expect(screen.getByText("Similarity unavailable")).toBeInTheDocument();
  });

  it("rejects non-finite scores", () => {
    render(<SimilarityBadge score={NaN} />);

    expect(screen.getByText("Similarity unavailable")).toBeInTheDocument();
  });

  it("rejects scores outside cosine range", () => {
    render(<SimilarityBadge score={1.5} />);

    expect(screen.getByText("Similarity unavailable")).toBeInTheDocument();
  });

  it("renders nothing for undefined scores", () => {
    const { container } = render(<SimilarityBadge />);

    expect(container).toBeEmptyDOMElement();
  });

  it("explains that similarity is not probability", () => {
    render(<SimilarityBadge score={0.9} />);

    expect(screen.getByText(/not a match probability/i)).toBeInTheDocument();
  });
});

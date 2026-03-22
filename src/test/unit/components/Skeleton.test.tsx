import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PostCardSkeleton, PostGridSkeleton, Spinner, PageLoader } from "@/components/Skeleton";

describe("PostCardSkeleton", () => {
  it("renders without crashing", () => {
    const { container } = render(<PostCardSkeleton />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it("has shimmer animation elements", () => {
    const { container } = render(<PostCardSkeleton />);
    const shimmerElements = container.querySelectorAll(".animate-shimmer");
    expect(shimmerElements.length).toBeGreaterThan(0);
  });
});

describe("PostGridSkeleton", () => {
  it("renders default 6 skeleton cards", () => {
    const { container } = render(<PostGridSkeleton />);
    const cards = container.querySelectorAll(".card");
    expect(cards).toHaveLength(6);
  });

  it("renders custom count of skeleton cards", () => {
    const { container } = render(<PostGridSkeleton count={3} />);
    const cards = container.querySelectorAll(".card");
    expect(cards).toHaveLength(3);
  });

  it("renders in a grid layout", () => {
    const { container } = render(<PostGridSkeleton />);
    expect(container.firstChild).toHaveClass("grid");
  });
});

describe("Spinner", () => {
  it("renders with default md size", () => {
    const { container } = render(<Spinner />);
    const spinner = container.firstChild as HTMLElement;
    expect(spinner).toHaveClass("w-6", "h-6");
  });

  it("renders with sm size", () => {
    const { container } = render(<Spinner size="sm" />);
    const spinner = container.firstChild as HTMLElement;
    expect(spinner).toHaveClass("w-4", "h-4");
  });

  it("renders with lg size", () => {
    const { container } = render(<Spinner size="lg" />);
    const spinner = container.firstChild as HTMLElement;
    expect(spinner).toHaveClass("w-10", "h-10");
  });

  it("has spin animation", () => {
    const { container } = render(<Spinner />);
    expect(container.firstChild).toHaveClass("animate-spin");
  });
});

describe("PageLoader", () => {
  it("renders Loading text", () => {
    render(<PageLoader />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("renders a large spinner", () => {
    const { container } = render(<PageLoader />);
    const spinner = container.querySelector(".w-10.h-10");
    expect(spinner).toBeInTheDocument();
  });
});

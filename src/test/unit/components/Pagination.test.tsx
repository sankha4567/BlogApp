import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Pagination from "@/components/Pagination";

const buildHref = (page: number) => `/feed?page=${page}`;

describe("Pagination", () => {
  it("returns null when totalPages is 1", () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={1} buildHref={buildHref} />
    );
    expect(container.innerHTML).toBe("");
  });

  it("returns null when totalPages is 0", () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={0} buildHref={buildHref} />
    );
    expect(container.innerHTML).toBe("");
  });

  it("renders Previous link when on page 2", () => {
    render(<Pagination currentPage={2} totalPages={5} buildHref={buildHref} />);
    const prevLink = screen.getByText("Previous");
    expect(prevLink.closest("a")).toHaveAttribute("href", "/feed?page=1");
  });

  it("does not render Previous on page 1", () => {
    render(<Pagination currentPage={1} totalPages={5} buildHref={buildHref} />);
    expect(screen.queryByText("Previous")).not.toBeInTheDocument();
  });

  it("renders Next link when not on last page", () => {
    render(<Pagination currentPage={1} totalPages={5} buildHref={buildHref} />);
    const nextLink = screen.getByText("Next");
    expect(nextLink.closest("a")).toHaveAttribute("href", "/feed?page=2");
  });

  it("does not render Next on last page", () => {
    render(<Pagination currentPage={5} totalPages={5} buildHref={buildHref} />);
    expect(screen.queryByText("Next")).not.toBeInTheDocument();
  });

  it("renders page number links when showPageNumbers is true", () => {
    render(<Pagination currentPage={1} totalPages={3} buildHref={buildHref} />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("shows 'Page X of Y' when showPageNumbers is false", () => {
    render(
      <Pagination currentPage={2} totalPages={5} buildHref={buildHref} showPageNumbers={false} />
    );
    expect(screen.getByText("Page 2 of 5")).toBeInTheDocument();
    expect(screen.queryByText("1")).not.toBeInTheDocument();
  });

  it("builds correct href for page links", () => {
    const customBuildHref = vi.fn((page: number) => `/search?page=${page}`);
    render(<Pagination currentPage={2} totalPages={5} buildHref={customBuildHref} />);

    // Previous should link to page 1
    expect(screen.getByText("Previous").closest("a")).toHaveAttribute("href", "/search?page=1");
    // Next should link to page 3
    expect(screen.getByText("Next").closest("a")).toHaveAttribute("href", "/search?page=3");
  });

  it("renders both Previous and Next on middle pages", () => {
    render(<Pagination currentPage={3} totalPages={5} buildHref={buildHref} />);
    expect(screen.getByText("Previous")).toBeInTheDocument();
    expect(screen.getByText("Next")).toBeInTheDocument();
  });
});

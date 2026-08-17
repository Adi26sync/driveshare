import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StateBoundary } from "@/components/ui";

const CHILD = <p>Real content</p>;

describe("StateBoundary", () => {
  it("renders children only on success", () => {
    render(<StateBoundary state="success">{CHILD}</StateBoundary>);
    expect(screen.getByText("Real content")).toBeInTheDocument();
  });

  it("renders children plus a notice on partial", () => {
    render(
      <StateBoundary state="partial" partialNotice="Cached data">
        {CHILD}
      </StateBoundary>,
    );
    expect(screen.getByText("Real content")).toBeInTheDocument();
    expect(screen.getByText("Cached data")).toBeInTheDocument();
  });

  it("hides children on non-success states", () => {
    render(<StateBoundary state="permissionDenied">{CHILD}</StateBoundary>);
    expect(screen.queryByText("Real content")).not.toBeInTheDocument();
    expect(screen.getByText(/don't have access/i)).toBeInTheDocument();
  });

  it("shows a working retry only for serverError/offline", async () => {
    const onRetry = vi.fn();
    render(<StateBoundary state="serverError" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("exposes a live busy region while loading", () => {
    render(<StateBoundary state="loading" />);
    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
  });
});

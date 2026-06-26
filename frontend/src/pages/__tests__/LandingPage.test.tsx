import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { LandingPage } from "../../pages/LandingPage";

describe("LandingPage", () => {
  it("renders hero section", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(screen.getByText("Blog Platform")).toBeDefined();
    expect(screen.getByText("Start Reading")).toBeDefined();
    expect(screen.getByText("Get Started")).toBeDefined();
  });
});
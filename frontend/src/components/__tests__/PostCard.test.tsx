import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { PostCard } from "../PostCard";
import type { Post } from "@/types";

const mockPost: Post = {
  id: "1",
  title: "Test Post",
  content: "This is a test post content that is long enough to be truncated.",
  authorId: "user1",
  authorName: "Alice",
  createdAt: "2025-01-15T12:00:00Z",
  updatedAt: "2025-01-15T12:00:00Z",
};

describe("PostCard", () => {
  it("renders title and author", () => {
    render(
      <MemoryRouter>
        <PostCard post={mockPost} />
      </MemoryRouter>,
    );
    expect(screen.getByText("Test Post")).toBeDefined();
    expect(screen.getByText(/Alice/)).toBeDefined();
  });

  it("shows edit button when showEdit is true", () => {
    render(
      <MemoryRouter>
        <PostCard post={mockPost} showEdit />
      </MemoryRouter>,
    );
    expect(screen.getByText("Edit")).toBeDefined();
  });
});
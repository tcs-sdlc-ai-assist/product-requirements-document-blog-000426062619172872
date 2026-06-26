import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "@/api/client";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import type { Post } from "@/types";

export function LandingPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get<Post[]>("/api/v1/posts/?limit=3")
      .then(setPosts)
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="py-[var(--space-2xl)] text-center">
        <h1 className="text-4xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Blog Platform
        </h1>
        <p className="mt-4 text-lg text-[var(--color-text-secondary)]">
          Read, write, and share stories that matter.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link to="/blogs">
            <Button variant="primary" size="lg">
              Start Reading
            </Button>
          </Link>
          <Link to="/register">
            <Button variant="secondary" size="lg">
              Get Started
            </Button>
          </Link>
        </div>
      </section>

      {/* Recent Posts */}
      <section className="mx-auto max-w-4xl px-[var(--space-lg)] pb-[var(--space-2xl)]">
        <h2 className="mb-6 text-xl font-semibold text-[var(--color-text-primary)]">
          Recent Posts
        </h2>
        {loading ? (
          <LoadingSpinner className="py-12" />
        ) : posts.length === 0 ? (
          <p className="py-12 text-center text-sm text-[var(--color-text-tertiary)]">
            No posts yet. Be the first to write one!
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Card key={post.id}>
                <Link
                  to="/login"
                  className="text-lg font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-accent)]"
                >
                  {post.title}
                </Link>
                <p className="mt-2 text-sm text-[var(--color-text-secondary)] line-clamp-3">
                  {post.content.slice(0, 120)}
                  {post.content.length > 120 ? "…" : ""}
                </p>
                <p className="mt-3 text-xs text-[var(--color-text-tertiary)]">
                  {post.authorName} ·{" "}
                  {new Date(post.createdAt).toLocaleDateString()}
                </p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
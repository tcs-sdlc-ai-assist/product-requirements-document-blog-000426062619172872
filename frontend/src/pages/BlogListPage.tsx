import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { apiClient } from "@/api/client";
import { PostCard } from "@/components/PostCard";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/Button";
import { Link } from "react-router-dom";
import type { Post } from "@/types";

export function BlogListPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get<Post[]>("/api/v1/posts/")
      .then(setPosts)
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="py-12" />;

  return (
    <div className="mx-auto max-w-4xl px-[var(--space-lg)] py-[var(--space-xl)]">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
          All Blogs
        </h1>
        <Link to="/write">
          <Button>Write New Post</Button>
        </Link>
      </div>

      {posts.length === 0 ? (
        <EmptyState
          title="No posts yet"
          description="Be the first to share your thoughts."
          action={
            <Link to="/write">
              <Button>Write a Post</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              showEdit={
                user?.role === "admin" || post.authorId === user?.id
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
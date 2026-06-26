import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "@/api/client";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import type { Post, Stats } from "@/types";

export function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiClient.get<Stats>("/api/v1/stats/"),
      apiClient.get<Post[]>("/api/v1/posts/?limit=5"),
    ])
      .then(([s, p]) => {
        setStats(s);
        setRecentPosts(p);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="py-12" />;

  return (
    <div className="mx-auto max-w-4xl px-[var(--space-lg)] py-[var(--space-xl)]">
      <h1 className="mb-6 text-2xl font-bold text-[var(--color-text-primary)]">
        Admin Dashboard
      </h1>

      {/* Stat Tiles */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Posts", value: stats?.totalPosts ?? 0 },
          { label: "Total Users", value: stats?.totalUsers ?? 0 },
          { label: "Admins", value: stats?.totalAdmins ?? 0 },
          { label: "Viewers", value: stats?.totalViewers ?? 0 },
        ].map((stat) => (
          <Card key={stat.label} className="text-center">
            <p className="text-3xl font-bold text-[var(--color-accent)]">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              {stat.label}
            </p>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mb-8 flex gap-3">
        <Link to="/write">
          <Button>Write New Post</Button>
        </Link>
        <Link to="/users">
          <Button variant="secondary">Manage Users</Button>
        </Link>
      </div>

      {/* Recent Posts */}
      <h2 className="mb-4 text-lg font-semibold text-[var(--color-text-primary)]">
        Recent Posts
      </h2>
      {recentPosts.length === 0 ? (
        <p className="text-sm text-[var(--color-text-tertiary)]">No posts yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {recentPosts.map((post) => (
            <Card key={post.id} className="flex items-center justify-between">
              <div>
                <Link
                  to={`/blog/${post.id}`}
                  className="font-medium text-[var(--color-text-primary)] hover:text-[var(--color-accent)]"
                >
                  {post.title}
                </Link>
                <p className="text-xs text-[var(--color-text-tertiary)]">
                  {post.authorName} ·{" "}
                  {new Date(post.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <Link to={`/edit/${post.id}`}>
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
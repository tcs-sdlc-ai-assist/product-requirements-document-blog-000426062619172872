import { Link } from "react-router-dom";
import { Card } from "./Card";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import type { Post } from "@/types";

interface PostCardProps {
  post: Post;
  showEdit?: boolean;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function excerpt(text: string, maxLen = 120): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen).trimEnd() + "…";
}

export function PostCard({ post, showEdit = false }: PostCardProps) {
  return (
    <Card className="flex flex-col gap-3">
      <Link
        to={`/blog/${post.id}`}
        className="text-lg font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-accent)]"
      >
        {post.title}
      </Link>
      <p className="text-sm text-[var(--color-text-secondary)]">
        {excerpt(post.content)}
      </p>
      <div className="mt-auto flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <Avatar role="viewer" displayName={post.authorName} size="sm" />
          <span className="text-xs text-[var(--color-text-tertiary)]">
            {post.authorName} · {formatDate(post.createdAt)}
          </span>
        </div>
        {showEdit && (
          <Link to={`/edit/${post.id}`}>
            <Button variant="ghost" size="sm">
              Edit
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
}
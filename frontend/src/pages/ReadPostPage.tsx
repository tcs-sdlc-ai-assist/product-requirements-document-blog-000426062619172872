import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiClient } from "@/api/client";
import { useAuth } from "@/hooks/useAuth";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DeleteDialog } from "@/components/DeleteDialog";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useToast } from "@/components/Toast";
import type { ApiError, Post } from "@/types";

export function ReadPostPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchPost = useCallback(() => {
    if (!id) return;
    apiClient
      .get<Post>(`/api/v1/posts/${id}`)
      .then(setPost)
      .catch(() => {
        addToast("error", "Post not found.");
        navigate("/blogs");
      })
      .finally(() => setLoading(false));
  }, [id, navigate, addToast]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await apiClient.delete(`/api/v1/posts/${id}`);
      addToast("success", "Post deleted.");
      navigate("/blogs");
    } catch (err) {
      const apiErr = err as ApiError;
      addToast("error", apiErr.error || "Failed to delete post.");
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  if (loading) return <LoadingSpinner className="py-12" />;
  if (!post) return null;

  const canEdit =
    user?.role === "admin" || post.authorId === user?.id;

  return (
    <div className="mx-auto max-w-3xl px-[var(--space-lg)] py-[var(--space-xl)]">
      <Card>
        <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">
          {post.title}
        </h1>
        <div className="mt-4 flex items-center gap-3">
          <Avatar role="viewer" displayName={post.authorName} size="sm" />
          <div>
            <p className="text-sm font-medium text-[var(--color-text-primary)]">
              {post.authorName}
            </p>
            <p className="text-xs text-[var(--color-text-tertiary)]">
              {new Date(post.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        {canEdit && (
          <div className="mt-4 flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(`/edit/${post.id}`)}
            >
              Edit
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setDeleteOpen(true)}
            >
              Delete
            </Button>
          </div>
        )}

        <div className="mt-6 whitespace-pre-wrap text-[var(--color-text-primary)] leading-relaxed">
          {post.content}
        </div>
      </Card>

      <DeleteDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        itemName={post.title}
        loading={deleting}
      />
    </div>
  );
}
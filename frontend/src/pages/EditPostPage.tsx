import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiClient } from "@/api/client";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { FormField } from "@/components/FormField";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useToast } from "@/components/Toast";
import type { ApiError, Post } from "@/types";

export function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    apiClient
      .get<Post>(`/api/v1/posts/${id}`)
      .then((post) => {
        setTitle(post.title);
        setContent(post.content);
      })
      .catch(() => {
        addToast("error", "Post not found.");
        navigate("/blogs");
      })
      .finally(() => setLoading(false));
  }, [id, navigate, addToast]);

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = "Title is required.";
    else if (title.length > 200) errs.title = "Title must be 200 characters or fewer.";
    if (!content.trim()) errs.content = "Content is required.";
    else if (content.length > 50000) errs.content = "Content must be 50,000 characters or fewer.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await apiClient.put<Post>(`/api/v1/posts/${id}`, { title: title.trim(), content });
      addToast("success", "Post updated!");
      navigate(`/blog/${id}`);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.status === 403) {
        addToast("error", "You can only edit your own posts.");
        navigate("/blogs");
      } else {
        addToast("error", apiErr.error || "Failed to update post.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner className="py-12" />;

  return (
    <div className="mx-auto max-w-2xl px-[var(--space-lg)] py-[var(--space-xl)]">
      <h1 className="mb-6 text-2xl font-bold text-[var(--color-text-primary)]">
        Edit Post
      </h1>
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FormField
            id="title"
            label="Title"
            required
            value={title}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
            error={errors.title}
          />
          <div>
            <FormField
              id="content"
              label="Content"
              type="textarea"
              required
              value={content}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setContent(e.target.value)}
              error={errors.content}
            />
            <p className="mt-1 text-xs text-[var(--color-text-tertiary)]">
              {content.length} / 50,000 characters
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" type="button" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
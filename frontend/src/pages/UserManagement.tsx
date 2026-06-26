import { useCallback, useEffect, useState } from "react";
import { apiClient } from "@/api/client";
import { useAuth } from "@/hooks/useAuth";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DataTable } from "@/components/DataTable";
import { DeleteDialog } from "@/components/DeleteDialog";
import { FormField } from "@/components/FormField";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { StatusBadge } from "@/components/StatusBadge";
import { useToast } from "@/components/Toast";
import type { ApiError, User } from "@/types";

export function UserManagement() {
  const { user: currentUser } = useAuth();
  const { addToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Create form
  const [showCreate, setShowCreate] = useState(false);
  const [createDisplayName, setCreateDisplayName] = useState("");
  const [createUsername, setCreateUsername] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createRole, setCreateRole] = useState<"admin" | "viewer">("viewer");
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchUsers = useCallback(() => {
    apiClient
      .get<User[]>("/api/v1/users/")
      .then(setUsers)
      .catch(() => addToast("error", "Failed to load users."))
      .finally(() => setLoading(false));
  }, [addToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError("");
    setCreating(true);
    try {
      await apiClient.post("/api/v1/users/", {
        displayName: createDisplayName,
        username: createUsername,
        password: createPassword,
        role: createRole,
      });
      addToast("success", "User created.");
      setShowCreate(false);
      setCreateDisplayName("");
      setCreateUsername("");
      setCreatePassword("");
      setCreateRole("viewer");
      fetchUsers();
    } catch (err) {
      const apiErr = err as ApiError;
      setCreateError(apiErr.error || "Failed to create user.");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiClient.delete(`/api/v1/users/${deleteTarget.id}`);
      addToast("success", "User deleted.");
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      const apiErr = err as ApiError;
      addToast("error", apiErr.error || "Failed to delete user.");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner className="py-12" />;

  const columns = [
    {
      key: "avatar",
      header: "",
      render: (row: User) => (
        <Avatar role={row.role} displayName={row.displayName} size="sm" />
      ),
    },
    { key: "displayName", header: "Name" },
    { key: "username", header: "Username" },
    {
      key: "role",
      header: "Role",
      render: (row: User) => (
        <StatusBadge variant={row.role} label={row.role} />
      ),
    },
    {
      key: "createdAt",
      header: "Created",
      render: (row: User) =>
        new Date(row.createdAt).toLocaleDateString(),
    },
    {
      key: "actions",
      header: "",
      render: (row: User) => {
        const isSelf = row.id === currentUser?.id;
        const isSeeded = (row as User & { isSeeded?: boolean }).isSeeded;
        const disabled = isSelf || isSeeded;
        return (
          <Button
            variant="danger"
            size="sm"
            disabled={disabled}
            onClick={() => setDeleteTarget(row)}
            title={
              isSelf
                ? "Cannot delete your own account"
                : isSeeded
                  ? "Cannot delete the seeded admin"
                  : undefined
            }
          >
            Delete
          </Button>
        );
      },
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-[var(--space-lg)] py-[var(--space-xl)]">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
          User Management
        </h1>
        <Button onClick={() => setShowCreate(!showCreate)}>
          {showCreate ? "Cancel" : "Create User"}
        </Button>
      </div>

      {showCreate && (
        <Card className="mb-6">
          <h2 className="mb-4 text-lg font-semibold text-[var(--color-text-primary)]">
            New User
          </h2>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <FormField
              id="createDisplayName"
              label="Display Name"
              required
              value={createDisplayName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setCreateDisplayName(e.target.value)
              }
            />
            <FormField
              id="createUsername"
              label="Username"
              required
              value={createUsername}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setCreateUsername(e.target.value)
              }
            />
            <FormField
              id="createPassword"
              label="Password"
              type="password"
              required
              value={createPassword}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setCreatePassword(e.target.value)
              }
            />
            <FormField
              id="createRole"
              label="Role"
              type="select"
              options={[
                { value: "viewer", label: "Viewer" },
                { value: "admin", label: "Admin" },
              ]}
              value={createRole}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setCreateRole(
                  e.target.value as "admin" | "viewer",
                )
              }
            />
            {createError && (
              <p className="text-sm text-[var(--color-danger)]">{createError}</p>
            )}
            <div className="flex justify-end">
              <Button type="submit" disabled={creating}>
                {creating ? "Creating…" : "Create User"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <DataTable
          columns={columns}
          rows={users}
          keyField="id"
          emptyMessage="No users found."
        />
      </Card>

      <DeleteDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemName={deleteTarget?.displayName ?? ""}
        loading={deleting}
      />
    </div>
  );
}
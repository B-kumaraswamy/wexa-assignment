// @ts-nocheck
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import toast from "react-hot-toast";
import { z } from "zod";
import {
  createKB,
  deleteKB,
  listKBAllAdmin,
  updateKB,
  type Article,
} from "../../api/endpoints";

// Form schema: keep tags as a string (we'll split it before sending)
const Schema = z.object({
  title: z.string().min(1, "Title is required"),
  body: z.string().min(1, "Body is required"),
  tags: z.string().optional().default(""),
  status: z.enum(["draft", "published"]).default("published"),
});
type FormData = z.infer<typeof Schema>;

function ArticleRow({
  a,
  onEdit,
  onDelete,
}: {
  a: Article;
  onEdit: (a: Article) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <tr>
      <td className="whitespace-nowrap">{a.title}</td>
      <td className="max-w-[420px] truncate opacity-80">{a.body}</td>
      <td>
        <div className="flex flex-wrap gap-1">
          {a.tags?.map((t) => (
            <span key={t} className="badge badge-outline">
              {t}
            </span>
          ))}
        </div>
      </td>
      <td>
        <span
          className={`badge ${a.status === "published" ? "badge-success" : ""}`}
        >
          {a.status}
        </span>
      </td>
      <td className="flex gap-2">
        <button className="btn btn-xs" onClick={() => onEdit(a)}>
          Edit
        </button>
        <button
          className="btn btn-xs btn-error"
          onClick={() => onDelete(a._id)}
        >
          Delete
        </button>
      </td>
    </tr>
  );
}

export function KBManage() {
  const [items, setItems] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Article | null>(null);

  // RHF is parameterized with FormData; defaults match the schema shape
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(Schema),
    defaultValues: {
      title: "",
      body: "",
      tags: "",
      status: "draft",
    },
  });

  async function load() {
    setLoading(true);
    try {
      const { items } = await listKBAllAdmin();
      setItems(items);
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || "Failed to load KB");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    reset({ title: "", body: "", tags: "", status: "draft" });
    setModalOpen(true);
  }

  function openEdit(a: Article) {
    setEditing(a);
    reset({
      title: a.title,
      body: a.body,
      // FIX: remove the stray "||" after ?? which broke types
      tags: (a.tags ?? []).join(", "),
      status: a.status ?? "draft",
    });
    setModalOpen(true);
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this article?")) return;
    try {
      await deleteKB(id);
      toast.success("Article deleted");
      setItems((prev) => prev.filter((x) => x._id !== id));
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || "Delete failed");
    }
  }

  const onSubmit: SubmitHandler<FormData> = async (values) => {
    const payload = {
      title: values.title,
      body: values.body,
      tags: values.tags
        ? values.tags
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      status: values.status,
    };

    try {
      if (editing) {
        const updated = await updateKB(editing._id, payload);
        toast.success("Article updated");
        setItems((prev) =>
          prev.map((x) => (x._id === updated._id ? updated : x)),
        );
      } else {
        const created = await createKB(payload);
        toast.success("Article created");
        setItems((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.code || "Save failed");
    }
  };

  const count = useMemo(() => items.length, [items]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">KB Manage</h1>
        <button className="btn btn-primary" onClick={openCreate}>
          New Article
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2">
          <span className="loading loading-spinner" /> Loading…
        </div>
      ) : (
        <>
          <div className="text-sm opacity-70">Total: {count}</div>
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Body</th>
                  <th>Tags</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((a) => (
                  <ArticleRow
                    key={a._id}
                    a={a}
                    onEdit={openEdit}
                    onDelete={onDelete}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Modal */}
      <input
        type="checkbox"
        checked={modalOpen}
        onChange={(e) => setModalOpen(e.target.checked)}
        className="modal-toggle"
      />
      <div className="modal">
        <div className="modal-box max-w-3xl">
          <h3 className="font-bold text-lg mb-3">
            {editing ? "Edit Article" : "New Article"}
          </h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">
                <span className="label-text">Title</span>
              </label>
              <input
                className="input input-bordered w-full"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-error text-sm">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label className="label">
                <span className="label-text">Body</span>
              </label>
              <textarea
                className="textarea textarea-bordered w-full h-48"
                {...register("body")}
              />
              {errors.body && (
                <p className="text-error text-sm">{errors.body.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">
                  <span className="label-text">Tags (comma separated)</span>
                </label>
                <input
                  className="input input-bordered w-full"
                  {...register("tags")}
                />
              </div>
              <div>
                <label className="label">
                  <span className="label-text">Status</span>
                </label>
                <select
                  className="select select-bordered w-full"
                  {...register("status")}
                >
                  <option value="published">published</option>
                  <option value="draft">draft</option>
                </select>
              </div>
            </div>

            <div className="modal-action">
              <button
                type="button"
                className="btn"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className={`btn btn-primary ${isSubmitting ? "loading" : ""}`}
                disabled={isSubmitting}
              >
                {editing ? "Save" : "Create"}
              </button>
            </div>
          </form>
        </div>
        <label className="modal-backdrop" onClick={() => setModalOpen(false)}>
          Close
        </label>
      </div>
    </div>
  );
}

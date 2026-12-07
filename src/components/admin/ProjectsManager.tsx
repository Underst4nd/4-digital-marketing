"use client";

import React, { useState } from "react";
import { Pencil, Plus, X } from "lucide-react";
import {
  AlertBanner,
  ConfirmDeleteButton,
  StatusBadge,
  StorageUploader,
} from "@/components/admin/AdminUi";
import { AdminCategoryManager } from "@/components/admin/AdminCategoryManager";
import { useAdminCategories } from "@/lib/api/use-admin-categories";
import { splitComma, useAdminResource } from "@/lib/api/use-admin-resource";

interface ProjectRow {
  id: string;
  category_id: string;
  title: string;
  subtitle: string;
  description: string;
  architecture_summary: string;
  image_url: string | null;
  live_url: string | null;
  github_url: string | null;
  tech_names: string[];
  display_order: number;
  status: "draft" | "published";
}

const EMPTY_FORM = {
  category_id: "",
  title: "",
  subtitle: "",
  description: "",
  architecture_summary: "",
  image_url: "",
  live_url: "",
  github_url: "",
  tech_text: "",
  display_order: 0,
  status: "draft" as "draft" | "published",
};

export function ProjectsManager() {
  const {
    items,
    loading,
    saving,
    error,
    success,
    setError,
    createItem,
    updateItem,
    deleteItem,
  } = useAdminResource<ProjectRow>("/api/admin/projects");

  const {
    categories,
    loading: categoriesLoading,
    error: categoriesError,
    refresh: refreshCategories,
  } = useAdminCategories("project");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category_id: categories[0]?.id ?? "" });
    setFormOpen(true);
  };

  const openEdit = (row: ProjectRow) => {
    setEditingId(row.id);
    const categoryId = categories.some(
      (category) => category.id === row.category_id
    )
      ? row.category_id
      : categories[0]?.id ?? "";
    setForm({
      category_id: categoryId,
      title: row.title,
      subtitle: row.subtitle,
      description: row.description,
      architecture_summary: row.architecture_summary ?? "",
      image_url: row.image_url ?? "",
      live_url: row.live_url ?? "",
      github_url: row.github_url ?? "",
      tech_text: (row.tech_names ?? []).join(", "),
      display_order: row.display_order,
      status: row.status,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category_id) {
      setError("Valid project category is required.");
      return;
    }
    if (!categories.some((category) => category.id === form.category_id)) {
      setError("The selected project category is no longer available.");
      return;
    }

    const payload = {
      category_id: form.category_id,
      title: form.title,
      subtitle: form.subtitle,
      description: form.description,
      architecture_summary: form.architecture_summary,
      image_url: form.image_url || null,
      live_url: form.live_url || null,
      github_url: form.github_url || null,
      tech_names: splitComma(form.tech_text),
      display_order: Number(form.display_order) || 0,
      status: form.status,
    };

    const ok = editingId
      ? await updateItem(editingId, payload)
      : await createItem(payload);
    if (ok) setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-semibold text-slate-900">Projects</h1>
        <div className="flex flex-wrap items-center gap-2">
          <AdminCategoryManager
            type="project"
            categories={categories}
            onRefresh={refreshCategories}
          />
          <button
            type="button"
            onClick={openCreate}
            disabled={categoriesLoading || categories.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4338CA] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Project</span>
          </button>
        </div>
      </div>

      <AlertBanner error={error ?? categoriesError} success={success} />

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-slate-900">
              {editingId ? "Edit Project" : "New Project"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded p-1 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Category
              </label>
              <select
                required
                value={form.category_id}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category_id: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              >
                <option value="" disabled>
                  Select project category
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
              {!categoriesLoading && categories.length === 0 && (
                <p className="mt-2 text-[12px] text-rose-600">
                  Create a project category before adding a project.
                </p>
              )}
              <div className="mt-2">
                <AdminCategoryManager
                  type="project"
                  categories={categories}
                  onRefresh={refreshCategories}
                  onCategoryCreated={(category) =>
                    setForm((current) => ({
                      ...current,
                      category_id: category.id,
                    }))
                  }
                  compact
                />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Title
              </label>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Subtitle
              </label>
              <input
                required
                value={form.subtitle}
                onChange={(e) =>
                  setForm((f) => ({ ...f, subtitle: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Technologies (comma separated)
              </label>
              <input
                value={form.tech_text}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tech_text: e.target.value }))
                }
                placeholder="HTML5, CSS3, React"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Live URL
              </label>
              <input
                value={form.live_url}
                onChange={(e) =>
                  setForm((f) => ({ ...f, live_url: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                GitHub URL
              </label>
              <input
                value={form.github_url}
                onChange={(e) =>
                  setForm((f) => ({ ...f, github_url: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Display Order
              </label>
              <input
                type="number"
                value={form.display_order}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    display_order: Number(e.target.value),
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-slate-700">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    status: e.target.value as "draft" | "published",
                  }))
                }
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-slate-700">
              Architecture Summary
            </label>
            <textarea
              rows={2}
              value={form.architecture_summary}
              onChange={(e) =>
                setForm((f) => ({ ...f, architecture_summary: e.target.value }))
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-[13.5px]"
            />
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
            <p className="mb-2 text-[12px] font-medium text-slate-700">
              Project Image (Supabase Storage)
            </p>
            {form.image_url && (
              <div className="mb-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.image_url}
                  alt="Project preview"
                  className="h-24 w-40 rounded-lg border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, image_url: "" }))}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-2 text-[12px] font-medium text-rose-600 hover:bg-rose-50"
                >
                  <X className="h-3.5 w-3.5" />
                  Remove image
                </button>
              </div>
            )}
            <StorageUploader
              folder="projects"
              accept="image/jpeg,image/png,image/webp"
              label="Upload Project Screenshot"
              currentUrl={form.image_url}
              onUploaded={(url) => setForm((f) => ({ ...f, image_url: url }))}
            />
          </div>

          <button
            type="submit"
            disabled={
              saving ||
              categoriesLoading ||
              categories.length === 0 ||
              !form.category_id
            }
            className="rounded-lg bg-[#4338CA] px-5 py-2 text-[13.5px] font-medium text-white hover:bg-[#3730A3] disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving..." : editingId ? "Update Project" : "Create Project"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-[14px] text-slate-500">Loading projects...</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const catLabel =
              categories.find((c) => c.id === item.category_id)?.label ?? "";
            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[16px] font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <StatusBadge status={item.status} />
                    {catLabel && (
                      <span className="theme-tag rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-600">
                        {catLabel}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] text-slate-500">
                    {item.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-[12px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <ConfirmDeleteButton
                    itemName={item.title}
                    onConfirm={async () => {
                      await deleteItem(item.id);
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

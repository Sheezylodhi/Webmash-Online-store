"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Layers,
  FolderTree,
  FolderOpen,
  ChevronRight,
  Shirt,
  Users,
  Baby,
  ShoppingBag,
  RefreshCw,
  X,
  Save,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

const mainCategories = ["men", "women", "boys", "girls"];

const categoryStyles = {
  men: {
    bg: "bg-blue-50",
    text: "text-blue-600",
    icon: Shirt,
  },
  women: {
    bg: "bg-pink-50",
    text: "text-pink-600",
    icon: ShoppingBag,
  },
  boys: {
    bg: "bg-indigo-50",
    text: "text-indigo-600",
    icon: Users,
  },
  girls: {
    bg: "bg-purple-50",
    text: "text-purple-600",
    icon: Baby,
  },
};

const emptyForm = {
  mainCategory: "",
  middleCategory: "",
  subcategory: "",
};

export default function CategoryList() {
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => setNotice(null), 3500);

    return () => clearTimeout(timer);
  }, [notice]);

 async function fetchCategories() {
  setLoading(true);

  try {
    const token = localStorage.getItem("token");

    const res = await fetch("/api/admin/category", {
      method: "GET",
      cache: "no-store",

      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(
        data.error || data.message || "Failed to load categories"
      );
    }

    setCategories(Array.isArray(data) ? data : []);

  } catch (error) {
    setNotice({
      type: "error",
      text: error.message,
    });
  } finally {
    setLoading(false);
  }
}

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setModal(true);
  }

  function openEdit(category) {
    setEditing(category._id);

    setForm({
      mainCategory: category.mainCategory,
      middleCategory: category.middleCategory,
      subcategory: category.subcategory,
    });

    setModal(true);
  }

 async function handleSave(e) {
  e.preventDefault();

  if (saving) return;

  setSaving(true);

  try {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      throw new Error("Session expired. Please login again.");
    }

    const url = editing
      ? `/api/admin/category/${editing}`
      : "/api/admin/category";

    const res = await fetch(url, {
      method: editing ? "PUT" : "POST",

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      body: JSON.stringify({
        mainCategory: form.mainCategory,
        middleCategory: form.middleCategory.trim(),
        subcategory: form.subcategory.trim(),
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(
        data.error || data.message || "Unable to save category"
      );
    }

    setModal(false);
    setForm(emptyForm);
    setEditing(null);

    setNotice({
      type: "success",
      text: editing
        ? "Category updated successfully"
        : "Category created successfully",
    });

    await fetchCategories();

  } catch (error) {
    setNotice({
      type: "error",
      text: error.message,
    });
  } finally {
    setSaving(false);
  }
}

async function handleDelete() {
  if (!deleteItem || deleting) return;

  setDeleting(true);

  try {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      throw new Error("Session expired. Please login again.");
    }

    const res = await fetch(
      `/api/admin/category/${deleteItem._id}`,
      {
        method: "DELETE",

        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(
        data.error || data.message || "Delete failed"
      );
    }

    setCategories((prev) =>
      prev.filter((item) => item._id !== deleteItem._id)
    );

    setDeleteItem(null);

    setNotice({
      type: "success",
      text: "Category deleted successfully",
    });

  } catch (error) {
    setNotice({
      type: "error",
      text: error.message,
    });
  } finally {
    setDeleting(false);
  }
}

  const filtered = categories.filter((category) => {
    const query = search.toLowerCase().trim();

    const matchesSearch = [
      category.mainCategory,
      category.middleCategory,
      category.subcategory,
      category._id,
    ].some((value) =>
      String(value || "").toLowerCase().includes(query)
    );

    const matchesFilter =
      filter === "all" || category.mainCategory === filter;

    return matchesSearch && matchesFilter;
  });

  const middleCount = new Set(
    categories.map(
      (c) => `${c.mainCategory}/${c.middleCategory}`
    )
  ).size;

  const mainCount = new Set(
    categories.map((c) => c.mainCategory)
  ).size;

  const stats = [
    {
      label: "Total Categories",
      value: categories.length,
      icon: Layers,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Main Categories",
      value: mainCount,
      icon: FolderTree,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "Middle Categories",
      value: middleCount,
      icon: FolderOpen,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Subcategories",
      value: categories.length,
      icon: ShoppingBag,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] p-4 pb-20 lg:p-8">

      {/* HEADER */}
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
              Catalog Management
            </span>
          </div>

          <h1 className="text-3xl font-black tracking-tight text-gray-950 md:text-4xl">
            Category Master
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your store category hierarchy.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-black px-6 py-4 text-sm font-bold text-white shadow-lg transition hover:bg-gray-800"
        >
          <Plus size={19} />
          Add Category
        </button>
      </div>

      {/* STATISTICS */}
      <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${stat.color}`}>
                <Icon size={23} />
              </div>

              <p className="text-3xl font-black text-gray-950">
                {stat.value}
              </p>

              <p className="mt-1 text-xs font-semibold text-gray-500 md:text-sm">
                {stat.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* MAIN CATEGORY FILTERS */}
      <div className="mb-5 flex flex-wrap gap-2">
        {["all", ...mainCategories].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`rounded-full border px-5 py-2.5 text-sm font-semibold capitalize transition-all ${
              filter === cat
                ? "border-black bg-black text-white shadow-md"
                : "border-gray-200 bg-white text-gray-600 hover:border-black hover:text-black"
            }`}
          >
            {cat === "all" ? "All Categories" : cat}
          </button>
        ))}
      </div>

      {/* TABLE CONTAINER */}
      <div className="overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-sm">

        {/* TOOLBAR */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-950">
              Category Directory
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Showing {filtered.length} of {categories.length} categories
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-black md:w-72"
              />
            </div>

            <button
              onClick={fetchCategories}
              disabled={loading}
              aria-label="Refresh categories"
              className="rounded-xl border border-gray-200 p-3 text-gray-600 hover:bg-gray-100"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-20 text-gray-500">
            <Loader2 className="animate-spin" size={24} />
            Loading categories...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <FolderOpen
              size={48}
              className="mx-auto mb-4 text-gray-300"
            />

            <h3 className="text-lg font-bold text-gray-900">
              No categories found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Add a category or change your search filter.
            </p>
          </div>
        ) : (

          /* CATEGORY TABLE */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Main Category
                  </th>

                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Middle Category
                  </th>

                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Subcategory
                  </th>

                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Created
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filtered.map((category) => {
                  const style =
                    categoryStyles[category.mainCategory] ||
                    categoryStyles.men;

                  const Icon = style.icon;

                  return (
                    <tr
                      key={category._id}
                      className="transition-colors hover:bg-gray-50"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${style.bg} ${style.text}`}>
                            <Icon size={20} />
                          </div>

                          <span className="font-bold capitalize text-gray-900">
                            {category.mainCategory}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <FolderOpen
                            size={17}
                            className="text-gray-400"
                          />

                          <span className="font-semibold capitalize text-gray-700">
                            {category.middleCategory}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-semibold capitalize text-gray-700">
                          {category.subcategory}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-500">
                        {category.createdAt
                          ? new Date(category.createdAt).toLocaleDateString()
                          : "—"}
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openEdit(category)}
                            aria-label="Edit category"
                            className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Edit3 size={17} />
                          </button>

                          <button
                            onClick={() => setDeleteItem(category)}
                            aria-label="Delete category"
                            className="rounded-xl border border-gray-200 bg-white p-2.5 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      {modal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] bg-white p-6 shadow-2xl md:p-8">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-gray-950">
                  {editing ? "Edit Category" : "Add Category"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Configure category hierarchy.
                </p>
              </div>

              <button
                disabled={saving}
                onClick={() => setModal(false)}
                aria-label="Close modal"
                className="rounded-full bg-gray-100 p-2 hover:bg-gray-200"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">

              {/* MAIN CATEGORY */}
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-700">
                  Main Category
                </label>

                <select
                  required
                  value={form.mainCategory}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      mainCategory: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 capitalize outline-none focus:border-black"
                >
                  <option value="">Select main category</option>

                  {mainCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* MIDDLE CATEGORY */}
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-700">
                  Middle Category
                </label>

                <input
                  required
                  type="text"
                  placeholder="Example: Clothing"
                  value={form.middleCategory}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      middleCategory: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              {/* SUBCATEGORY */}
              <div>
                <label className="mb-2 block text-sm font-bold text-gray-700">
                  Subcategory
                </label>

                <input
                  required
                  type="text"
                  placeholder="Example: Shirts"
                  value={form.subcategory}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      subcategory: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 outline-none focus:border-black"
                />
              </div>

              {/* LIVE PREVIEW */}
              <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
                  Category Preview
                </p>

                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold capitalize">
                  <span>{form.mainCategory || "Main"}</span>

                  <ChevronRight size={15} className="text-gray-400" />

                  <span>{form.middleCategory || "Middle"}</span>

                  <ChevronRight size={15} className="text-gray-400" />

                  <span className="text-blue-600">
                    {form.subcategory || "Subcategory"}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-4 font-bold text-white hover:bg-gray-800 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}

                {saving
                  ? "Saving..."
                  : editing
                  ? "Update Category"
                  : "Create Category"}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[28px] bg-white p-8 shadow-2xl">

            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 size={25} />
            </div>

            <h2 className="text-2xl font-black text-gray-950">
              Delete Category?
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-gray-500">
              Are you sure you want to delete{" "}
              <strong className="capitalize text-gray-900">
                {deleteItem.subcategory}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                disabled={deleting}
                onClick={() => setDeleteItem(null)}
                className="flex-1 rounded-xl border border-gray-200 py-3 font-semibold"
              >
                Cancel
              </button>

              <button
                disabled={deleting}
                onClick={handleDelete}
                className="flex-1 rounded-xl bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATION */}
      {notice && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-[120] flex items-center gap-3 rounded-2xl px-5 py-4 text-sm font-semibold text-white shadow-xl ${
            notice.type === "success"
              ? "bg-emerald-600"
              : "bg-red-600"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 size={20} />
          ) : (
            <AlertCircle size={20} />
          )}

          {notice.text}
        </div>
      )}

    </div>
  );
}
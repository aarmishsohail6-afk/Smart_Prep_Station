"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { slugify } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z.string().min(2, "Slug is required"),
  description: z.string().optional(),
  parentId: z.string().optional(),
  isActive: z.boolean().default(true),
});

type FormData = z.infer<typeof schema>;

interface Category {
  id: string;
  name: string;
}

interface Props {
  initialData?: FormData & { id?: string };
  isEdit?: boolean;
}

export default function CategoryForm({ initialData, isEdit }: Props) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: initialData || { isActive: true },
  });

  const name = watch("name");

  useEffect(() => {
    if (!isEdit && name) {
      setValue("slug", slugify(name));
    }
  }, [name, isEdit, setValue]);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setCategories(
            data.data.filter((c: any) => c.id !== initialData?.id)
          );
        }
      });
  }, [initialData?.id]);

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError("");

    const url = isEdit
      ? `/api/admin/categories/${initialData?.id}`
      : "/api/admin/categories";

    const res = await fetch(url, {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (res.ok) {
      router.push("/admin/categories");
      router.refresh();
    } else {
      setError(result.error || "Something went wrong.");
    }
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#2a2521] mb-1">
            Category Name <span className="text-red-700">*</span>
          </label>
          <input
            {...register("name")}
            placeholder="e.g. Kitchen Gadgets"
            className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-3 text-[#2a2521] placeholder-[#7b7166]/50 focus:outline-none focus:border-[#9c4a2f] transition-colors"
          />
          {errors.name && (
            <p className="text-red-700 text-xs mt-1">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2a2521] mb-1">
            Slug <span className="text-red-700">*</span>
          </label>
          <input
            {...register("slug")}
            placeholder="kitchen-gadgets"
            className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-3 text-[#2a2521] placeholder-[#7b7166]/50 focus:outline-none focus:border-[#9c4a2f] transition-colors font-mono text-sm"
          />
          {errors.slug && (
            <p className="text-red-700 text-xs mt-1">{errors.slug.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2a2521] mb-1">
            Description
          </label>
          <textarea
            {...register("description")}
            rows={3}
            placeholder="Brief description of this category..."
            className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-3 text-[#2a2521] placeholder-[#7b7166]/50 focus:outline-none focus:border-[#9c4a2f] transition-colors resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2a2521] mb-1">
            Parent Category
          </label>
          <select
            {...register("parentId")}
            className="w-full bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-lg px-4 py-3 text-[#2a2521] focus:outline-none focus:border-[#9c4a2f] transition-colors"
          >
            <option value="">None (Top-level category)</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <input
            {...register("isActive")}
            type="checkbox"
            id="isActive"
            className="w-4 h-4 rounded border-[rgba(42,37,33,0.14)] bg-[#fbf8f1] text-[#9c4a2f]"
          />
          <label htmlFor="isActive" className="text-sm text-[#2a2521]">
            Active (visible on store)
          </label>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center gap-2 bg-[#2a2521] hover:bg-[#453d36] disabled:opacity-50 text-[#f3ede3] font-bold py-3 px-6 rounded-lg transition-colors"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {isEdit ? "Update Category" : "Create Category"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/categories")}
          className="py-3 px-6 rounded-lg text-[#2a2521] hover:text-[#2a2521] border border-[rgba(42,37,33,0.14)] hover:border-[rgba(42,37,33,0.14)] transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
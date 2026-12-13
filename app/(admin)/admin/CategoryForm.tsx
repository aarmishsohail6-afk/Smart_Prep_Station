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
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
            Category Name <span className="text-red-400">*</span>
          </label>
          <input
            {...register("name")}
            placeholder="e.g. Kitchen Gadgets"
            className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
          />
          {errors.name && (
            <p className="text-red-400 text-xs mt-1">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
            Slug <span className="text-red-400">*</span>
          </label>
          <input
            {...register("slug")}
            placeholder="kitchen-gadgets"
            className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors font-mono text-sm"
          />
          {errors.slug && (
            <p className="text-red-400 text-xs mt-1">{errors.slug.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
            Description
          </label>
          <textarea
            {...register("description")}
            rows={3}
            placeholder="Brief description of this category..."
            className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#C9C6D6] mb-1">
            Parent Category
          </label>
          <select
            {...register("parentId")}
            className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-3 text-[#C9C6D6] focus:outline-none focus:border-[#C8FF1F] transition-colors"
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
            className="w-4 h-4 rounded border-[rgba(201,198,214,0.14)] bg-[#1D2244] text-[#C8FF1F]"
          />
          <label htmlFor="isActive" className="text-sm text-[#C9C6D6]">
            Active (visible on store)
          </label>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-bold py-3 px-6 rounded-lg transition-colors"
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
          className="py-3 px-6 rounded-lg text-[#C9C6D6] hover:text-[#C9C6D6] border border-[rgba(201,198,214,0.14)] hover:border-[rgba(201,198,214,0.14)] transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
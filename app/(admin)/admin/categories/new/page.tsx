import CategoryForm from "@/components/admin/CategoryForm";

export default function NewCategoryPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-[#2a2521]">New Category</h1>
      <CategoryForm />
    </div>
  );
}
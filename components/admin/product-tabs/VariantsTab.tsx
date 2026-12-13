"use client";

import { useState, useRef, useEffect } from "react";
import { useProductFormStore, VariantOption } from "@/store/productForm";
import { Plus, Trash2, ChevronDown, ChevronUp, ImagePlus, X, RefreshCw, Save, Loader2 } from "lucide-react";

// ---- Combination Matrix Types ----
interface VariantRow {
  id?: string;
  label: string;        // e.g. "Grade 9 / English / Urdu Medium"
  optionIds: string[];  // selected option IDs
  price?: number;
  stock: number;
  sku?: string;
  isActive: boolean;
  isNew: boolean;       // true = not yet saved to DB
  image?: string;
}

function cartesianProduct<T>(arrays: T[][]): T[][] {
  return arrays.reduce<T[][]>(
    (acc, arr) => acc.flatMap((combo) => arr.map((item) => [...combo, item])),
    [[]]
  );
}

export default function VariantsTab() {
  const { data, setData } = useProductFormStore();
  const productId = useProductFormStore((s) => s.editProductId);
  const [newGroupName, setNewGroupName] = useState("");
  const [expandedGroup, setExpandedGroup] = useState<number | null>(0);
  const [matrix, setMatrix] = useState<VariantRow[]>([]);
  const [existingVariants, setExistingVariants] = useState<any[]>([]);
  const [isSavingGroups, setIsSavingGroups] = useState(false);
  const [isSavingMatrix, setIsSavingMatrix] = useState(false);
  const [groupsLoaded, setGroupsLoaded] = useState(false);
  const [uploadingImageIndex, setUploadingImageIndex] = useState<number | null>(null);

  // Load existing variants when in edit mode
  useEffect(() => {
    if (!productId) return;
    fetch(`/api/admin/products/${productId}/variants`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          const { variantGroups, variants } = d.data;
          if (variantGroups?.length > 0 && !groupsLoaded) {
            setData({ variantGroups });
            setGroupsLoaded(true);
          }
          setExistingVariants(variants || []);
          // Rebuild matrix from existing variants
          const rows: VariantRow[] = (variants || []).map((v: any) => ({
            id: v.id,
            label: v.options.map((o: any) => o.value).join(" / "),
            optionIds: v.options.map((o: any) => o.id),
            price: v.price,
            stock: v.stock,
            sku: v.sku || "",
            isActive: v.isActive,
            isNew: false,
            image: v.image || "",
          }));
          setMatrix(rows);
        }
      })
      .catch(() => {});
  }, [productId]);

  function addGroup() {
    if (!newGroupName.trim()) return;
    setData({
      variantGroups: [
        ...(data.variantGroups || []),
        { name: newGroupName.trim(), type: "PREDEFINED", options: [] },
      ],
    });
    setNewGroupName("");
    setExpandedGroup(data.variantGroups?.length || 0);
  }

  function removeGroup(index: number) {
    const groups = [...(data.variantGroups || [])];
    groups.splice(index, 1);
    setData({ variantGroups: groups });
  }

  function addOption(groupIndex: number, option: VariantOption) {
    if (!option.value.trim()) return;
    const groups = [...(data.variantGroups || [])];
    groups[groupIndex].options.push(option);
    setData({ variantGroups: groups });
  }

  function removeOption(groupIndex: number, optionIndex: number) {
    const groups = [...(data.variantGroups || [])];
    groups[groupIndex].options.splice(optionIndex, 1);
    setData({ variantGroups: groups });
  }

  function updateOptionImage(groupIndex: number, optionIndex: number, file: File, previewUrl: string) {
    const groups = [...(data.variantGroups || [])];
    groups[groupIndex].options[optionIndex] = {
      ...groups[groupIndex].options[optionIndex],
      imageFile: file,
      imagePreviewUrl: previewUrl,
    };
    setData({ variantGroups: groups });
  }

  function removeOptionImage(groupIndex: number, optionIndex: number) {
    const groups = [...(data.variantGroups || [])];
    groups[groupIndex].options[optionIndex] = {
      ...groups[groupIndex].options[optionIndex],
      imageFile: undefined,
      imagePreviewUrl: undefined,
      imageUrl: undefined,
      imageMediaId: undefined,
    };
    setData({ variantGroups: groups });
  }

  async function saveGroups() {
    if (!productId) return alert("Save the product first before managing variants.");
    const groups = data.variantGroups || [];
    if (groups.length === 0) return alert("Add at least one group.");

    setIsSavingGroups(true);
    try {
      const res = await fetch(`/api/admin/products/${productId}/variants`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groups }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      // Reload from DB to get IDs
      const reload = await fetch(`/api/admin/products/${productId}/variants`);
      const reloaded = await reload.json();
      if (reloaded.success) {
        setData({ variantGroups: reloaded.data.variantGroups });
        setGroupsLoaded(true);
      }
      alert("Groups saved!");
    } catch (e: any) {
      alert(e.message || "Failed to save groups");
    } finally {
      setIsSavingGroups(false);
    }
  }

  function generateMatrix() {
    const groups = data.variantGroups || [];
    if (groups.some((g) => !g.id)) {
      return alert("Save groups first before generating combinations.");
    }
    const allGroupOptions = groups.map((g) =>
      g.options.map((o) => ({ optionId: o.id!, label: o.value, groupName: g.name }))
    );
    const combos = cartesianProduct(allGroupOptions);
    const newRows: VariantRow[] = combos.map((combo) => {
      const label = combo.map((c) => c.label).join(" / ");
      const optionIds = combo.map((c) => c.optionId!);
      // If a matching existing variant exists, preserve its data
      const existing = existingVariants.find(
        (v) =>
          v.options.length === optionIds.length &&
          optionIds.every((oid: string) => v.options.some((o: any) => o.id === oid))
      );
      return {
        id: existing?.id,
        label,
        optionIds,
        price: existing?.price ?? undefined,
        stock: existing?.stock ?? 0,
        sku: existing?.sku ?? "",
        isActive: existing?.isActive ?? true,
        isNew: !existing,
        image: existing?.image ?? "",
      };
    });
    setMatrix(newRows);
    alert(`Generated ${newRows.length} combinations!`);
  }

  async function saveMatrix() {
    if (!productId) return alert("Save the product first.");
    if (matrix.length === 0) return alert("No combinations to save.");

    setIsSavingMatrix(true);
    try {
      const res = await fetch(`/api/admin/products/${productId}/variants/matrix`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variants: matrix.map((row) => ({
            id: row.id,
            optionIds: row.optionIds,
            price: row.price || null,
            stock: row.stock,
            sku: row.sku || null,
            isActive: row.isActive,
            image: row.image || null,
          })),
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      // Mark all as saved
      setMatrix((prev) => prev.map((r) => ({ ...r, isNew: false })));
      // Refresh existing variants from server
      const reload = await fetch(`/api/admin/products/${productId}/variants`);
      const reloaded = await reload.json();
      if (reloaded.success) {
        setExistingVariants(reloaded.data.variants);
        const rows: VariantRow[] = reloaded.data.variants.map((v: any) => ({
          id: v.id,
          label: v.options.map((o: any) => o.value).join(" / "),
          optionIds: v.options.map((o: any) => o.id),
          price: v.price,
          stock: v.stock,
          sku: v.sku || "",
          isActive: v.isActive,
          isNew: false,
          image: v.image || "",
        }));
        setMatrix(rows);
      }
      alert("Variant combinations saved!");
    } catch (e: any) {
      alert(e.message || "Failed to save combinations");
    } finally {
      setIsSavingMatrix(false);
    }
  }

  async function deleteVariant(index: number) {
    const row = matrix[index];
    if (row.id && productId) {
      const res = await fetch(`/api/admin/products/${productId}/variants/matrix`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId: row.id }),
      });
      if (!res.ok) return alert("Failed to delete variant");
    }
    setMatrix((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleMatrixImageUpload(index: number, e: React.ChangeEvent<HTMLInputElement>) {
    if (!productId) return alert("Save the product first.");
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImageIndex(index);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("isMain", "false");
      const res = await fetch(`/api/admin/products/${productId}/media`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      updateMatrixRow(index, { image: data.data.url });
    } catch (err: any) {
      alert(err.message || "Failed to upload image");
    } finally {
      setUploadingImageIndex(null);
      e.target.value = "";
    }
  }

  function updateMatrixRow(index: number, updates: Partial<VariantRow>) {
    setMatrix((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...updates } : row))
    );
  }

  return (
    <div className="space-y-6">
      {/* --- PANEL 1: Group/Option Builder --- */}
      <div className="bg-[#1D2244] rounded-xl border border-[rgba(201,198,214,0.14)] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[#C9C6D6] font-semibold">Variant Groups</h3>
          <p className="text-[#C9C6D6] text-xs">e.g. Grade, Subject, Medium</p>
        </div>

        {/* Add Group */}
        <div className="flex gap-2">
          <input
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addGroup()}
            placeholder="Group name (e.g. Grade, Subject)"
            className="flex-1 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] transition-colors"
          />
          <button type="button" onClick={addGroup} className="flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-2.5 px-4 rounded-lg text-sm transition-colors">
            <Plus className="w-4 h-4" /> Add Group
          </button>
        </div>

        {/* Group List */}
        {data.variantGroups?.map((group, gi) => (
          <VariantGroupItem
            key={gi}
            group={group}
            groupIndex={gi}
            isExpanded={expandedGroup === gi}
            onToggle={() => setExpandedGroup(expandedGroup === gi ? null : gi)}
            onRemoveGroup={() => removeGroup(gi)}
            onAddOption={(option) => addOption(gi, option)}
            onRemoveOption={(oi) => removeOption(gi, oi)}
            onUpdateOptionImage={(oi, file, preview) => updateOptionImage(gi, oi, file, preview)}
            onRemoveOptionImage={(oi) => removeOptionImage(gi, oi)}
          />
        ))}

        {(!data.variantGroups || data.variantGroups.length === 0) && (
          <div className="text-center py-6 border border-dashed border-[rgba(201,198,214,0.14)] rounded-xl">
            <p className="text-[#C9C6D6] text-sm">No variant groups yet. Add one above.</p>
          </div>
        )}

        <button
          type="button"
          onClick={saveGroups}
          disabled={isSavingGroups || !productId}
          className="w-full flex items-center justify-center gap-2 bg-[#101329] hover:bg-[rgba(255,255,255,0.1)] disabled:opacity-50 text-[#C9C6D6] font-medium py-2.5 rounded-lg text-sm transition-colors"
        >
          {isSavingGroups ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isSavingGroups ? "Saving Groups..." : "Save Groups"}
        </button>
      </div>

      {/* --- PANEL 2: Variant Combination Matrix --- */}
      <div className="bg-[#1D2244] rounded-xl border border-[rgba(201,198,214,0.14)] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[#C9C6D6] font-semibold">Variant Combinations</h3>
          <button
            type="button"
            onClick={generateMatrix}
            className="flex items-center gap-2 text-[#C8FF1F] border border-[#C8FF1F]/30 hover:border-[#C8FF1F] text-sm px-4 py-2 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Generate Combinations
          </button>
        </div>

        {matrix.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-[rgba(201,198,214,0.14)] rounded-xl">
            <p className="text-[#C9C6D6] text-sm">Save your groups, then click &quot;Generate Combinations&quot; to create the price/stock matrix.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(201,198,214,0.14)]">
                  <th className="text-left py-2 px-3 text-[#C9C6D6] font-medium">Variant</th>
                  <th className="text-left py-2 px-3 text-[#C9C6D6] font-medium">Price (Rs.)</th>
                  <th className="text-left py-2 px-3 text-[#C9C6D6] font-medium">Stock</th>
                  <th className="text-left py-2 px-3 text-[#C9C6D6] font-medium">SKU</th>
                  <th className="text-left py-2 px-3 text-[#C9C6D6] font-medium">Image</th>
                  <th className="text-left py-2 px-3 text-[#C9C6D6] font-medium">Active</th>
                  <th className="w-8"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(201,198,214,0.12)]">
                {matrix.map((row, i) => (
                  <tr key={i} className={row.isNew ? "bg-[#C8FF1F]/5" : ""}>
                    <td className="py-2 px-3">
                      <span className="text-[#C9C6D6]">{row.label}</span>
                      {row.isNew && <span className="ml-2 text-xs text-[#C8FF1F] bg-[#C8FF1F]/10 px-1.5 py-0.5 rounded">New</span>}
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        value={row.price ?? ""}
                        onChange={(e) => updateMatrixRow(i, { price: e.target.value ? parseFloat(e.target.value) : undefined })}
                        placeholder="Base"
                        className="w-28 bg-[#101329] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-1.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="number"
                        value={row.stock}
                        onChange={(e) => updateMatrixRow(i, { stock: parseInt(e.target.value) || 0 })}
                        className="w-24 bg-[#101329] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-1.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="text"
                        value={row.sku || ""}
                        onChange={(e) => updateMatrixRow(i, { sku: e.target.value })}
                        placeholder="Optional"
                        className="w-36 bg-[#101329] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-1.5 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F]"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        {row.image && (
                          <div className="relative group/mimg w-8 h-8 rounded border border-[rgba(201,198,214,0.14)] bg-[#1D2244] overflow-hidden flex items-center justify-center shrink-0">
                            {row.image.match(/\.(mp4|webm|ogg)$/i) || row.image.includes('/video/upload/') ? (
                              <video src={row.image} className="w-full h-full object-cover" muted playsInline />
                            ) : (
                              <img src={row.image} alt="Variant" className="w-full h-full object-cover" />
                            )}
                            <button type="button" onClick={() => updateMatrixRow(i, { image: "" })} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-3 h-3 flex items-center justify-center opacity-0 group-hover/mimg:opacity-100 transition-opacity z-10"><X className="w-2 h-2" /></button>
                          </div>
                        )}
                        <button
                          type="button"
                          disabled={uploadingImageIndex === i}
                          onClick={() => document.getElementById(`matrix-img-${i}`)?.click()}
                          className="bg-[#101329] hover:bg-[rgba(255,255,255,0.1)] text-[#C9C6D6] text-xs px-2.5 py-1.5 rounded-lg border border-[rgba(201,198,214,0.14)] transition-colors flex items-center gap-1 whitespace-nowrap"
                        >
                          {uploadingImageIndex === i ? <Loader2 className="w-3 h-3 animate-spin" /> : <ImagePlus className="w-3 h-3" />}
                          {uploadingImageIndex === i ? "Uploading..." : row.image ? "Change" : "Upload"}
                        </button>
                        <input
                          id={`matrix-img-${i}`}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleMatrixImageUpload(i, e)}
                        />
                      </div>
                    </td>
                    <td className="py-2 px-3">
                      <input
                        type="checkbox"
                        checked={row.isActive}
                        onChange={(e) => updateMatrixRow(i, { isActive: e.target.checked })}
                        className="w-4 h-4 accent-[#C8FF1F]"
                      />
                    </td>
                    <td className="py-2 px-3">
                      <button
                        type="button"
                        onClick={() => deleteVariant(i)}
                        className="text-[#C9C6D6] hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {matrix.length > 0 && (
          <button
            type="button"
            onClick={saveMatrix}
            disabled={isSavingMatrix}
            className="w-full flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-bold py-2.5 rounded-lg text-sm transition-colors"
          >
            {isSavingMatrix ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {isSavingMatrix ? "Saving Combinations..." : `Save ${matrix.length} Combinations`}
          </button>
        )}
      </div>
    </div>
  );
}

// ---- Sub-component: Variant Group Item ----
function VariantGroupItem({ group, groupIndex, isExpanded, onToggle, onRemoveGroup, onAddOption, onRemoveOption, onUpdateOptionImage, onRemoveOptionImage }: { group: any; groupIndex: number; isExpanded: boolean; onToggle: () => void; onRemoveGroup: () => void; onAddOption: (opt: any) => void; onRemoveOption: (oi: number) => void; onUpdateOptionImage: (oi: number, file: File, preview: string) => void; onRemoveOptionImage: (oi: number) => void; }) {
  const [optionInput, setOptionInput] = useState("");
  const [colorHex, setColorHex] = useState("#000000");
  const isColor = group.name.toLowerCase().includes("color") || group.name.toLowerCase().includes("colour");
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  function handleAdd() {
    if (!optionInput.trim()) return;
    onAddOption({ value: optionInput.trim(), colorHex: isColor ? colorHex : undefined });
    setOptionInput("");
  }

  function handleImageUpload(optionIndex: number, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    onUpdateOptionImage(optionIndex, file, previewUrl);
    e.target.value = "";
  }

  return (
    <div className="bg-[#1D2244] rounded-xl border border-[rgba(201,198,214,0.14)] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 cursor-pointer" onClick={onToggle}>
        <div className="flex items-center gap-2">
          {group.id && <span className="w-2 h-2 rounded-full bg-[#C8FF1F] flex-shrink-0" title="Saved to DB" />}
          <span className="text-[#C9C6D6] font-medium">{group.name}</span>
          <span className="text-xs text-[#C9C6D6]">{group.options.length} option{group.options.length !== 1 ? "s" : ""}</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={(e) => { e.stopPropagation(); onRemoveGroup(); }} className="text-[#C9C6D6] hover:text-red-400 p-1">
            <Trash2 className="w-4 h-4" />
          </button>
          {isExpanded ? <ChevronUp className="w-4 h-4 text-[#C9C6D6]" /> : <ChevronDown className="w-4 h-4 text-[#C9C6D6]" />}
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-[rgba(201,198,214,0.14)] pt-4">
          {group.options.length > 0 && (
            <div className="space-y-2">
              {group.options.map((opt: any, oi: number) => (
                <div key={oi} className="flex items-center gap-3 bg-[#101329] rounded-lg px-3 py-2">
                  {opt.colorHex && (
                    <div className="w-5 h-5 rounded-full border border-[rgba(201,198,214,0.14)] flex-shrink-0" style={{ backgroundColor: opt.colorHex }} />
                  )}
                  <span className="text-[#C9C6D6] text-sm flex-1">{opt.value}</span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button type="button" onClick={() => onRemoveOption(oi)} className="text-[#C9C6D6] hover:text-red-400 transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            {isColor && (
              <input type="color" value={colorHex} onChange={(e) => setColorHex(e.target.value)} className="w-10 h-10 rounded-lg border border-[rgba(201,198,214,0.14)] bg-[#101329] cursor-pointer p-0.5 flex-shrink-0" />
            )}
            <input value={optionInput} onChange={(e) => setOptionInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAdd()} placeholder={`Add ${group.name} option...`} className="flex-1 bg-[#101329] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2 text-[#C9C6D6] placeholder-[#9995AD]/50 focus:outline-none focus:border-[#C8FF1F] text-sm" />
            <button type="button" onClick={handleAdd} className="bg-[rgba(255,255,255,0.1)] hover:bg-[rgba(255,255,255,0.2)] text-[#C9C6D6] px-3 py-2 rounded-lg text-sm transition-colors">Add</button>
          </div>
        </div>
      )}
    </div>
  );
}
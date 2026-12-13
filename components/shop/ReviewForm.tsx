"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Star, Loader2, Image as ImageIcon, X } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function ReviewForm({
  productSlug,
  onSubmitted,
}: {
  productSlug: string;
  onSubmitted: () => void;
}) {
  const { data: session } = useSession();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []).slice(0, 3 - images.length);
    setImages((prev) => [...prev, ...files]);
    setPreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (rating === 0) {
      setError("Please select a star rating.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const uploadedUrls: string[] = [];
      for (const file of images) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "reviews");
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadData = await uploadRes.json();
        if (uploadData.url) uploadedUrls.push(uploadData.url);
      }

      const res = await fetch(`/api/products/${productSlug}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, title, body, images: uploadedUrls }),
      });

      const result = await res.json();

      if (res.ok) {
        setRating(0);
        setTitle("");
        setBody("");
        setImages([]);
        setPreviews([]);
        toast.success("Review Submitted!", { description: "Your review will be visible once approved by the admin." });
        onSubmitted();
      } else {
        setError(result.error || result.message || "Something went wrong. Please try again.");
      }
    } catch (err: any) {
      setError(err.message || "Network error");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!session?.user) {
    return (
      <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 text-center">
        <p className="text-[#C9C6D6] mb-3">Sign in to write a review</p>
        <Link href="/login" className="inline-block bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold py-2 px-6 rounded-lg text-sm transition-colors">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <>
      

      <form onSubmit={handleSubmit} className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-6 space-y-4">
        <h3 className="text-[#C9C6D6] font-bold">Write a Review</h3>

        {error && (
  <div className={`p-3 rounded-lg border ${
    error.includes("already reviewed")
      ? "bg-[#C8FF1F]/10 border-[#C8FF1F]/20"
      : "bg-red-500/10 border-red-500/20"
  }`}>
    <p className={`text-sm ${error.includes("already reviewed") ? "text-[#C8FF1F]" : "text-red-400"}`}>
      {error}
    </p>
  </div>
)}


        <div>
          <label className="block text-sm text-[#C9C6D6] mb-2">Your Rating</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)}
                className="transition-transform hover:scale-110">
                <Star className={`w-8 h-8 ${star <= (hoverRating || rating) ? "text-[#C8FF1F] fill-current" : "text-[#9995AD]"}`} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="review-title" className="block text-sm text-[#C9C6D6] mb-1">Review Title <span className="text-[#C9C6D6]">(optional)</span></label>
          <input id="review-title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Summarize your experience"
            className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm" />
        </div>

        <div>
          <label htmlFor="review-body" className="block text-sm text-[#C9C6D6] mb-1">Your Review <span className="text-[#C9C6D6]">(optional)</span></label>
          <textarea id="review-body" name="body" value={body} onChange={(e) => setBody(e.target.value)} rows={4} placeholder="Share how these study materials helped you"
            className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm resize-none" />
        </div>

        <div>
          <label htmlFor="review-img-input" className="block text-sm text-[#C9C6D6] mb-2">Add Photos <span className="text-[#C9C6D6]">(up to 3)</span></label>
          <div className="flex gap-2">
            {previews.map((url, i) => (
              <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)} aria-label="Remove photo" className="absolute top-0.5 right-0.5 bg-[#161A35]/85 rounded-full p-0.5">
                  <X className="w-3 h-3 text-[#C9C6D6]" />
                </button>
              </div>
            ))}
            {images.length < 3 && (
              <button type="button" onClick={() => document.getElementById("review-img-input")?.click()}
                aria-label="Add review photo"
                className="w-16 h-16 border border-[rgba(201,198,214,0.14)] hover:border-[#C8FF1F] rounded-lg flex items-center justify-center transition-colors">
                <ImageIcon className="w-5 h-5 text-[#C9C6D6]" />
              </button>
            )}
            <input id="review-img-input" name="reviewImages" type="file" accept="image/*" multiple className="hidden" onChange={handleImageSelect} />
          </div>
        </div>

        <button type="submit" disabled={isSubmitting}
          className="flex items-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] disabled:opacity-50 text-[#161A35] font-bold py-2.5 px-6 rounded-lg text-sm transition-colors">
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Submit Review
        </button>
      </form>
    </>
  );
}
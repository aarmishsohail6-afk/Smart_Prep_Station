"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import ProductCard from "@/components/shop/ProductCard";
import ProductCardSkeleton from "@/components/shop/ProductCardSkeleton";
import { ChevronDown, SlidersHorizontal, Search, Sparkles, X, ArrowRight } from "lucide-react";

const SORT_OPTIONS = [
  { value: "newest",     label: "Newest First"       },
  { value: "price-asc",  label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc",   label: "Name A-Z"           },
];

// ─── Did You Mean Banner ──────────────────────────────────────────────────────

function DidYouMeanBanner({
  corrected,
  original,
  suggestions,
  resultsCount,
  onUseCorrection,
  onUseOriginal,
  onDismiss,
}: {
  corrected:       string;
  original:        string;
  suggestions:     string[];
  resultsCount:    number;
  onUseCorrection: () => void;
  onUseOriginal:   () => void;
  onDismiss:       () => void;
}) {
  return (
    <div className="mb-6 bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-4 space-y-3 shadow-sps-card">
      {/* Main correction line */}
      <div className="flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-[#C8FF1F] shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          {resultsCount > 0 ? (
            <p className="text-[#C9C6D6] text-sm">
              Showing results for{" "}
              <span className="text-[#C9C6D6] font-semibold">"{corrected}"</span>
              {" — "}
              <button onClick={onUseOriginal}
                className="text-[#C8FF1F] hover:underline text-sm">
                Search instead for "{original}"
              </button>
            </p>
          ) : (
            <div className="space-y-2">
              <p className="text-[#C9C6D6] text-sm">
                No results for <span className="text-[#C9C6D6] font-semibold">"{original}"</span>.
              </p>
              <p className="text-[#C9C6D6] text-sm">
                Did you mean{" "}
                <button onClick={onUseCorrection}
                  className="text-[#C8FF1F] font-semibold hover:underline hover:shadow-sps-glow-sm">
                  "{corrected}"
                </button>
                ?
              </p>
              <button onClick={onUseCorrection}
                className="flex items-center justify-center gap-2 bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold text-sm px-5 py-2.5 rounded-full transition-colors hover:shadow-sps-glow w-fit">
                <Search className="w-4 h-4" /> Search "{corrected}"
              </button>
            </div>
          )}
        </div>
        <button onClick={onDismiss} className="text-[#C9C6D6] hover:text-[#C9C6D6] transition-colors shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Related search chips */}
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-3 border-t border-[rgba(201,198,214,0.14)] mt-3">
          <span className="text-[#9995AD] text-xs self-center">Related:</span>
          {suggestions.map((s) => (
            <button key={s}
              onClick={() => { window.location.href = `/search?q=${encodeURIComponent(s)}`; }}
              className="flex items-center gap-1 bg-[#101329] hover:bg-[#252B54] text-[#C9C6D6] text-xs px-3 py-1.5 rounded-full transition-colors">
              {s}
              <ArrowRight className="w-3 h-3 text-[#9995AD]" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Search Results Content ───────────────────────────────────────────────────

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const router       = useRouter();

  const q        = searchParams.get("q")        || "";
  const original = searchParams.get("original") || ""; 
  const sort     = searchParams.get("sort")     || "newest";
  const minprice = searchParams.get("minprice") || "";
  const maxprice = searchParams.get("maxprice") || "";
  const inStock  = searchParams.get("inStock")  || "";
  const page     = parseInt(searchParams.get("page") || "1");

  const [products,     setProducts]     = useState<any[]>([]);
  const [pagination,   setPagination]   = useState<any>(null);
  const [isLoading,    setIsLoading]    = useState(true);
  const [showFilters,  setShowFilters]  = useState(false);

  const [correction,   setCorrection]   = useState<{ corrected: string; suggestions: string[] } | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => { setBannerDismissed(false); setCorrection(null); }, [q]);

  useEffect(() => {
    if (!q) return;
    fetchResults();
  }, [q, sort, minprice, maxprice, inStock, page]);

  async function fetchResults() {
    setIsLoading(true);

    const [spellRes, productsRes] = await Promise.all([
      fetch("/api/spell-check", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ query: q }),
      }),
      fetch(`/api/products?${new URLSearchParams({
        page:    page.toString(),
        limit:   "12",
        sort,
        search:  q,
        ...(minprice && { minprice }),
        ...(maxprice && { maxprice }),
        ...(inStock  && { inStock  }),
      })}`),
    ]);

    const [spellData, productsData] = await Promise.all([
      spellRes.json(),
      productsRes.json(),
    ]);

    if (productsData.success) {
      setProducts(productsData.data);
      setPagination(productsData.pagination);
    }

    if (spellData.success && spellData.data?.isCorrected) {
      setCorrection({
        corrected:   spellData.data.corrected,
        suggestions: spellData.data.suggestions || [],
      });
    }

    setIsLoading(false);
  }

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else        params.delete(key);
    params.delete("page");
    params.delete("original"); 
    router.push(`/search?${params.toString()}`);
  }

  function searchWith(newQ: string) {
    router.push(`/search?q=${encodeURIComponent(newQ)}`);
  }

  const displayQuery  = q;
  const wasAutoCorrected = !!original && original !== q;

  const showBanner =
    !bannerDismissed &&
    (
      (wasAutoCorrected) ||
      (correction && correction.corrected.toLowerCase() !== q.toLowerCase())
    );

  const bannerCorrected   = wasAutoCorrected ? q        : correction?.corrected   || "";
  const bannerOriginal    = wasAutoCorrected ? original : q;
  const bannerSuggestions = correction?.suggestions || [];

  return (
    <div className="min-h-screen bg-[#161A35]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#C9C6D6] text-sm mb-1">
              <Search className="w-4 h-4" />
              Search results for
            </div>
            <h1 className="text-2xl font-bold text-[#C9C6D6]">"{displayQuery}"</h1>
            {pagination && (
              <p className="text-[#C9C6D6] text-sm mt-1">
                {pagination.total ?? pagination.total ?? 0} products found
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <select value={sort} onChange={(e) => updateParam("sort", e.target.value)}
                className="appearance-none bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-4 py-2.5 pr-8 text-[#C9C6D6] text-sm focus:outline-none focus:border-[#C8FF1F] cursor-pointer">
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-[#C9C6D6] pointer-events-none" />
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 border rounded-lg px-4 py-2.5 text-sm font-medium transition-colors md:hidden ${
                showFilters ? "border-[#C8FF1F] text-[#C8FF1F]" : "border-[rgba(201,198,214,0.14)] text-[#C9C6D6]"
              }`}>
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </button>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Filters sidebar */}
          {/* Mobile Overlay */}
            {showFilters && (
              <div 
                className="fixed inset-0 bg-[#161A35]/85 z-40 md:hidden" 
                onClick={() => setShowFilters(false)}
              />
            )}
            
            <aside
              className={`fixed inset-y-0 right-0 z-50 bg-[#1D2244] md:bg-transparent w-72 md:w-64 shrink-0 overflow-y-auto md:overflow-visible transition-transform duration-300 md:static flex flex-col ${
                showFilters ? "translate-x-0 shadow-2xl" : "translate-x-full md:translate-x-0"
              }`}
            >
              <div className="flex-1 p-6 md:p-0 space-y-6 pb-24 md:pb-0">
                <div className="flex items-center justify-between md:hidden">
                  <h2 className="text-[#C9C6D6] font-bold text-lg">Filters</h2>
                  <button onClick={() => setShowFilters(false)} className="text-[#9995AD] hover:text-[#C9C6D6] p-2">
                    <X className="w-5 h-5" />
                  </button>
                </div>
            <div>
              <h3 className="text-[#C9C6D6] font-medium mb-3">Price Range (PKR)</h3>
              <div className="flex gap-2">
                <input type="number" value={minprice}
                  onChange={(e) => updateParam("minprice", e.target.value)}
                  placeholder="Min"
                  className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm" />
                <input type="number" value={maxprice}
                  onChange={(e) => updateParam("maxprice", e.target.value)}
                  placeholder="Max"
                  className="w-full bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-lg px-3 py-2 text-[#C9C6D6] placeholder-[#9995AD] focus:outline-none focus:border-[#C8FF1F] text-sm" />
              </div>
            </div>
          
                <div className="md:hidden sticky bottom-0 left-0 right-0 p-4 bg-[#1D2244] mt-auto flex flex-col gap-3 border-0 outline-none ring-0">
                  <button
                    onClick={() => setShowFilters(false)}
                    className="w-full bg-[#C8FF1F] text-[#161A35] font-bold py-3 rounded-xl border-0 outline-none ring-0"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </aside>

          {/* Results */}
          <div className="flex-1">
            {/* ── Did You Mean banner ── */}
            {showBanner && bannerCorrected && (
              <DidYouMeanBanner
                corrected={bannerCorrected}
                original={bannerOriginal}
                suggestions={bannerSuggestions}
                resultsCount={products.length}
                onUseCorrection={() => searchWith(bannerCorrected)}
                onUseOriginal={() => searchWith(bannerOriginal)}
                onDismiss={() => setBannerDismissed(true)}
              />
            )}

            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-[#C9C6D6] text-lg mb-2">No products found for "{q}"</p>
                {correction && (
                  <button onClick={() => searchWith(correction.corrected)}
                    className="mt-3 flex items-center justify-center gap-2 mx-auto bg-[#C8FF1F] hover:bg-[#B4EA10] text-[#161A35] font-bold text-sm px-6 py-3 rounded-full transition-colors hover:shadow-sps-glow w-fit">
                    <Search className="w-4 h-4" /> Try "{correction.corrected}"
                  </button>
                )}
                {!correction && (
                  <p className="text-[#9995AD] text-sm mt-1">Try different keywords or browse all products.</p>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {pagination && (pagination.totalPages ?? pagination.totalPages) > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <button onClick={() => updateParam("page", (page - 1).toString())}
                      disabled={page === 1}
                      className="px-4 py-2 rounded-lg border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] disabled:opacity-40 text-sm transition-colors">
                      Previous
                    </button>
                    <span className="text-[#C9C6D6] text-sm">
                      Page {page} of {pagination.totalPages ?? pagination.totalPages}
                    </span>
                    <button onClick={() => updateParam("page", (page + 1).toString())}
                      disabled={page === (pagination.totalPages ?? pagination.totalPages)}
                      className="px-4 py-2 rounded-lg border border-[rgba(201,198,214,0.14)] text-[#C9C6D6] hover:text-[#C9C6D6] disabled:opacity-40 text-sm transition-colors">
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#161A35] p-8">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-7xl mx-auto">
          {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      </div>
    }>
      <SearchResultsContent />
    </Suspense>
  );
}
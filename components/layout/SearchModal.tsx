"use client";

import { useState, useEffect, useRef } from "react";
import { useUIStore } from "@/store/ui";
import { useRouter } from "next/navigation";
import { Search, X, Loader2, Clock, ArrowRight } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { formatPrice, highlightMatch } from "@/lib/utils";
import Link from "next/link";
import { preloadProduct } from "@/lib/preloadProduct";
import "./search-modal.css";

interface SearchResult {
  id: string;
  name: string;
  slug: string;
  regularPrice: number;
  salePrice?: number;
  category?: { name: string };
  media: { url: string }[];
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const parts = highlightMatch(text, query);
  return (
    <>
      {parts.map((part, i) =>
        part.isMatch ? (
          <span key={i} className="sm-hl">
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </>
  );
}

export default function SearchModal() {
  const { isSearchOpen, closeSearch } = useUIStore();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [opening, setOpening] = useState<string | null>(null); // slug being loaded before we navigate
  
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
      const saved = localStorage.getItem("recentSearches");
      if (saved) setRecentSearches(JSON.parse(saved));

      
    } else {
      setTimeout(() => {
        setQuery("");
        setResults([]);
      }, 300);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeSearch();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isSearchOpen, closeSearch]);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults([]);
      return;
    }
    searchProducts(debouncedQuery);
  }, [debouncedQuery]);

  async function searchProducts(q: string) {
    setIsLoading(true);
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&limit=5`);
    const data = await res.json();
    if (data.success) setResults(data.data);
    setIsLoading(false);
  }

  function saveRecentSearch(q: string) {
    const updated = [q, ...recentSearches.filter((s) => s !== q)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    saveRecentSearch(query.trim());
    closeSearch();
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  // Load the product + its cover first, then change page, so the book opens with its cover already showing.
  async function handleResultClick(e: React.MouseEvent, result: SearchResult) {
    e.preventDefault();
    if (opening) return;
    setOpening(result.slug);
    saveRecentSearch(result.name);
    await preloadProduct(result.slug);
    setOpening(null);
    closeSearch();
    router.push(`/products?open=${encodeURIComponent(result.slug)}`);
  }

  function handleClear() {
    setQuery("");
    setResults([]);
    inputRef.current?.focus();
  }

  function handleRemoveRecentSearch(e: React.MouseEvent, q: string) {
    e.stopPropagation();
    const updated = recentSearches.filter(s => s !== q);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  }

  const hasQuery = query.trim().length > 0;

  return (
    <div
      className={`sm-root ${isSearchOpen ? "open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Search the storefront"
      aria-hidden={!isSearchOpen}
    >
      <div className="sm-scrim" onClick={closeSearch} />

      <div className="sm-card">
        <span className="sm-ribbon" aria-hidden="true" />
        <button type="button" className="sm-close" onClick={closeSearch} aria-label="Close search">
          <X size={18} strokeWidth={2} />
        </button>

        <div className="sm-eyebrow">The Catalogue</div>
        <h2 className="sm-title">
          What are you <em>looking for?</em>
        </h2>

        <form onSubmit={handleSearch}>
          <div className="sm-field">
            <Search className="lead" size={19} strokeWidth={1.75} />
            <input
              ref={inputRef}
              id="global-search-input"
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search study materials and products"
              className="sm-input"
              autoComplete="off"
            />
            <div className="sm-tools">
              {isLoading && <Loader2 className="sm-spin" size={18} />}
              {hasQuery && !isLoading && (
                <button type="button" className="sm-clear" onClick={handleClear} aria-label="Clear search">
                  Clear
                </button>
              )}
              <button type="submit" className="sm-go" aria-label="Search">
                <ArrowRight size={18} strokeWidth={2} />
              </button>
            </div>
          </div>
        </form>

        <div className="sm-list">
          {results.length > 0 && (
            <div>
              <p className="sm-cap">Products</p>
              {results.map((result, i) => (
                <Link
                  key={result.id}
                  href={`/products?open=${encodeURIComponent(result.slug)}`}
                  onClick={(e) => handleResultClick(e, result)}
                  aria-busy={opening === result.slug}
                  className="sm-row"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <div className="sm-thumb">
                    {result.media[0] && <img src={result.media[0].url} alt={result.name} />}
                  </div>
                  <div className="txt">
                    <p className="sm-name">
                      <HighlightedText text={result.name} query={debouncedQuery} />
                    </p>
                    <div className="sm-meta">
                      {result.category && <span>{result.category.name}</span>}
                      <span className="sm-price">{formatPrice(result.salePrice || result.regularPrice)}</span>
                    </div>
                  </div>
                  {opening === result.slug ? <Loader2 className="sm-spin" size={17} /> : <ArrowRight className="arrow" size={17} />}
                </Link>
              ))}
              {hasQuery && (
                <button
                  type="button"
                  className="sm-all"
                  onClick={() => {
                    saveRecentSearch(query.trim());
                    closeSearch();
                    router.push(`/products?search=${encodeURIComponent(query.trim())}`);
                  }}
                >
                  <Search size={15} />
                  See all results for &ldquo;{query}&rdquo;
                </button>
              )}
            </div>
          )}

          {!hasQuery && recentSearches.length > 0 && (
            <div>
              <p className="sm-cap">Recently turned to</p>
              {recentSearches.map((search, i) => (
                <div
                  key={search}
                  className="sm-row"
                  style={{ "--i": i } as React.CSSProperties}
                  onClick={() => setQuery(search)}
                >
                  <Clock className="ico" size={16} />
                  <span className="txt">{search}</span>
                  <button
                    type="button"
                    className="rm"
                    onClick={(e) => handleRemoveRecentSearch(e, search)}
                    aria-label={`Remove ${search}`}
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {query.length >= 2 && results.length === 0 && !isLoading && (
            <div className="sm-empty">
              <p>
                Nothing filed under <em>&ldquo;{query}&rdquo;</em>
              </p>
              <small>Try a different keyword or a shorter word.</small>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

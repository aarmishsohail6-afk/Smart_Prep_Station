
const fs = require("fs");
const file = "c:/Users/sohail/Desktop/trendify/components/layout/SearchModal.tsx";

const code = `"use client";

import { useState, useEffect, useRef } from "react";
import { useUIStore } from "@/store/ui";
import { useRouter } from "next/navigation";
import { Search, X, Loader2, Clock, ArrowRight, TrendingUp } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { formatPrice, highlightMatch } from "@/lib/utils";
import Link from "next/link";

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
          <span key={i} className="text-[#F7FF00] font-semibold">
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
  const [popularSearches, setPopularSearches] = useState<{ query: string; count: number }[]>([]);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
      const saved = localStorage.getItem("recentSearches");
      if (saved) setRecentSearches(JSON.parse(saved));

      fetch("/api/search/popular")
        .then((r) => r.json())
        .then((data) => {
          if (data.success) setPopularSearches(data.data);
        });
    } else {
      setTimeout(() => {
        setQuery("");
        setResults([]);
      }, 300);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults([]);
      return;
    }
    searchProducts(debouncedQuery);
  }, [debouncedQuery]);

  async function searchProducts(q: string) {
    setIsLoading(true);
    const res = await fetch(\`/api/search?q=\${encodeURIComponent(q)}&limit=5\`);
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
    router.push(\`/search?q=\${encodeURIComponent(query.trim())}\`);
  }

  function handleResultClick(result: SearchResult) {
    saveRecentSearch(result.name);
    closeSearch();
  }

  function handleClear() {
    setQuery("");
    setResults([]);
    inputRef.current?.focus();
  }

  const showDropdown = isSearchOpen && (query || recentSearches.length > 0 || popularSearches.length > 0);

  return (
    <div 
      className={\`fixed inset-0 z-50 flex flex-col items-center px-4 transition-all duration-500 \${
        isSearchOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }\`}
    >
      <div
        className={\`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-500 \${
          isSearchOpen ? "opacity-100" : "opacity-0"
        }\`}
        onClick={closeSearch}
      />

      <button 
        onClick={closeSearch}
        className={\`absolute top-6 right-6 md:top-8 md:right-8 w-12 h-12 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-all shadow-lg z-50 \${
          isSearchOpen ? "scale-100 opacity-100 delay-200" : "scale-75 opacity-0"
        }\`}
      >
        <X className="w-6 h-6 text-[#0C064D]" strokeWidth={2.5} />
      </button>

      <div 
        className={\`relative z-10 w-full max-w-2xl flex flex-col items-center text-center mt-24 md:mt-32 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] \${
          isSearchOpen ? "translate-y-0" : "-translate-y-12"
        }\`}
      >
        <h2 className="text-white font-serif text-3xl md:text-4xl mb-8">
          What are you looking for?
        </h2>
        
        <form onSubmit={handleSearch} className="w-full">
          <div className="relative flex items-center">
            <Search className="absolute left-6 w-6 h-6 text-gray-400" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type your Product"
              className={\`w-full h-16 bg-white rounded-full pl-16 pr-14 text-gray-900 text-lg outline-none border-[3px] transition-colors shadow-xl \${
                query ? "border-[#F7FF00]" : "border-transparent focus:border-[#F7FF00]"
              }\`}
            />
            {isLoading && (
              <Loader2 className="absolute right-6 w-5 h-5 text-gray-400 animate-spin" />
            )}
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-4 mt-6">
            <button 
              type="submit"
              className="bg-[#F7FF00] hover:bg-[#e6ed00] text-[#0C064D] font-bold py-3 px-8 rounded-full transition-colors"
            >
              Search
            </button>
            <button 
              type="button"
              onClick={handleClear}
              className="bg-transparent border border-white text-white font-bold py-3 px-8 rounded-full hover:bg-white/10 transition-colors"
            >
              Clear Search
            </button>
          </div>
        </form>

        <div 
          className={\`w-full mt-8 transition-all duration-500 ease-out \${
            showDropdown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none hidden"
          }\`}
        >
          <div className="max-h-[45vh] overflow-y-auto w-full max-w-xl mx-auto text-left">
            {results.length > 0 && (
              <div>
                <p className="text-[#8B8B8B] text-xs px-5 py-3 border-b border-white/20 uppercase tracking-wider font-bold">
                  Products
                </p>
                {results.map((result) => (
                  <Link
                    key={result.id}
                    href={\`/products/\${result.slug}\`}
                    onClick={() => handleResultClick(result)}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-white/10 rounded-xl transition-colors"
                  >
                    <div className="w-12 h-12 bg-white/10 rounded-lg overflow-hidden shrink-0">
                      {result.media[0] && (
                        <img
                          src={result.media[0].url}
                          alt={result.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">
                        <HighlightedText text={result.name} query={debouncedQuery} />
                      </p>
                      <div className="flex items-center gap-2">
                        {result.category && (
                          <span className="text-[#8B8B8B] text-xs">
                            {result.category.name}
                          </span>
                        )}
                        <span className="text-[#F7FF00] text-xs font-bold">
                          {formatPrice(result.salePrice || result.regularPrice)}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/50 shrink-0" />
                  </Link>
                ))}
                {query && (
                  <button
                    onClick={handleSearch}
                    className="w-full flex items-center justify-center gap-2 px-5 py-4 text-[#F7FF00] hover:bg-white/10 rounded-xl transition-colors text-sm font-medium mt-2"
                  >
                    <Search className="w-4 h-4" />
                    See all results for "{query}"
                  </button>
                )}
              </div>
            )}

            {!query && recentSearches.length > 0 && (
              <div className="mb-6">
                <p className="text-white/70 text-xs px-2 py-2 border-b border-white/10 uppercase tracking-widest font-bold mb-2">
                  Recent Searches
                </p>
                {recentSearches.map((search) => (
                  <button
                    key={search}
                    onClick={() => setQuery(search)}
                    className="w-full flex items-center gap-3 px-2 py-3 hover:bg-white/10 rounded-xl transition-colors text-left group"
                  >
                    <Clock className="w-4 h-4 text-white/40 group-hover:text-[#F7FF00]" />
                    <span className="text-white text-sm">{search}</span>
                  </button>
                ))}
              </div>
            )}

            {!query && popularSearches.length > 0 && (
              <div>
                <p className="text-white/70 text-xs px-2 py-2 border-b border-white/10 uppercase tracking-widest font-bold mb-4">
                  Popular Searches
                </p>
                <div className="flex flex-wrap gap-2 px-2">
                  {popularSearches.map(({ query: q }) => (
                    <button
                      key={q}
                      onClick={() => setQuery(q)}
                      className="flex items-center gap-2 bg-white/10 hover:bg-[#F7FF00] text-white hover:text-[#0C064D] font-medium text-sm px-4 py-2 rounded-full transition-colors group"
                    >
                      <TrendingUp className="w-4 h-4 text-white/40 group-hover:text-[#0C064D]" />
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {query.length >= 2 && results.length === 0 && !isLoading && (
              <div className="px-5 py-10 text-center">
                <p className="text-white text-lg">No products found for "{query}"</p>
                <p className="text-white/60 text-sm mt-2">
                  Try different keywords
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
`;

fs.writeFileSync(file, code);


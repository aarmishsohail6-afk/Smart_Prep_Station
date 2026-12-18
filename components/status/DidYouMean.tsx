"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

/** Offers a spelling correction (same spell-check API the old search page used). */
export default function DidYouMean({ query }: { query: string }) {
  const [word, setWord] = useState("");

  useEffect(() => {
    let live = true;
    setWord("");
    fetch("/api/spell-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    })
      .then((r) => r.json())
      .then((d) => live && d.data?.isCorrected && setWord(d.data.corrected))
      .catch(() => {});
    return () => { live = false; };
  }, [query]);

  if (!word) return null;
  return (
    <p className="st-did">
      Did you mean <Link href={`/search?q=${encodeURIComponent(word)}`}>{word}</Link>?
    </p>
  );
}

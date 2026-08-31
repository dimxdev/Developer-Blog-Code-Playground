import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";

const API_URL = import.meta.env.PUBLIC_API_URL;
const DEBOUNCE_MS = 300;

interface Result {
  slug: string;
  title: string;
  excerpt: string;
}

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setOpen(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(() => {
      fetch(`${API_URL}/api/search?q=${encodeURIComponent(trimmed)}`)
        .then((res) => (res.ok ? res.json() : { results: [] }))
        .then((data) => {
          setResults(data.results ?? []);
          setOpen(true);
        })
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative w-full max-w-xs">
      <div className="flex items-center gap-2 rounded-md border border-border bg-bg px-3 py-1.5 focus-within:outline-2 focus-within:outline-accent-text">
        <Search size={16} className="text-fg-muted" />
        <input
          type="search"
          placeholder="Cari artikel..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setOpen(true)}
          className="w-full bg-transparent text-sm outline-none placeholder:text-fg-muted"
        />
      </div>

      {open && (
        <div className="absolute top-full mt-2 w-full rounded-md border border-border bg-bg shadow-lg">
          {loading && <p className="px-3 py-2 text-sm text-fg-muted">Mencari...</p>}
          {!loading && results.length === 0 && (
            <p className="px-3 py-2 text-sm text-fg-muted">Tidak ada hasil.</p>
          )}
          {!loading && results.length > 0 && (
            <ul className="max-h-80 overflow-y-auto py-1">
              {results.map((result) => (
                <li key={result.slug}>
                  <a
                    href={`/blog/${result.slug}`}
                    className="block px-3 py-2 text-sm hover:bg-accent/10"
                  >
                    <p className="font-medium">{result.title}</p>
                    <p className="truncate text-xs text-fg-muted">{result.excerpt}</p>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

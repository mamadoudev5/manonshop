"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { SearchIcon } from "@/components/ui/icons";
import { formatFCFA } from "@/lib/utils";

type Suggestion = { slug: string; name: string; price: number; imageUrl: string | null };

export function HeaderSearch() {
  const router = useRouter();
  const listId = useId();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        if (!res.ok) return;
        const data = (await res.json()) as { results: Suggestion[] };
        setResults(data.results);
        setActive(-1);
      } catch {
        // Requête annulée ou réseau coupé : conserver l'affichage actuel.
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const showList = open && q.trim().length >= 2 && results.length > 0;

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") return setOpen(false);
    if (!showList) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index <= 0 ? results.length - 1 : index - 1));
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      const picked = results[active];
      if (picked) {
        setOpen(false);
        router.push(`/produit/${picked.slug}`);
      }
    }
  }

  return (
    <form
      ref={box}
      action="/boutique"
      role="search"
      className="relative order-last w-full md:order-none md:mx-auto md:w-auto md:flex-1 md:max-w-xl"
    >
      <div className="flex h-12 items-center rounded-full border border-line bg-soft pl-5 pr-1.5">
        <label htmlFor="header-search" className="sr-only">Rechercher un produit</label>
        <input
          id="header-search"
          name="q"
          type="search"
          value={q}
          onChange={(event) => {
            setQ(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          maxLength={60}
          placeholder="Rechercher un produit"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          aria-label="Lancer la recherche"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white transition-colors hover:bg-brand-dark"
        >
          <SearchIcon className="h-4 w-4" />
        </button>
      </div>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-line bg-white shadow-lg"
        >
          {results.map((result, index) => (
            <li key={result.slug} id={`${listId}-${index}`} role="option" aria-selected={index === active}>
              <Link
                href={`/produit/${result.slug}`}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 text-sm ${index === active ? "bg-soft" : "hover:bg-soft"}`}
              >
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-soft text-sm font-extrabold text-brand/40">
                  {result.imageUrl ? (
                    <Image src={result.imageUrl} alt="" fill sizes="40px" className="object-cover" />
                  ) : (
                    result.name.charAt(0)
                  )}
                </span>
                <span className="min-w-0 flex-1 truncate font-semibold text-navy">{result.name}</span>
                <span className="shrink-0 font-bold text-brand">{formatFCFA(result.price)}</span>
              </Link>
            </li>
          ))}
          <li role="presentation" className="border-t border-line">
            <Link
              href={`/boutique?q=${encodeURIComponent(q.trim())}`}
              onClick={() => setOpen(false)}
              className="block px-4 py-3 text-center text-sm font-bold text-brand hover:bg-soft"
            >
              Voir tous les résultats
            </Link>
          </li>
        </ul>
      )}
    </form>
  );
}

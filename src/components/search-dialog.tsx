import { useNavigate } from '@tanstack/react-router';
import { useFetchSearch } from 'fumadocs-core/search/client';
import { Search } from 'lucide-react';
import { type KeyboardEvent, useState } from 'react';
import { Dialog } from '@/components/dialog';

type Node = { type: string; value?: string; children?: Node[] };

/** Results arrive as formatted trees. The list only needs their text. */
const textOf = (node: Node): string =>
  node.value ?? node.children?.map(textOf).join('') ?? '';

export default function SearchDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const { search, onSearchChange, data, isLoading, error } = useFetchSearch();
  const [active, setActive] = useState(0);

  const results = search
    ? (data?.items ?? []).filter((item) => item.type !== 'table').slice(0, 12)
    : [];
  const current = Math.min(active, results.length - 1);

  const go = (url: string) => {
    onClose();
    void navigate({ href: url });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && results.length > 0) {
      event.preventDefault();
      const next = (current + step + results.length) % results.length;
      setActive(next);
      document
        .getElementById(`result-${next}`)
        ?.scrollIntoView({ block: 'nearest' });
    }
    const selected = results[current];
    if (event.key === 'Enter' && selected) {
      event.preventDefault();
      go(selected.url);
    }
  };

  return (
    <Dialog
      label="Search"
      onClose={onClose}
      className="mx-auto mt-[12vh] w-[min(40rem,calc(100vw-2rem))] overflow-hidden rounded-theme border bg-surface text-fg shadow-2xl backdrop:bg-bg/80"
    >
      <div className="flex items-center gap-3 border-b px-4">
        <Search
          className="size-4 shrink-0 text-muted"
          aria-hidden
        />
        <input
          type="search"
          role="combobox"
          aria-label="Search posts"
          aria-expanded={results.length > 0}
          aria-controls="search-results"
          aria-activedescendant={
            results.length > 0 ? `result-${current}` : undefined
          }
          data-autofocus
          autoComplete="off"
          placeholder="Search posts"
          className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted"
          value={search}
          onChange={(event) => {
            setActive(0);
            onSearchChange(event.target.value);
          }}
          onKeyDown={onKeyDown}
        />
      </div>

      <div
        id="search-results"
        role="listbox"
        aria-label="Results"
        className="max-h-[50vh] overflow-y-auto"
      >
        {results.map((result, index) => (
          <button
            key={result.id}
            id={`result-${index}`}
            type="button"
            role="option"
            tabIndex={-1}
            aria-selected={index === current}
            className="block w-full truncate px-4 py-2.5 text-left text-sm text-muted aria-selected:bg-accent aria-selected:text-on-accent data-[page=true]:font-semibold data-[page=true]:text-fg data-[page=true]:aria-selected:text-on-accent"
            data-page={result.type === 'page'}
            onPointerMove={() => setActive(index)}
            onClick={() => go(result.url)}
          >
            {result.type !== 'page' && <span aria-hidden>&ensp;↳ </span>}
            {textOf(result.hastContent as Node)}
          </button>
        ))}
      </div>

      <p
        role="status"
        className="px-4 py-3 text-sm text-muted empty:hidden"
      >
        {statusText()}
      </p>
    </Dialog>
  );

  function statusText() {
    if (error) return 'Search isn’t responding. Try again in a moment.';
    if (!search) return 'Try “theme” or “tooltip”.';
    if (results.length > 0) return null;
    return isLoading || data?.query !== search
      ? 'Searching…'
      : `No posts mention “${search}”.`;
  }
}

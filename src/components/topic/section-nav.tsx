export function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  return (
    <div className="sticky top-12 z-30 -mx-3 overflow-x-auto border-b bg-background/95 px-3 py-2 backdrop-blur sm:-mx-4 sm:px-4">
      <div className="flex w-max gap-1.5">
        {items.map((i) => (
          <a key={i.id} href={`#${i.id}`} className="rounded-full border px-3 py-1 text-xs whitespace-nowrap hover:bg-accent">
            {i.label}
          </a>
        ))}
      </div>
    </div>
  );
}

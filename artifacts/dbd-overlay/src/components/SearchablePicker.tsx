import { useEffect, useMemo, useRef, useState } from "react";

export type PickerOption = {
  id: string;
  label: string;
  sublabel?: string;
  imageUrl?: string;
};

export default function SearchablePicker({
  options,
  value,
  onChange,
  placeholder = "Search…",
  emptyText = "No matches",
}: {
  options: PickerOption[];
  value: string | null;
  onChange: (id: string | null) => void;
  placeholder?: string;
  emptyText?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.id === value) ?? null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.sublabel ?? "").toLowerCase().includes(q),
    );
  }, [options, query]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <button
        type="button"
        className="input"
        onClick={() => setOpen((v) => !v)}
        style={{
          textAlign: "left",
          display: "flex",
          alignItems: "center",
          gap: 10,
          cursor: "pointer",
          minHeight: 44,
        }}
      >
        {selected?.imageUrl ? (
          <img
            src={selected.imageUrl}
            alt=""
            style={{ width: 32, height: 32, objectFit: "cover", borderRadius: 4, flexShrink: 0 }}
          />
        ) : (
          <div
            style={{
              width: 32, height: 32, borderRadius: 4, flexShrink: 0,
              background: "var(--panel)", border: "1px dashed var(--border)",
            }}
          />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {selected ? selected.label : <span style={{ color: "var(--muted)" }}>{placeholder}</span>}
          </div>
          {selected?.sublabel && (
            <div style={{ fontSize: 11, color: "var(--muted)" }}>{selected.sublabel}</div>
          )}
        </div>
        <span style={{ color: "var(--muted)" }}>▾</span>
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            marginTop: 4,
            background: "var(--panel)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            zIndex: 30,
            boxShadow: "0 8px 24px rgba(0,0,0,.5)",
            maxHeight: 360,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <input
            autoFocus
            className="input"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ borderRadius: 0, border: "none", borderBottom: "1px solid var(--border)" }}
          />
          <div style={{ overflow: "auto", maxHeight: 300 }}>
            {filtered.length === 0 ? (
              <div style={{ padding: 12, color: "var(--muted)", fontSize: 13 }}>{emptyText}</div>
            ) : (
              filtered.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    onChange(o.id);
                    setOpen(false);
                    setQuery("");
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                    padding: "8px 10px",
                    background: o.id === value ? "var(--panel-2)" : "transparent",
                    border: "none",
                    borderBottom: "1px solid var(--border)",
                    color: "var(--text)",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--panel-2)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = o.id === value ? "var(--panel-2)" : "transparent")}
                >
                  {o.imageUrl ? (
                    <img src={o.imageUrl} alt="" style={{ width: 36, height: 36, objectFit: "cover", borderRadius: 4, flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: 36, height: 36, borderRadius: 4, background: "var(--panel-2)", border: "1px dashed var(--border)", flexShrink: 0 }} />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 14 }}>{o.label}</div>
                    {o.sublabel && <div style={{ fontSize: 11, color: "var(--muted)" }}>{o.sublabel}</div>}
                  </div>
                </button>
              ))
            )}
          </div>
          {selected && (
            <button
              type="button"
              onClick={() => { onChange(null); setOpen(false); }}
              style={{
                background: "transparent",
                color: "var(--muted)",
                border: "none",
                borderTop: "1px solid var(--border)",
                padding: "8px 10px",
                cursor: "pointer",
                fontSize: 12,
              }}
            >
              Clear selection
            </button>
          )}
        </div>
      )}
    </div>
  );
}

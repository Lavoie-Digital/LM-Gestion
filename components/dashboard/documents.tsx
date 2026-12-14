"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  FileArchive,
  FileImage,
  FileSpreadsheet,
  FileText,
  Folder,
  PenLine,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  categorize,
  categoryLabel,
  DOC_CATEGORIES,
  normalize,
  statusInfo,
  type DocCategoryKey,
  type DocStatus,
} from "@/lib/doc-categories";

/* ------------------------------------------------------------------ *
 * Documents du client — pensé d'abord pour le mobile.
 *   Accueil : à faire (à signer / à traiter) → dernier résumé mensuel →
 *             tuiles de catégories.
 *   Catégorie : documents groupés par mois, les plus récents d'abord.
 *   Recherche : dans tous les documents.
 * Les dossiers (aux noms variables) sont regroupés en catégories claires
 * par lib/doc-categories.
 * ------------------------------------------------------------------ */

export type DocMeta = {
  id: string;
  name: string;
  folder?: string;
  contentType: string;
  size: number;
  uploadedAt: string;
  url?: string;
  status?: DocStatus;
};

type Doc = DocMeta & { category: DocCategoryKey };

const PAGE = 15;
const NEW_DAYS = 7;

function fmtSize(bytes: number): string {
  if (!bytes) return "";
  const kb = bytes / 1024;
  return kb < 1024 ? `${Math.round(kb)} Ko` : `${(kb / 1024).toFixed(1)} Mo`;
}
function fmtDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("fr-CA", { day: "numeric", month: "short", year: "numeric" });
}
function monthKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Sans date";
  const label = d.toLocaleDateString("fr-CA", { month: "long", year: "numeric" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}
const isNew = (iso: string) => Date.now() - new Date(iso).getTime() < NEW_DAYS * 86_400_000;

/** Nom lisible : sans extension, tirets/soulignés → espaces. */
function displayName(name: string): string {
  return name.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_]+/g, " ").replace(/\s*-\s*/g, " – ").trim() || name;
}

function TypeIcon({ doc, className }: { doc: DocMeta; className?: string }) {
  const t = doc.contentType;
  const n = doc.name.toLowerCase();
  const Icon = t.startsWith("image/")
    ? FileImage
    : /zip|compressed/.test(t) || n.endsWith(".zip")
      ? FileArchive
      : /sheet|excel|csv/.test(t) || /\.(xlsx?|csv)$/.test(n)
        ? FileSpreadsheet
        : FileText;
  return <Icon className={className} strokeWidth={1.6} />;
}

function StatusBadge({ status }: { status?: DocStatus }) {
  const info = statusInfo(status);
  if (!info) return null;
  const cls = info.action
    ? "border-amber-300 bg-amber-50 text-amber-900"
    : status === "complete"
      ? "border-green-200 bg-green-50 text-green-800"
      : "border-line bg-paper-2 text-smoke";
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[0.65rem] font-medium ${cls}`}>
      {status === "a_signer" && <PenLine className="size-3" />}
      {info.label}
    </span>
  );
}

/** Ligne de document : toute la ligne est cliquable (grande zone tactile sur mobile). */
function DocRow({ d, showCategory }: { d: Doc; showCategory?: boolean }) {
  const content = (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-[3px] border border-line bg-paper-2/60 text-smoke">
        <TypeIcon doc={d} className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 break-words text-sm font-medium leading-snug text-ink">{displayName(d.name)}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-smoke">
          <span>{fmtDay(d.uploadedAt)}</span>
          {fmtSize(d.size) && <span>· {fmtSize(d.size)}</span>}
          {showCategory && <span>· {categoryLabel(d.category)}</span>}
          {isNew(d.uploadedAt) && (
            <span className="rounded-full bg-ink px-1.5 py-0.5 text-[0.6rem] font-medium uppercase tracking-wide text-paper">Nouveau</span>
          )}
          <StatusBadge status={d.status} />
        </span>
      </span>
      {d.url && <ChevronRight className="size-4 shrink-0 text-smoke" />}
    </>
  );
  return d.url ? (
    <a
      href={d.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-[3.5rem] items-center gap-3 rounded-[3px] px-2 py-2.5 transition-colors hover:bg-paper-2/60 active:bg-paper-2"
    >
      {content}
    </a>
  ) : (
    <div className="flex min-h-[3.5rem] items-center gap-3 px-2 py-2.5 opacity-70">{content}</div>
  );
}

/** Liste paginée (« Voir plus ») — évite d'afficher 150 fichiers d'un coup. */
function PagedList({ docs, grouped, showCategory }: { docs: Doc[]; grouped?: boolean; showCategory?: boolean }) {
  const [limit, setLimit] = useState(PAGE);
  const shown = docs.slice(0, limit);

  const groups: [string, Doc[]][] = [];
  for (const d of shown) {
    const key = grouped ? monthKey(d.uploadedAt) : "";
    const last = groups[groups.length - 1];
    if (last && last[0] === key) last[1].push(d);
    else groups.push([key, [d]]);
  }

  return (
    <div>
      {groups.map(([month, items]) => (
        <div key={month || "all"} className="mt-3 first:mt-0">
          {month && <p className="px-2 pb-1 text-[0.7rem] font-medium uppercase tracking-wide text-smoke/80">{month}</p>}
          <ul className="flex flex-col divide-y divide-line-soft">
            {items.map((d) => (
              <li key={d.id}>
                <DocRow d={d} showCategory={showCategory} />
              </li>
            ))}
          </ul>
        </div>
      ))}
      {docs.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((l) => l + PAGE)}
          className="mt-3 h-11 w-full rounded-[2px] border border-line text-sm text-ink transition-colors hover:bg-paper-2"
        >
          Voir plus ({docs.length - limit} autre{docs.length - limit > 1 ? "s" : ""})
        </button>
      )}
    </div>
  );
}

export function DocumentsSection({ docs: raw }: { docs: DocMeta[] }) {
  const [view, setView] = useState<DocCategoryKey | null>(null);
  const [query, setQuery] = useState("");

  const docs: Doc[] = useMemo(
    () =>
      raw
        .map((d) => ({ ...d, category: categorize(d.folder, d.name) }))
        .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)),
    [raw]
  );

  const byCategory = useMemo(() => {
    const m = new Map<DocCategoryKey, Doc[]>();
    for (const d of docs) (m.get(d.category) ?? m.set(d.category, []).get(d.category)!).push(d);
    return m;
  }, [docs]);

  const todo = docs.filter((d) => statusInfo(d.status)?.action);
  const latestSummary = byCategory.get("resumes")?.[0];

  const q = normalize(query);
  const results = q ? docs.filter((d) => normalize(`${d.name} ${categoryLabel(d.category)} ${d.folder ?? ""}`).includes(q)) : [];

  const header = (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-xl tracking-tight">Documents</h2>
        <p className="mt-1 text-xs text-smoke">Résumés, factures, baux et pièces déposés par votre gestionnaire</p>
      </div>
      {docs.length > 0 && (
        <span className="mono text-[0.6rem] uppercase tracking-[0.16em] text-smoke">
          {docs.length} fichier{docs.length > 1 ? "s" : ""}
        </span>
      )}
    </div>
  );

  if (docs.length === 0) {
    return (
      <section id="documents" className="scroll-mt-24 rounded-[4px] border border-line bg-white p-5 text-ink sm:p-6">
        {header}
        <p className="mt-6 rounded-[2px] border border-dashed border-line bg-paper-2/40 px-4 py-8 text-center text-sm text-smoke">
          Aucun document pour l'instant. Vous serez notifié par courriel dès qu'un nouveau document sera disponible.
        </p>
      </section>
    );
  }

  const current = view ? byCategory.get(view) ?? [] : [];

  return (
    <section id="documents" className="scroll-mt-24 rounded-[4px] border border-line bg-white p-5 text-ink sm:p-6">
      {header}

      {/* Recherche dans tous les documents */}
      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-smoke" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un document…"
          className="h-11 w-full appearance-none [&::-webkit-search-cancel-button]:hidden rounded-[2px] border border-line bg-white pl-10 pr-10 text-base text-ink outline-none transition-colors placeholder:text-smoke/60 focus:border-ink sm:text-sm"
        />
        {query && (
          <button type="button" onClick={() => setQuery("")} className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center text-smoke hover:text-ink" aria-label="Effacer">
            <X className="size-4" />
          </button>
        )}
      </div>

      {q ? (
        /* ---- Résultats de recherche ---- */
        <div className="mt-4">
          <p className="px-2 pb-1 text-xs text-smoke">
            {results.length} résultat{results.length > 1 ? "s" : ""}
          </p>
          {results.length ? <PagedList key={q} docs={results} showCategory /> : <p className="px-2 py-6 text-center text-sm text-smoke">Aucun document ne correspond.</p>}
        </div>
      ) : view ? (
        /* ---- Une catégorie ---- */
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setView(null)}
            className="-ml-1 inline-flex h-10 items-center gap-1.5 rounded-[2px] px-1 text-sm text-smoke transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-4" /> Toutes les catégories
          </button>
          <h3 className="mt-1 flex items-baseline gap-2 font-display text-lg tracking-tight">
            {categoryLabel(view)}
            <span className="font-sans text-xs text-smoke">{current.length}</span>
          </h3>
          <div className="mt-2">
            <PagedList key={view} docs={current} grouped />
          </div>
        </div>
      ) : (
        /* ---- Accueil ---- */
        <div className="mt-5 flex flex-col gap-5">
          {todo.length > 0 && (
            <div className="rounded-[3px] border border-amber-300 bg-amber-50/60 p-3">
              <p className="px-2 text-xs font-medium uppercase tracking-wide text-amber-900">
                À faire · {todo.length} document{todo.length > 1 ? "s" : ""}
              </p>
              <ul className="mt-1 flex flex-col divide-y divide-amber-200/70">
                {todo.map((d) => (
                  <li key={d.id}>
                    <DocRow d={d} showCategory />
                  </li>
                ))}
              </ul>
              <p className="px-2 pt-2 text-xs text-amber-900/80">
                Pour nous retourner un document signé, joignez-le à une{" "}
                <a href="#notes" className="underline underline-offset-2">note à votre gestionnaire</a>.
              </p>
            </div>
          )}

          {latestSummary && (
            <a
              href={latestSummary.url || "#documents"}
              target={latestSummary.url ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="group flex items-center gap-4 rounded-[3px] border border-ink bg-ink p-4 text-paper transition-opacity hover:opacity-95"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[3px] bg-paper/10">
                <Sparkles className="size-5" strokeWidth={1.6} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.65rem] font-medium uppercase tracking-[0.14em] text-paper/60">Dernier résumé mensuel</span>
                <span className="mt-0.5 line-clamp-2 block text-sm font-medium leading-snug">{displayName(latestSummary.name)}</span>
                <span className="mt-0.5 block text-xs text-paper/60">{fmtDay(latestSummary.uploadedAt)}</span>
              </span>
              <span className="shrink-0 text-sm underline-offset-4 group-hover:underline">Ouvrir</span>
            </a>
          )}

          <div>
            <p className="pb-2 text-xs font-medium uppercase tracking-wide text-smoke/80">Catégories</p>
            <div className="grid grid-cols-2 gap-2.5">
              {DOC_CATEGORIES.filter((c) => byCategory.has(c.key)).map((c) => {
                const items = byCategory.get(c.key)!;
                const fresh = items.filter((d) => isNew(d.uploadedAt)).length;
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setView(c.key)}
                    className="flex min-h-[5.5rem] flex-col items-start justify-between gap-2 rounded-[3px] border border-line bg-white p-3.5 text-left transition-colors hover:border-ink active:bg-paper-2"
                  >
                    <span className="flex w-full items-start justify-between gap-2">
                      <Folder className="size-5 text-ink/70" strokeWidth={1.5} />
                      {fresh > 0 && (
                        <span className="rounded-full bg-ink px-1.5 py-0.5 text-[0.6rem] font-medium text-paper">
                          {fresh} nouv.
                        </span>
                      )}
                    </span>
                    <span>
                      <span className="block text-sm font-medium leading-tight text-ink">{c.label}</span>
                      <span className="mt-0.5 block text-xs text-smoke">
                        {items.length} · {fmtDay(items[0].uploadedAt)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

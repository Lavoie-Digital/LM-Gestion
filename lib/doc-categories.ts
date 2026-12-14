/* ------------------------------------------------------------------ *
 * Catégories et statuts des documents — module pur (client + serveur).
 *
 * Les dossiers ont été créés à la main au fil du temps avec des noms très
 * variables (« RÉSUMÉS2026 », « Résumés », « Résumé », « RÉSUMÉ 2026 »…).
 * Plutôt que de renommer les données, on les REGROUPE à l'affichage en
 * quelques catégories claires, reconnues par mots-clés (dossier, puis nom
 * du fichier en repli).
 * ------------------------------------------------------------------ */

export type DocCategoryKey = "resumes" | "factures" | "baux" | "renouvellements" | "contrats" | "paiements" | "autres";

export const DOC_CATEGORIES: { key: DocCategoryKey; label: string; hint: string; match?: RegExp }[] = [
  { key: "resumes", label: "Résumés mensuels", hint: "Le résumé de votre parc, chaque mois", match: /resume/ },
  { key: "factures", label: "Factures", hint: "Factures et dépenses", match: /factur/ },
  { key: "baux", label: "Baux", hint: "Baux signés de vos logements", match: /\bbaux\b|\bbail\b/ },
  { key: "renouvellements", label: "Avis de renouvellement", hint: "Renouvellements et hausses de loyer", match: /renouvel/ },
  { key: "contrats", label: "Contrats", hint: "Contrat de service et ententes", match: /contrat|entente/ },
  { key: "paiements", label: "Paiements", hint: "Confirmations de paiement", match: /paiement|virement|depot direct/ },
  { key: "autres", label: "Autres documents", hint: "Tout le reste" },
];

/** Noms de dossiers recommandés (proposés dans l'explorateur admin). */
export const STANDARD_FOLDERS = ["Résumés mensuels", "Factures", "Baux", "Avis de renouvellement", "Contrats", "Paiements", "Autres"];

/** Minuscules, sans accents, sans chiffres collés (« RÉSUMÉS2026 » → « resumes 2026 »). */
export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/(\d+)/g, " $1 ")
    .replace(/[_\-.]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Ordre de détection (≠ ordre d'affichage) : « renouvellement de bail » → renouvellement, pas bail. */
const MATCH_ORDER: DocCategoryKey[] = ["resumes", "renouvellements", "factures", "contrats", "paiements", "baux"];

export function categorize(folder: string | undefined, filename: string): DocCategoryKey {
  for (const source of [folder ?? "", filename]) {
    const n = normalize(source);
    if (!n) continue;
    for (const key of MATCH_ORDER) {
      if (DOC_CATEGORIES.find((c) => c.key === key)?.match?.test(n)) return key;
    }
  }
  return "autres";
}

export const categoryLabel = (key: DocCategoryKey) => DOC_CATEGORIES.find((c) => c.key === key)?.label ?? "Autres documents";

/* ---- Statut (visible par le client) ---- */

export type DocStatus = "" | "a_signer" | "a_traiter" | "en_traitement" | "complete";

export const DOC_STATUSES: { key: Exclude<DocStatus, "">; label: string; clientHint: string; action: boolean }[] = [
  { key: "a_signer", label: "À signer", clientHint: "Votre signature est requise", action: true },
  { key: "a_traiter", label: "À traiter", clientHint: "Une action de votre part est requise", action: true },
  { key: "en_traitement", label: "En traitement", clientHint: "Notre équipe s'en occupe", action: false },
  { key: "complete", label: "Complété", clientHint: "Aucune action requise", action: false },
];

export const isDocStatus = (v: unknown): v is DocStatus =>
  v === "" || DOC_STATUSES.some((s) => s.key === v);

export const statusInfo = (s?: DocStatus) => (s ? DOC_STATUSES.find((x) => x.key === s) : undefined);

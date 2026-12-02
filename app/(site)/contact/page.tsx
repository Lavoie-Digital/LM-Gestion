import type { Metadata } from "next";
import { ArrowDown, Clock, Mail, MapPin, Phone } from "lucide-react";
import { COMPANY } from "@/lib/data";
import { PageHero } from "@/components/site/page-hero";
import { ContactForm } from "@/components/site/contact-form";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Joignez LM Gestion Immobilière à Chicoutimi (Saguenay). Une rencontre confidentielle suffit pour évaluer le potentiel de votre parc.",
};

const COORDS = [
  { icon: Phone, label: "Téléphone", value: COMPANY.phone, href: COMPANY.phoneHref },
  { icon: Mail, label: "Courriel", value: COMPANY.email, href: `mailto:${COMPANY.email}` },
  { icon: MapPin, label: "Bureau", value: COMPANY.address },
  { icon: Clock, label: "Heures", value: "Lun – Ven · 8 h 30 à 17 h" },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        label="Contact"
        title={
          <>
            Parlons de votre <span className="italic">patrimoine</span>.
          </>
        }
        intro="Une rencontre confidentielle suffit pour évaluer le potentiel de votre parc et vous présenter notre espace client intelligent."
      />

      <section className="section-y bg-paper">
        <div className="shell grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          {/* Coordinates */}
          <div>
            <Reveal>
              <h2 className="font-display text-3xl tracking-tight">Nous joindre</h2>
              <p className="mt-3 max-w-sm text-pretty leading-relaxed text-smoke">
                Notre équipe de Chicoutimi vous répond rapidement, en toute discrétion.
              </p>
              <a
                href="#locataires"
                className="mt-4 inline-flex items-center gap-1.5 text-sm text-ink underline-offset-4 hover:underline"
              >
                Vous êtes locataire? Voici qui joindre <ArrowDown className="size-3.5" />
              </a>
            </Reveal>

            <div className="mt-10 flex flex-col">
              {COORDS.map((c, i) => (
                <Reveal key={c.label} delay={i * 0.06}>
                  <div className="flex items-start gap-4 border-t border-line py-5 first:border-t-0">
                    <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-paper-2 text-ink/75">
                      <c.icon className="size-[1.05rem]" strokeWidth={1.6} />
                    </span>
                    <div>
                      <p className="mono text-[0.6rem] uppercase tracking-[0.16em] text-smoke">
                        {c.label}
                      </p>
                      {c.href ? (
                        <a href={c.href} className="mt-1 block text-[1.05rem] text-ink link-draw">
                          {c.value}
                        </a>
                      ) : (
                        <p className="mt-1 text-[1.05rem] text-ink">{c.value}</p>
                      )}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Form */}
          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </section>

      {/* Locataires : contacts directs (le formulaire ci-dessus vise les propriétaires) */}
      <section id="locataires" className="scroll-mt-24 border-t border-line bg-paper-2/60 py-20 md:py-28">
        <div className="shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <Reveal>
            <div>
              <div className="flex items-center gap-4">
                <span className="h-px w-10 bg-line-strong" />
                <span className="kicker text-ink/70">Locataires</span>
              </div>
              <h2 className="mt-6 max-w-md text-balance font-display text-3xl leading-tight tracking-tight md:text-4xl">
                Vous êtes locataire chez <span className="italic">LM Gestion</span>?
              </h2>
              <p className="mt-4 max-w-md text-pretty leading-relaxed text-smoke">
                Pour une question sur votre logement, votre bail ou un paiement, écrivez
                directement à notre équipe. Nous vous répondrons dans les meilleurs délais.
              </p>
            </div>
          </Reveal>

          <div className="flex flex-col gap-3 self-center">
            {COMPANY.tenantContacts.map((c, i) => (
              <Reveal key={c.email} delay={0.08 + i * 0.06}>
                <a
                  href={`mailto:${c.email}`}
                  className="group flex items-center gap-4 rounded-[3px] border border-line bg-white px-5 py-4 transition-colors hover:border-ink"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-paper-2 text-ink/75">
                    <Mail className="size-[1.05rem]" strokeWidth={1.6} />
                  </span>
                  <span className="min-w-0">
                    <span className="mono block text-[0.6rem] uppercase tracking-[0.16em] text-smoke">
                      {c.name} · {c.role}
                    </span>
                    <span className="mt-1 block break-all text-[1.05rem] text-ink link-draw">{c.email}</span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

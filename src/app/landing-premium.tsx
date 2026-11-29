"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  CreditCard,
  EyeOff,
  Gift,
  History,
  LayoutDashboard,
  Loader2,
  Lock,
  ReceiptText,
  ScrollText,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  UserPlus,
  UserRound,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { DashboardMockup } from "./dashboard-mockup";
import { AnimatedAmount } from "./animated-amount";
import { formatFCFA } from "@/lib/utils";
import type { PlanView } from "@/lib/data/public-plans";

/**
 * LoyerClair — Landing premium (vitrine SaaS défilante).
 *
 * Structure : hero (titre animé mot à mot + maquette de tableau de bord à
 * données fictives étiquetées), fonctionnement, fonctionnalités, tarifs
 * (prix lus en base, passés en props par la page serveur), confiance, FAQ,
 * conversion, pied de page.
 *
 * Contraintes préservées :
 *  - la modale d'inscription OTP (bailleur/locataire) est inchangée ;
 *  - aucune donnée réelle n'est remplacée par de la fiction : la maquette
 *    est étiquetée « Maquette de démonstration » ;
 *  - `prefers-reduced-motion` : aucune animation (framer + CSS global) ;
 *  - responsive : empilement propre, aucun débordement horizontal.
 */

type Role = "landlord" | "tenant";

function extractToken(input: string): string {
  const value = input.trim();
  if (!value) return "";
  const asUrl = value.match(/\/t\/([A-Za-z0-9._-]+)/);
  if (asUrl) return asUrl[1];
  return value.replace(/^\/+/, "").replace(/^t\/+/, "");
}

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Révélation au scroll progressive-enhancement : le HTML reste visible par
 * défaut (même si JS/IntersectionObserver échoue). Quand l'observateur est
 * disponible, il ajoute une classe CSS à l'entrée et la retire à la sortie pour
 * rejouer le mouvement à chaque nouvelle entrée dans l'écran.
 */
function Reveal({
  children,
  delay = 0,
  className,
  direction = "up",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  direction?: "up" | "left" | "right" | "scale";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || reduceMotion || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) node.classList.add("lc-reveal-in");
        else node.classList.remove("lc-reveal-in");
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduceMotion]);

  return (
    <div
      ref={ref}
      className={`lc-reveal lc-reveal-${direction}${className ? ` ${className}` : ""}`}
      style={{ "--lc-reveal-delay": `${Math.max(0, delay)}s` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}

function WordTitle({
  text,
  repeat = false,
  className = "",
}: {
  text: string;
  repeat?: boolean;
  className?: string;
}) {
  return (
    <span className={`lc-word-title ${repeat ? "lc-word-title-loop" : ""} ${className}`.trim()}>
      <span className="sr-only">{text}</span>
      {text.split(/\s+/).map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="lc-title-word"
          style={{ "--lc-word-index": index } as React.CSSProperties}
          aria-hidden="true"
        >
          {word}
        </span>
      ))}
    </span>
  );
}

function SectionHead({
  eyebrow,
  title,
  text,
  repeatTitle = false,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  repeatTitle?: boolean;
}) {
  return (
    <Reveal className="lc-section-head" direction="up">
      <p className="lc-eyebrow lc-eyebrow-center">
        <span className="lc-dot" aria-hidden />
        {eyebrow}
      </p>
      <h2 className="lc-section-title"><WordTitle text={title} repeat={repeatTitle} /></h2>
      {text ? <p className="lc-section-text">{text}</p> : null}
    </Reveal>
  );
}

const STEPS = [
  {
    icon: UserPlus,
    title: "Créez votre compte",
    text: "Inscrivez-vous gratuitement avec votre numéro Mobile Money et configurez votre espace propriétaire. Votre essai de 2 mois démarre immédiatement.",
  },
  {
    icon: Users,
    title: "Ajoutez vos locataires",
    text: "Enregistrez vos biens et envoyez un lien d'inscription à vos locataires pour qu'ils rejoignent votre espace en quelques secondes.",
  },
  {
    icon: Wallet,
    title: "Gérez vos loyers",
    text: "Suivez les paiements, consultez les historiques et générez vos quittances numériques vérifiables par QR Code.",
  },
];

const FEATURES = [
  {
    icon: Users,
    title: "Gestion des locataires",
    text: "Fiches locataires, logements et liens d'invitation personnels pour chaque locataire.",
  },
  {
    icon: Building2,
    title: "Gestion des biens immobiliers",
    text: "Immeubles, maisons et unités locatives organisés par résidence.",
  },
  {
    icon: Smartphone,
    title: "Paiements Mobile Money",
    text: "Encaissez vos loyers par MTN MoMo, Moov Money et Celtiis Cash.",
  },
  {
    icon: TrendingUp,
    title: "Suivi des loyers encaissés",
    text: "Montants attendus et encaissés, suivis mois par mois dans votre tableau de bord.",
  },
  {
    icon: AlertCircle,
    title: "Gestion des loyers impayés",
    text: "Retards repérés automatiquement, relances programmées avant et après l'échéance.",
  },
  {
    icon: ReceiptText,
    title: "Quittances numériques",
    text: "Reçu officiel numéroté, avec QR Code vérifiable en ligne par n'importe qui.",
  },
  {
    icon: History,
    title: "Historique des transactions",
    text: "Chaque paiement est tracé et consultable à tout moment, pour chaque locataire.",
  },
  {
    icon: LayoutDashboard,
    title: "Tableau de bord et statistiques",
    text: "Vue d'ensemble de votre parc, de vos revenus et de votre taux de recouvrement.",
  },
  {
    icon: CreditCard,
    title: "Gestion des abonnements",
    text: "Suivez votre essai gratuit et votre formule dans « Mon abonnement ». La souscription se finalise après votre consentement, sans prélèvement automatique.",
  },
];

const TRUST = [
  {
    icon: Lock,
    title: "Protection des informations personnelles",
    text: "Vos données locatives restent attachées à votre compte et ne sont jamais partagées.",
  },
  {
    icon: ShieldCheck,
    title: "Sécurisation des comptes",
    text: "Connexion par code WhatsApp/SMS et session signée : aucun mot de passe à retenir ni à voler.",
  },
  {
    icon: EyeOff,
    title: "Confidentialité des données",
    text: "Accès strictement isolé par compte : un bailleur ne voit jamais les données d'un autre.",
  },
  {
    icon: ScrollText,
    title: "Suivi des opérations",
    text: "Paiements, reçus et opérations sensibles sont tracés en base, avec journal d'audit.",
  },
  {
    icon: CreditCard,
    title: "Paiements sécurisés",
    text: "Loyers via prestataires Mobile Money, abonnement via Maketou : chaque confirmation est vérifiée côté serveur avant activation.",
  },
];

const FAQ = [
  {
    q: "Qu'est-ce que LoyerClair ?",
    a: "LoyerClair est une plateforme de gestion locative conçue pour le Bénin : vous gérez vos biens et vos locataires, vos locataires paient leur loyer par Mobile Money (MTN MoMo, Moov Money, Celtiis Cash) et reçoivent une quittance numérique officielle vérifiable par QR Code.",
  },
  {
    q: "Comment créer un compte propriétaire ?",
    a: "Cliquez sur « Créer mon compte », choisissez « Je suis propriétaire », saisissez votre nom et votre numéro Mobile Money, puis validez le code à 6 chiffres reçu par WhatsApp ou SMS. Aucun mot de passe n'est nécessaire.",
  },
  {
    q: "Comment ajouter mes locataires ?",
    a: "Depuis votre tableau de bord, ajoutez chaque locataire avec son logement et son loyer. LoyerClair génère un lien personnel que vous lui transmettez : il rejoint votre espace et peut payer en ligne. L'accès locataire est accordé par vous, jamais auto-déclaré.",
  },
  {
    q: "Comment fonctionne l'essai gratuit de deux mois ?",
    a: "Dès que vous commencez à utiliser LoyerClair, un essai gratuit de 2 mois calendaires démarre automatiquement, calculé côté serveur. Vous accédez aux fonctionnalités de votre formule pendant toute la période, et votre tableau de bord affiche les jours restants. Des avis vous préviennent à 7, 3, 1 jours puis à l'expiration.",
  },
  {
    q: "Dois-je renseigner ma carte bancaire pour commencer ?",
    a: "Non. L'inscription se fait avec votre numéro de téléphone, sans carte bancaire. Vous choisissez vous-même une formule dans « Mon abonnement » après l'essai. Aucun prélèvement automatique n'a lieu. Le paiement de l'abonnement via Maketou dépend de la configuration du service sur l'environnement utilisé.",
  },
  {
    q: "Comment fonctionne le paiement Mobile Money ?",
    a: "Vos locataires reçoivent un lien de paiement personnel et règlent par MTN MoMo, Moov Money ou Celtiis Cash. Dès que le paiement est confirmé par le prestataire, le reçu est émis et vous êtes notifié dans votre tableau de bord.",
  },
  {
    q: "Comment obtenir une quittance numérique ?",
    a: "Chaque paiement confirmé génère automatiquement une quittance officielle numérotée (format REC-AAAA-NNNNNN) avec un QR Code. N'importe qui peut vérifier son authenticité sur la page de vérification, sans avoir de compte.",
  },
  {
    q: "Que se passe-t-il après les deux mois gratuits ?",
    a: "Votre compte passe en accès consultatif : vos données sont conservées et restent lisibles et exportables, mais vous ne pouvez plus enregistrer de nouveaux locataires ni loyers. Choisissez Standard, Moyen ou Premium dans « Mon abonnement » pour reprendre exactement où vous étiez.",
  },
  {
    q: "Puis-je changer de formule ?",
    a: "Oui, à tout moment depuis « Mon abonnement » : montez en gamme pour plus de locataires et de fonctionnalités, ou descendez si votre parc évolue. Le changement prend effet dès le paiement confirmé.",
  },
  {
    q: "Mes informations sont-elles sécurisées ?",
    a: "Vos données sont stockées en base avec un accès isolé par compte (un bailleur ne peut pas lire les données d'un autre), les sessions sont signées côté serveur et les confirmations de paiement sont vérifiées avant toute activation. LoyerClair ne revendique aucune certification qu'il ne détient pas : ce sont les mécanismes réels qui protègent vos données.",
  },
];

export function LandingPremium({
  plans,
  catalogAvailable,
}: {
  plans: PlanView[];
  catalogAvailable: boolean;
}) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [code, setCode] = useState("");
  const [invite, setInvite] = useState("");
  const [stage, setStage] = useState<"phone" | "code">("phone");
  const [busy, setBusy] = useState<"" | "send" | "verify" | "invite">("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const phoneValid = useMemo(() => phone.replace(/\D/g, "").length >= 8, [phone]);
  const codeValid = /^\d{6}$/.test(code);

  const reset = useCallback(() => {
    setRole(null);
    setStage("phone");
    setPhone("");
    setFullName("");
    setCode("");
    setInvite("");
    setError("");
    setNotice("");
    setBusy("");
  }, []);

  const closeDialog = useCallback(() => {
    setDialogOpen(false);
    window.setTimeout(reset, 220);
  }, [reset]);

  const sendOtp = async () => {
    setBusy("send");
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, channel: "whatsapp" }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || data.message || "Envoi impossible. Réessayez dans un instant.");
        return;
      }
      setStage("code");
      setNotice(
        data.demoCode
          ? `Environnement de démonstration : votre code est ${data.demoCode}.`
          : "Un code à 6 chiffres vient de vous être envoyé sur WhatsApp."
      );
    } catch {
      setError("Réseau indisponible. Vérifiez votre connexion.");
    } finally {
      setBusy("");
    }
  };

  const verifyOtp = async () => {
    setBusy("verify");
    setError("");
    try {
      const res = await fetch("/api/auth/otp", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code, role, fullName: fullName || undefined }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setError(data.error || "Code invalide ou expiré.");
        return;
      }
      router.push(data.redirectTo || (data.profile?.onboarded ? "/dashboard" : "/onboarding"));
    } catch {
      setError("Réseau indisponible. Réessayez.");
    } finally {
      setBusy("");
    }
  };

  const goInvite = async () => {
    const token = extractToken(invite);
    if (!token) {
      setError("Collez le lien reçu de votre propriétaire (ex. …/t/koffi-2a).");
      return;
    }
    setBusy("invite");
    setError("");
    try {
      const res = await fetch(`/api/invite/${encodeURIComponent(token)}`, { cache: "no-store" });
      if (!res.ok) {
        setError("Ce lien n'est plus valide. Demandez un nouveau lien à votre propriétaire.");
        return;
      }
      router.push(`/t/${encodeURIComponent(token)}`);
    } catch {
      setError("Réseau indisponible. Réessayez.");
    } finally {
      setBusy("");
    }
  };

  const titleWords = [
    { text: "Vos", accent: false },
    { text: "loyers,", accent: false },
    { text: "encaissés", accent: true },
    { text: "simplement.", accent: true },
  ];

  return (
    <div className="lc-landing">
      <div aria-hidden className="lc-landing-bg" />

      <header className="lc-nav lc-nav-sticky">
        <Link href="/" className="lc-brand" aria-label="LoyerClair — accueil">
          <span className="lc-brand-mark" aria-hidden>
            <svg viewBox="0 0 24 24" fill="none" className="lc-brand-svg">
              <path d="M3 10.5 12 3l9 7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5.5 9.6V20a.9.9 0 0 0 .9.9h11.2a.9.9 0 0 0 .9-.9V9.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" opacity=".55" />
              <path d="M9.2 17.2h5.6M12 13.4v3.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </span>
          <span className="lc-brand-name">
            Loyer<span>Clair</span>
          </span>
        </Link>

        <nav className="lc-nav-links" aria-label="Navigation principale">
          <a href="#fonctionnement">Fonctionnement</a>
          <a href="#fonctionnalites">Fonctionnalités</a>
          <a href="#tarifs">Tarifs</a>
          <a href="#faq">FAQ</a>
        </nav>

        <nav className="lc-nav-actions">
          <Link href="/login" className="lc-btn-ghost">
            Se connecter
          </Link>
          <button type="button" className="lc-btn-solid" onClick={() => setDialogOpen(true)}>
            Créer mon compte
          </button>
        </nav>
      </header>

      <main>
        {/* ---------------- HERO ---------------- */}
        <section className="lc-hero">
          <div className="lc-hero-copy">
            <p className="lc-trial-badge lc-hero-intro lc-hero-intro-1">
              <Gift className="h-4 w-4" aria-hidden />
              2 MOIS GRATUITS POUR DÉCOUVRIR LOYERCLAIR
            </p>

            <p className="lc-eyebrow lc-hero-intro lc-hero-intro-2">
              <span className="lc-dot" aria-hidden />
              Gestion locative intelligente | Conçu pour le Bénin
            </p>

            <h1 className="lc-title lc-hero-intro lc-hero-intro-3" aria-label="Vos loyers, encaissés simplement.">
              {titleWords.map((word, i) => (
                <span
                  key={word.text}
                  className={`lc-word lc-title-loop-word ${word.accent ? "lc-title-accent" : ""}`}
                  style={{ "--lc-word-index": i } as React.CSSProperties}
                  aria-hidden="true"
                >
                  {word.text}
                </span>
              ))}
            </h1>

            <p className="lc-subtitle lc-hero-intro lc-hero-intro-4">
              Gérez vos locations, recevez vos paiements Mobile Money et délivrez vos
              quittances numériques en toute simplicité.
            </p>

            <div className="lc-cta-row lc-hero-intro lc-hero-intro-5">
              <button type="button" className="lc-btn-solid lc-btn-lg lc-btn-primary" onClick={() => setDialogOpen(true)}>
                Créer mon compte gratuitement
                <ArrowRight className="lc-btn-icon" aria-hidden />
              </button>
              <Link href="/demo" className="lc-btn-outline lc-btn-lg">
                Découvrir la démonstration
              </Link>
            </div>

            <p className="lc-trial-line lc-hero-intro lc-hero-intro-6">
              2 mois d'essai gratuit · Sans carte bancaire · Sans engagement
            </p>

            <p className="lc-trust lc-hero-intro lc-hero-intro-6">
              <Check className="lc-trust-icon" aria-hidden />
              Paiements Mobile Money
              <span className="lc-sep" aria-hidden>•</span>
              Quittances numériques
              <span className="lc-sep" aria-hidden>•</span>
              Suivi des loyers
            </p>
          </div>

          <div className="lc-showcase">
            <DashboardMockup />
          </div>
        </section>

        {/* ---------------- FONCTIONNEMENT ---------------- */}
        <section id="fonctionnement" className="lc-section">
          <SectionHead
            eyebrow="Comment ça fonctionne ?"
            title="3 étapes et vos loyers sont encaissés."
            text="De l'inscription à la première quittance, tout se fait en quelques minutes — sans déplacement, sans paperasse."
          />
          <div className="lc-steps">
            {STEPS.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.12}>
                <article className="lc-step">
                  <span className="lc-step-num" aria-hidden>{i + 1}</span>
                  <span className="lc-step-icon">
                    <step.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------------- FONCTIONNALITÉS ---------------- */}
        <section id="fonctionnalites" className="lc-section">
          <SectionHead
            eyebrow="Fonctionnalités"
            title="Tout ce qu'il faut pour gérer vos locations intelligemment."
            repeatTitle
          />
          <div className="lc-features">
            {FEATURES.map((feature, i) => (
              <Reveal key={feature.title} delay={(i % 3) * 0.1}>
                <article className="lc-feature">
                  <span className="lc-feature-icon">
                    <feature.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------------- TARIFS ---------------- */}
        <section id="tarifs" className="lc-section">
          <SectionHead
            eyebrow="Tarifs"
            title="Des offres adaptées à vos besoins."
            text="Commencez gratuitement pendant 2 mois et choisissez ensuite la formule qui correspond à votre activité."
          />
          <Reveal>
            <p className="lc-trial-badge lc-trial-badge-center">
              <Gift className="h-4 w-4" aria-hidden />
              2 MOIS D'ESSAI GRATUIT — SANS CARTE BANCAIRE
            </p>
          </Reveal>

          {!catalogAvailable || plans.length === 0 ? (
            <Reveal>
              <div className="lc-pricing-fallback">
                <p><b>Les tarifs sont momentanément indisponibles.</b></p>
                <p>Cette section lit les formules dans la base à chaque ouverture — aucun prix n'est recopié dans le code. Réessayez dans un instant, ou consultez <Link href="/tarifs">la page tarifs</Link>.</p>
              </div>
            </Reveal>
          ) : (
            <div className="lc-pricing">
              {plans.map((plan, i) => (
                <Reveal
                  key={plan.code}
                  delay={0.08 + i * 0.16}
                  direction={i === 0 ? "left" : i === 2 ? "right" : "up"}
                >
                  <article className="lc-plan">
                    <div className="lc-plan-head">
                      <h3>{plan.name}</h3>
                      <span className="lc-plan-seats">jusqu'à {plan.maxActiveTenants} locataires</span>
                    </div>
                    <p className="lc-plan-tagline">{plan.tagline}</p>
                    <p className="lc-plan-price">
                      <AnimatedAmount
                        value={plan.priceMonthlyXof}
                        startOnView
                        className="lc-plan-price-amount"
                      />
                      <span>/ mois</span>
                    </p>
                    <ul className="lc-plan-list">
                      {plan.features.slice(0, 5).map((f) => (
                        <li key={f.code}>
                          <Check className="h-4 w-4" aria-hidden />
                          <span>{f.label || f.code}</span>
                        </li>
                      ))}
                      {plan.features.length > 5 ? (
                        <li className="lc-plan-more">+ {plan.features.length - 5} fonctionnalités incluses</li>
                      ) : null}
                    </ul>
                    <Link href="/abonnement" className="lc-btn-solid lc-btn-lg lc-plan-btn">
                      Choisir {plan.name}
                      <ArrowRight className="lc-btn-icon" aria-hidden />
                    </Link>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
          <Reveal>
            <p className="lc-pricing-note">
              Après vos 2 mois d'essai, choisissez votre formule dans « Mon abonnement ». Le paiement se fait après validation explicite, sans prélèvement automatique. Montants en FCFA, lus en base ; le paiement Maketou requiert une configuration valide sur l'environnement utilisé.
            </p>
          </Reveal>
        </section>

        {/* ---------------- CONFIANCE ---------------- */}
        <section id="confiance" className="lc-section">
          <SectionHead
            eyebrow="Confiance et sécurité"
            title="Vos données, protégées par des mécanismes réels"
            text="Pas de promesses invérifiables : voici ce que LoyerClair fait concrètement pour protéger vos informations."
          />
          <div className="lc-trust-grid">
            {TRUST.map((item, i) => (
              <Reveal key={item.title} delay={(i % 3) * 0.1}>
                <article className="lc-trust-card">
                  <span className="lc-feature-icon">
                    <item.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ---------------- FAQ ---------------- */}
        <section id="faq" className="lc-section">
          <SectionHead eyebrow="Questions fréquentes" title="Tout ce que vous vous demandez" />
          <div className="lc-faq">
            {FAQ.map((item, i) => {
              const open = openFaq === i;
              return (
                <Reveal key={item.q} delay={i * 0.04}>
                  <div className={`lc-faq-item ${open ? "open" : ""}`}>
                    <button
                      type="button"
                      className="lc-faq-q"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? null : i)}
                    >
                      <span>{item.q}</span>
                      <ChevronDown className={`lc-faq-chevron ${open ? "open" : ""}`} aria-hidden />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={reduceMotion ? { height: "auto", opacity: 1, transition: { duration: 0 } } : { height: 0, opacity: 0 }}
                          transition={{ duration: reduceMotion ? 0 : 0.28, ease: EASE }}
                          className="lc-faq-a-wrap"
                        >
                          <p className="lc-faq-a">{item.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* ---------------- CONVERSION ---------------- */}
        <section className="lc-section">
          <Reveal>
            <div className="lc-final">
              <p className="lc-trial-badge lc-trial-badge-center">
                <Gift className="h-4 w-4" aria-hidden />
                2 MOIS GRATUITS POUR COMMENCER
              </p>
              <h2>Et si la gestion de vos loyers devenait enfin simple ?</h2>
              <p>
                Rejoignez LoyerClair et découvrez une nouvelle façon de gérer vos locations.
                Profitez de 2 mois gratuits pour commencer.
              </p>
              <button type="button" className="lc-btn-solid lc-btn-lg lc-btn-primary" onClick={() => setDialogOpen(true)}>
                Commencer gratuitement maintenant
                <ArrowRight className="lc-btn-icon" aria-hidden />
              </button>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="lc-foot">
        <Reveal className="lc-foot-full">
        <div className="lc-foot-brand">
          <span className="lc-brand-name">
            Loyer<span>Clair</span>
          </span>
          <p>
            La plateforme de gestion locative conçue pour le Bénin : encaissements
            Mobile Money, quittances numériques vérifiables et suivi des loyers en temps réel.
          </p>
        </div>
        <nav className="lc-foot-col" aria-label="Navigation">
          <h3>Navigation</h3>
          <a href="#fonctionnement">Fonctionnement</a>
          <a href="#fonctionnalites">Fonctionnalités</a>
          <a href="#tarifs">Tarifs</a>
          <a href="#faq">Questions fréquentes</a>
          <Link href="/demo">Démonstration</Link>
        </nav>
        <nav className="lc-foot-col" aria-label="Légal">
          <h3>Légal</h3>
          <Link href="/cgu">Conditions générales d'utilisation</Link>
          <Link href="/confidentialite">Politique de confidentialité</Link>
        </nav>
        <nav className="lc-foot-col" aria-label="Outils">
          <h3>Outils</h3>
          <Link href="/verify">Vérifier une quittance</Link>
          <Link href="/login">Se connecter</Link>
        </nav>
        <p className="lc-foot-bottom">© 2026 LoyerClair · Cotonou, Bénin</p>
        </Reveal>
      </footer>

      {/* ------------------------------------------------------------------ */}
      <Dialog.Root open={dialogOpen} onOpenChange={(o) => (o ? setDialogOpen(true) : closeDialog())}>
        <Dialog.Portal>
          <Dialog.Overlay className="lc-modal-overlay" />
          <Dialog.Content className="lc-modal" onEscapeKeyDown={closeDialog}>
            <div className="lc-modal-head">
              <div>
                <Dialog.Title className="lc-modal-title">
                  {role ? (role === "landlord" ? "Créer un compte propriétaire" : "Accéder à mon espace locataire") : "Commencer sur LoyerClair"}
                </Dialog.Title>
                <Dialog.Description className="lc-modal-desc">
                  {role === "landlord"
                    ? "Vérification par code WhatsApp/SMS — aucun mot de passe à retenir."
                    : role === "tenant"
                      ? "Votre propriétaire vous a envoyé un lien de paiement personnel."
                      : "Choisissez votre profil : l'accès et les données restent strictement séparés."}
                </Dialog.Description>
              </div>
              <Dialog.Close className="lc-modal-x" aria-label="Fermer">
                <X className="h-4 w-4" />
              </Dialog.Close>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {!role && (
                <motion.div
                  key="roles"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: reduceMotion ? 0 : 0.2 }}
                  className="lc-roles"
                >
                  <button type="button" className="lc-role" onClick={() => setRole("landlord")}>
                    <span className="lc-role-icon">
                      <Building2 className="h-5 w-5" />
                    </span>
                    <span className="lc-role-text">
                      <b>Je suis propriétaire</b>
                      <i>Biens, locataires, loyers, quittances</i>
                    </span>
                    <ArrowRight className="lc-role-arrow" aria-hidden />
                  </button>
                  <button type="button" className="lc-role" onClick={() => setRole("tenant")}>
                    <span className="lc-role-icon">
                      <UserRound className="h-5 w-5" />
                    </span>
                    <span className="lc-role-text">
                      <b>Je suis locataire</b>
                      <i>Payer mon loyer, retrouver mes reçus</i>
                    </span>
                    <ArrowRight className="lc-role-arrow" aria-hidden />
                  </button>
                  <p className="lc-modal-trial">
                    <Gift className="h-3.5 w-3.5" aria-hidden />
                    Propriétaires : 2 mois d'essai gratuit, sans carte bancaire.
                  </p>
                </motion.div>
              )}

              {role === "landlord" && stage === "phone" && (
                <motion.div key="phone" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: reduceMotion ? 0 : 0.2 }} className="lc-form">
                  <label className="lc-label" htmlFor="lc-name">
                    Nom du propriétaire
                  </label>
                  <input id="lc-name" className="lc-input" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Ex. Adjoa Mensah" autoComplete="name" />
                  <label className="lc-label" htmlFor="lc-phone">
                    Numéro Mobile Money (Bénin)
                  </label>
                  <input id="lc-phone" className="lc-input" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+229 97 00 00 00" autoComplete="tel" />
                  <p className="lc-help">Le code de vérification arrive sur ce numéro via WhatsApp ou SMS.</p>
                  <p className="lc-modal-trial">
                    <Gift className="h-3.5 w-3.5" aria-hidden />
                    Votre essai gratuit de 2 mois démarre après validation de votre inscription.
                  </p>
                  <button type="button" className="lc-btn-solid lc-btn-block" disabled={!phoneValid || busy !== ""} onClick={sendOtp}>
                    {busy === "send" ? <Loader2 className="lc-spin" aria-hidden /> : null}
                    Recevoir le code
                  </button>
                </motion.div>
              )}

              {role === "landlord" && stage === "code" && (
                <motion.div key="code" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: reduceMotion ? 0 : 0.2 }} className="lc-form">
                  <label className="lc-label" htmlFor="lc-code">
                    Code à 6 chiffres envoyé au {phone}
                  </label>
                  <input id="lc-code" className="lc-input lc-code-input" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="••••••" autoComplete="one-time-code" />
                  {notice ? <p className="lc-notice">{notice}</p> : null}
                  <button type="button" className="lc-btn-solid lc-btn-block" disabled={!codeValid || busy !== ""} onClick={verifyOtp}>
                    {busy === "verify" ? <Loader2 className="lc-spin" aria-hidden /> : null}
                    Valider et accéder à mon espace
                  </button>
                  <button type="button" className="lc-btn-link" onClick={() => { setStage("phone"); setError(""); }}>
                    Modifier mon numéro
                  </button>
                </motion.div>
              )}

              {role === "tenant" && (
                <motion.div key="tenant" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: reduceMotion ? 0 : 0.2 }} className="lc-form">
                  <label className="lc-label" htmlFor="lc-invite">
                    Lien ou code reçu de votre propriétaire
                  </label>
                  <input id="lc-invite" className="lc-input" value={invite} onChange={(e) => setInvite(e.target.value)} placeholder="https://loyerclair.vercel.app/t/… ou koffi-2a" />
                  <p className="lc-help">
                    LoyerClair n&apos;ouvre aucun compte locataire auto-déclaré : l&apos;accès est
                    accordé par le propriétaire, ce qui protège vos données locatives.
                  </p>
                  <button type="button" className="lc-btn-solid lc-btn-block" disabled={busy !== ""} onClick={goInvite}>
                    {busy === "invite" ? <Loader2 className="lc-spin" aria-hidden /> : null}
                    Ouvrir mon espace locataire
                  </button>
                  <Link href="/t/koffi-2a" className="lc-btn-link">
                    Voir un exemple de démonstration
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {error ? (
                <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.16 }} role="alert" className="lc-error">
                  {error}
                </motion.p>
              ) : null}
            </AnimatePresence>

            <p className="lc-modal-foot">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              Sessions signées, accès isolé par compte et validations sensibles côté serveur.
            </p>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

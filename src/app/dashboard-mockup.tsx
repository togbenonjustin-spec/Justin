"use client";
src/components/loyerclair/dashboard-mockup.tsx
import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Check, Clock, Users } from "lucide-react";
import { AnimatedAmount } from "./animated-amount";

/**
 * Maquette de tableau de bord — DONNÉES FICTIVES, uniquement visuelles.
 *
 * Elle illustre l'interface de LoyerClair dans le hero. Elle ne lit aucune
 * donnée réelle et ne doit jamais être confondue avec le tableau de bord
 * du bailleur connecté (qui, lui, affiche les chiffres de sa base).
 * Le bandeau « Maquette de démonstration » le dit explicitement.
 */
export function DashboardMockup() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="lc-dash-wrap"
      aria-hidden
    >
      <div className="lc-dash">
        <div className="lc-dash-head">
          <span className="lc-dash-dots" aria-hidden>
            <i /><i /><i />
          </span>
          <span className="lc-dash-title">Tableau de bord</span>
          <span className="lc-dash-demo">Maquette de démonstration</span>
        </div>

        <div className="lc-dash-kpis">
          <div className="lc-dash-kpi">
            <span className="lc-dash-kpi-label">Revenus du mois</span>
            <span className="lc-dash-kpi-value">
              <AnimatedAmount value={485000} />
            </span>
            <span className="lc-dash-kpi-delta up">
              <ArrowUpRight className="h-3 w-3" aria-hidden /> 12 %
            </span>
          </div>
          <div className="lc-dash-kpi">
            <span className="lc-dash-kpi-label">Encaissés</span>
            <span className="lc-dash-kpi-value">
              <AnimatedAmount value={312000} />
            </span>
            <span className="lc-dash-kpi-delta up">
              <Check className="h-3 w-3" aria-hidden /> 9 paiements
            </span>
          </div>
          <div className="lc-dash-kpi">
            <span className="lc-dash-kpi-label">En attente</span>
            <span className="lc-dash-kpi-value">
              <AnimatedAmount value={173000} />
            </span>
            <span className="lc-dash-kpi-delta down">
              <ArrowDownRight className="h-3 w-3" aria-hidden /> 5 loyers
            </span>
          </div>
          <div className="lc-dash-kpi">
            <span className="lc-dash-kpi-label">Locataires</span>
            <span className="lc-dash-kpi-value">
              <AnimatedAmount value={14} currency={false} />
            </span>
            <span className="lc-dash-kpi-delta">
              <Users className="h-3 w-3" aria-hidden /> actifs
            </span>
          </div>
        </div>

        <div className="lc-dash-chart">
          <div className="lc-dash-chart-head">
            <span>Évolution des revenus</span>
            <span className="lc-dash-chart-legend">6 derniers mois</span>
          </div>
          <svg viewBox="0 0 320 110" className="lc-dash-svg" role="img" aria-label="Graphique fictif d'évolution des revenus">
            <defs>
              <linearGradient id="lc-dash-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#29D6A1" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#29D6A1" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[28, 55, 82].map((y) => (
              <line key={y} x1="0" y1={y} x2="320" y2={y} className="lc-dash-grid" />
            ))}
            <path
              d="M0,88 C30,80 45,62 70,66 C95,70 110,44 140,48 C170,52 185,30 215,34 C245,38 260,20 290,16 L320,12 L320,110 L0,110 Z"
              fill="url(#lc-dash-fill)"
              className="lc-dash-area"
            />
            <path
              d="M0,88 C30,80 45,62 70,66 C95,70 110,44 140,48 C170,52 185,30 215,34 C245,38 260,20 290,16 L320,12"
              fill="none"
              stroke="#29D6A1"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="lc-dash-line"
            />
            <circle cx="320" cy="12" r="4" fill="#29D6A1" className="lc-dash-dot" />
          </svg>
          <div className="lc-dash-months" aria-hidden>
            <span>Mai</span><span>Juin</span><span>Juil.</span><span>Août</span><span>Sept.</span><span>Oct.</span>
          </div>
        </div>

        <ul className="lc-dash-activity">
          <li>
            <span className="lc-dash-act-icon ok"><Check className="h-3.5 w-3.5" aria-hidden /></span>
            <span className="lc-dash-act-text">
              <b>Paiement reçu — Awa Sossou</b>
              <i>50 000 FCFA · MTN MoMo · reçu émis</i>
            </span>
            <span className="lc-dash-act-time">à l'instant</span>
          </li>
          <li>
            <span className="lc-dash-act-icon"><Clock className="h-3.5 w-3.5" aria-hidden /></span>
            <span className="lc-dash-act-text">
              <b>Relance programmée — Koffi Adjovi</b>
              <i>Échéance dans 3 jours</i>
            </span>
            <span className="lc-dash-act-time">demain</span>
          </li>
        </ul>
      </div>
    </motion.div>
  );
}

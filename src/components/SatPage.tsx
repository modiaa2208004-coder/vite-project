import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar as ReRadar,
  AreaChart,
  Area,
} from "recharts";

function clamp(v: number) {
  return Math.max(0, Math.min(100, v));
}

type Recommendation = "Continue" | "Monitor" | "Extend" | "Refuel" | "Reposition" | "Retire" | "Replace";
type Orbit = "LEO" | "MEO" | "GEO";

type RawSatellite = {
  id: string;
  name: string;
  operator: string;
  mission: string;
  orbit: Orbit;
  age: number;
  designLife: number;
  anomalyFreq: number;
  anomalySeverity: number;
  anomalyPersistence: number;
  commUptime: number;
  attitudeStability: number;
  powerAbnormal: number;
  thermalAbnormal: number;
  orbitalBehavior: number;
  propellantFraction: number;
  solarArrayDeg: number;
  batteryDeg: number;
  actuatorWear: number;
  thermalMargin: number;
  remainingManeuvers: number;
  dockingCompat: number;
  tumblingStability: number;
  orbitAccessibility: number;
  controlAuthority: number;
  serviceInterface: number;
  graspPoints: number;
  refuelPort: number;
  navReadiness: number;
  commResponsiveness: number;
  conjunctionFreq: number;
  orbitalCongestion: number;
  maneuverability: number;
  disposalCapability: number;
  complianceRisk: number;
  abandonmentRisk: number;
  collisionExposure: number;
  imgConfidence: number;
  shapeAnomaly: number;
  appendageDamage: number;
  solarArrayIrreg: number;
  tumblingRisk: number;
  deploymentAnomaly: number;
  Cnew: number;
  Claunch: number;
  Cint: number;
  Cdown: number;
  Cextend: number;
  Crefuel: number;
  Crepo: number;
  Cretire: number;
  Vannual: number;
  DeltaTextend: number;
  DeltaTrefuel: number;
  valueAtRisk: number;
};

type ScoredSatellite = RawSatellite & {
  health: { score: number; interpretation: string };
  rul: { score: number; interpretation: string };
  srv: { score: number; interpretation: string; overrideTriggered: boolean };
  urg: { score: number; interpretation: string };
  eco: {
    score: number;
    RB: number;
    options: { label: string; cost: number; addedLife: number; NEA: number; risk: string }[];
    interpretation: string;
  };
  ext: { score: number; interpretation: string };
  eng: { rec: Recommendation; reason: string; OpScore: number; confidence: number };
};

const RAW_SATELLITES: RawSatellite[] = [
  {
    id: "aethon-7", name: "AETHON-7", operator: "SES", mission: "Communications", orbit: "GEO",
    age: 5, designLife: 15, anomalyFreq: 1, anomalySeverity: 1.5, anomalyPersistence: 10, commUptime: 0.99,
    attitudeStability: 96, powerAbnormal: 4, thermalAbnormal: 3, orbitalBehavior: 97,
    propellantFraction: 0.73, solarArrayDeg: 8, batteryDeg: 6, actuatorWear: 5, thermalMargin: 88, remainingManeuvers: 90,
    dockingCompat: 80, tumblingStability: 95, orbitAccessibility: 70, controlAuthority: 92, serviceInterface: 85, graspPoints: 80, refuelPort: 100, navReadiness: 88, commResponsiveness: 95,
    conjunctionFreq: 10, orbitalCongestion: 25, maneuverability: 90, disposalCapability: 85, complianceRisk: 10, abandonmentRisk: 8, collisionExposure: 12,
    imgConfidence: 85, shapeAnomaly: 5, appendageDamage: 5, solarArrayIrreg: 4, tumblingRisk: 5, deploymentAnomaly: 4,
    Cnew: 280, Claunch: 90, Cint: 40, Cdown: 30, Cextend: 28, Crefuel: 18, Crepo: 15, Cretire: 8, Vannual: 45, DeltaTextend: 5, DeltaTrefuel: 3,
    valueAtRisk: 42,
  },
  {
    id: "solaris-3", name: "SOLARIS-3", operator: "ESA", mission: "Earth Observation", orbit: "LEO",
    age: 9, designLife: 10, anomalyFreq: 5, anomalySeverity: 2.8, anomalyPersistence: 35, commUptime: 0.91,
    attitudeStability: 78, powerAbnormal: 18, thermalAbnormal: 14, orbitalBehavior: 82,
    propellantFraction: 0.14, solarArrayDeg: 22, batteryDeg: 28, actuatorWear: 30, thermalMargin: 62, remainingManeuvers: 35,
    dockingCompat: 90, tumblingStability: 88, orbitAccessibility: 92, controlAuthority: 85, serviceInterface: 90, graspPoints: 85, refuelPort: 100, navReadiness: 88, commResponsiveness: 90,
    conjunctionFreq: 38, orbitalCongestion: 55, maneuverability: 40, disposalCapability: 60, complianceRisk: 35, abandonmentRisk: 42, collisionExposure: 48,
    imgConfidence: 80, shapeAnomaly: 12, appendageDamage: 10, solarArrayIrreg: 18, tumblingRisk: 8, deploymentAnomaly: 6,
    Cnew: 200, Claunch: 60, Cint: 30, Cdown: 25, Cextend: 22, Crefuel: 25, Crepo: 12, Cretire: 6, Vannual: 38, DeltaTextend: 3, DeltaTrefuel: 4,
    valueAtRisk: 68,
  },
  {
    id: "meridian-9", name: "MERIDIAN-9", operator: "Intelsat", mission: "Broadband", orbit: "GEO",
    age: 12, designLife: 15, anomalyFreq: 4, anomalySeverity: 2.5, anomalyPersistence: 28, commUptime: 0.93,
    attitudeStability: 82, powerAbnormal: 14, thermalAbnormal: 11, orbitalBehavior: 85,
    propellantFraction: 0.33, solarArrayDeg: 32, batteryDeg: 30, actuatorWear: 35, thermalMargin: 58, remainingManeuvers: 45,
    dockingCompat: 88, tumblingStability: 92, orbitAccessibility: 68, controlAuthority: 88, serviceInterface: 82, graspPoints: 78, refuelPort: 100, navReadiness: 85, commResponsiveness: 92,
    conjunctionFreq: 18, orbitalCongestion: 30, maneuverability: 65, disposalCapability: 70, complianceRisk: 22, abandonmentRisk: 28, collisionExposure: 22,
    imgConfidence: 78, shapeAnomaly: 10, appendageDamage: 8, solarArrayIrreg: 14, tumblingRisk: 6, deploymentAnomaly: 5,
    Cnew: 320, Claunch: 100, Cint: 45, Cdown: 35, Cextend: 32, Crefuel: 20, Crepo: 18, Cretire: 10, Vannual: 55, DeltaTextend: 5, DeltaTrefuel: 3,
    valueAtRisk: 77,
  },
  {
    id: "atlas-geo-3", name: "ATLAS-GEO-3", operator: "Arabsat", mission: "Broadcast", orbit: "GEO",
    age: 11, designLife: 15, anomalyFreq: 7, anomalySeverity: 3.1, anomalyPersistence: 42, commUptime: 0.88,
    attitudeStability: 70, powerAbnormal: 22, thermalAbnormal: 18, orbitalBehavior: 75,
    propellantFraction: 0.29, solarArrayDeg: 38, batteryDeg: 35, actuatorWear: 40, thermalMargin: 50, remainingManeuvers: 38,
    dockingCompat: 72, tumblingStability: 78, orbitAccessibility: 65, controlAuthority: 74, serviceInterface: 70, graspPoints: 65, refuelPort: 0, navReadiness: 72, commResponsiveness: 80,
    conjunctionFreq: 42, orbitalCongestion: 58, maneuverability: 48, disposalCapability: 55, complianceRisk: 48, abandonmentRisk: 52, collisionExposure: 45,
    imgConfidence: 72, shapeAnomaly: 18, appendageDamage: 14, solarArrayIrreg: 20, tumblingRisk: 15, deploymentAnomaly: 12,
    Cnew: 290, Claunch: 92, Cint: 42, Cdown: 30, Cextend: 25, Crefuel: 0, Crepo: 22, Cretire: 9, Vannual: 48, DeltaTextend: 3, DeltaTrefuel: 0,
    valueAtRisk: 64,
  },
  {
    id: "phoenix-r2", name: "PHOENIX-R2", operator: "Maxar", mission: "Radar Imaging", orbit: "LEO",
    age: 8, designLife: 7, anomalyFreq: 14, anomalySeverity: 4.2, anomalyPersistence: 72, commUptime: 0.74,
    attitudeStability: 42, powerAbnormal: 48, thermalAbnormal: 42, orbitalBehavior: 50,
    propellantFraction: 0.09, solarArrayDeg: 62, batteryDeg: 68, actuatorWear: 72, thermalMargin: 32, remainingManeuvers: 12,
    dockingCompat: 35, tumblingStability: 38, orbitAccessibility: 88, controlAuthority: 35, serviceInterface: 30, graspPoints: 28, refuelPort: 0, navReadiness: 32, commResponsiveness: 42,
    conjunctionFreq: 72, orbitalCongestion: 78, maneuverability: 18, disposalCapability: 28, complianceRisk: 75, abandonmentRisk: 80, collisionExposure: 82,
    imgConfidence: 62, shapeAnomaly: 55, appendageDamage: 58, solarArrayIrreg: 62, tumblingRisk: 70, deploymentAnomaly: 48,
    Cnew: 350, Claunch: 110, Cint: 50, Cdown: 45, Cextend: 0, Crefuel: 0, Crepo: 0, Cretire: 14, Vannual: 62, DeltaTextend: 0, DeltaTrefuel: 0,
    valueAtRisk: 81,
  },
  {
    id: "ceres-ii", name: "CERES-II", operator: "CNES", mission: "Weather", orbit: "LEO",
    age: 13, designLife: 12, anomalyFreq: 11, anomalySeverity: 3.8, anomalyPersistence: 62, commUptime: 0.8,
    attitudeStability: 55, powerAbnormal: 38, thermalAbnormal: 32, orbitalBehavior: 60,
    propellantFraction: 0.12, solarArrayDeg: 55, batteryDeg: 58, actuatorWear: 60, thermalMargin: 38, remainingManeuvers: 18,
    dockingCompat: 42, tumblingStability: 48, orbitAccessibility: 85, controlAuthority: 45, serviceInterface: 38, graspPoints: 35, refuelPort: 0, navReadiness: 40, commResponsiveness: 52,
    conjunctionFreq: 65, orbitalCongestion: 72, maneuverability: 22, disposalCapability: 35, complianceRisk: 68, abandonmentRisk: 72, collisionExposure: 75,
    imgConfidence: 68, shapeAnomaly: 32, appendageDamage: 30, solarArrayIrreg: 40, tumblingRisk: 42, deploymentAnomaly: 28,
    Cnew: 180, Claunch: 55, Cint: 28, Cdown: 20, Cextend: 0, Crefuel: 0, Crepo: 0, Cretire: 8, Vannual: 30, DeltaTextend: 0, DeltaTrefuel: 0,
    valueAtRisk: 49,
  },
  {
    id: "lyra-9", name: "LYRA-9", operator: "Inmarsat", mission: "Maritime Connectivity", orbit: "GEO",
    age: 12, designLife: 14, anomalyFreq: 4, anomalySeverity: 2.6, anomalyPersistence: 30, commUptime: 0.92,
    attitudeStability: 80, powerAbnormal: 16, thermalAbnormal: 12, orbitalBehavior: 83,
    propellantFraction: 0.21, solarArrayDeg: 35, batteryDeg: 32, actuatorWear: 38, thermalMargin: 55, remainingManeuvers: 40,
    dockingCompat: 82, tumblingStability: 90, orbitAccessibility: 65, controlAuthority: 85, serviceInterface: 80, graspPoints: 75, refuelPort: 100, navReadiness: 82, commResponsiveness: 90,
    conjunctionFreq: 20, orbitalCongestion: 32, maneuverability: 55, disposalCapability: 65, complianceRisk: 28, abandonmentRisk: 32, collisionExposure: 25,
    imgConfidence: 76, shapeAnomaly: 12, appendageDamage: 10, solarArrayIrreg: 16, tumblingRisk: 8, deploymentAnomaly: 8,
    Cnew: 300, Claunch: 95, Cint: 42, Cdown: 32, Cextend: 30, Crefuel: 22, Crepo: 16, Cretire: 9, Vannual: 52, DeltaTextend: 4, DeltaTrefuel: 2,
    valueAtRisk: 61,
  },
];

function computeHealth(s: RawSatellite) {
  const Af = clamp(100 * (1 - s.anomalyFreq / 20));
  const As = clamp(100 * (1 - (s.anomalySeverity - 1) / 4));
  const Ap = clamp(100 - s.anomalyPersistence);
  const Cs = clamp(100 * s.commUptime);
  const Atts = clamp(s.attitudeStability);
  const Ps = clamp(100 - s.powerAbnormal);
  const Ts = clamp(100 - s.thermalAbnormal);
  const Os = clamp(s.orbitalBehavior);
  const score = clamp(0.12 * Af + 0.18 * As + 0.1 * Ap + 0.12 * Cs + 0.14 * Atts + 0.14 * Ps + 0.1 * Ts + 0.1 * Os);
  let interpretation = "Critical";
  if (score >= 85) interpretation = "Healthy";
  else if (score >= 70) interpretation = "Stable — minor degradation";
  else if (score >= 50) interpretation = "Operational concern";
  else if (score >= 30) interpretation = "Major degradation";
  return { score: Math.round(score), interpretation };
}

function computeRUL(s: RawSatellite) {
  const La = clamp(100 * Math.max(0, 1 - s.age / (1.5 * s.designLife)));
  const Pr = clamp(100 * s.propellantFraction);
  const Sd = clamp(100 - s.solarArrayDeg);
  const Bd = clamp(100 - s.batteryDeg);
  const Actd = clamp(100 - s.actuatorWear);
  const Tm = clamp(s.thermalMargin);
  const Mr = clamp(s.remainingManeuvers);
  const score = clamp(0.15 * La + 0.25 * Pr + 0.1 * Sd + 0.15 * Bd + 0.1 * Actd + 0.1 * Tm + 0.15 * Mr);
  let interpretation = "Near end-of-life";
  if (score >= 75) interpretation = "Long enough to continue";
  else if (score >= 50) interpretation = "Plan extension soon";
  else if (score >= 25) interpretation = "Nearing intervention zone";
  return { score: Math.round(score), interpretation };
}

function computeServiceability(s: RawSatellite) {
  let score = clamp(
    0.18 * s.dockingCompat +
      0.15 * s.tumblingStability +
      0.1 * s.orbitAccessibility +
      0.1 * s.controlAuthority +
      0.12 * s.serviceInterface +
      0.1 * s.graspPoints +
      0.08 * s.refuelPort +
      0.1 * s.navReadiness +
      0.07 * s.commResponsiveness,
  );
  let overrideTriggered = false;
  if (s.tumblingStability < 30 || s.dockingCompat < 25 || s.controlAuthority < 25) {
    score = Math.min(score, 35);
    overrideTriggered = true;
  }
  let interpretation = "Likely retirement/replacement only";
  if (score >= 75) interpretation = "Strong servicing candidate";
  else if (score >= 50) interpretation = "Possible but complex";
  return { score: Math.round(score), interpretation, overrideTriggered };
}

function computeRetirementUrgency(s: RawSatellite) {
  const score = clamp(
    0.1 * (100 - s.maneuverability) +
      0.15 * (100 - s.disposalCapability) +
      0.15 * s.conjunctionFreq +
      0.15 * s.orbitalCongestion +
      0.1 * s.complianceRisk +
      0.15 * s.abandonmentRisk +
      0.2 * s.collisionExposure,
  );
  let interpretation = "Low urgency";
  if (score >= 75) interpretation = "Urgent action required";
  else if (score >= 55) interpretation = "Prepare disposal / repositioning";
  else if (score >= 30) interpretation = "Watch closely";
  return { score: Math.round(score), interpretation };
}

function computeEconomics(s: RawSatellite) {
  const RB = s.Cnew + s.Claunch + s.Cint + s.Cdown;
  const NEAextend = s.DeltaTextend > 0 ? RB + s.Vannual * s.DeltaTextend - s.Cextend : -Infinity;
  const NEArefuel = s.DeltaTrefuel > 0 && s.refuelPort > 0 ? RB + s.Vannual * s.DeltaTrefuel - s.Crefuel : -Infinity;
  const NEArepo = s.Crepo > 0 ? 0.3 * RB - s.Crepo : -Infinity;
  const NEAretire = -s.Cretire + 0.05 * RB;
  const NEAreplace = 0.8 * s.Vannual * s.designLife - RB;
  const bestNEA = Math.max(NEAextend, NEArefuel, NEArepo, 0);
  const score = clamp(50 + (50 * bestNEA) / RB);
  const options = [
    { label: "Continue", cost: Math.round(s.Cretire * 0.3), addedLife: 1, NEA: Math.round(0.1 * RB), risk: "Medium" },
    ...(s.DeltaTextend > 0 ? [{ label: "Extend", cost: s.Cextend, addedLife: s.DeltaTextend, NEA: Math.round(NEAextend), risk: "Medium" }] : []),
    ...(s.DeltaTrefuel > 0 && s.refuelPort > 0 ? [{ label: "Refuel", cost: s.Crefuel, addedLife: s.DeltaTrefuel, NEA: Math.round(NEArefuel), risk: "Low-Medium" }] : []),
    ...(s.Crepo > 0 ? [{ label: "Reposition", cost: s.Crepo, addedLife: 0, NEA: Math.round(NEArepo), risk: "Low" }] : []),
    { label: "Retire", cost: s.Cretire, addedLife: 0, NEA: Math.round(NEAretire), risk: "Low" },
    { label: "Replace", cost: RB, addedLife: s.designLife, NEA: Math.round(NEAreplace), risk: "High" },
  ];
  let interpretation = "Retire or replace likely";
  if (score >= 70) interpretation = "Strong economic case for intervention";
  else if (score >= 40) interpretation = "Conditional — review carefully";
  return { score: Math.round(score), RB: Math.round(RB), options, interpretation };
}

function computeExternalDamage(s: RawSatellite) {
  const score = clamp(
    0.1 * (100 - s.imgConfidence) +
      0.15 * s.shapeAnomaly +
      0.2 * s.appendageDamage +
      0.2 * s.solarArrayIrreg +
      0.2 * s.tumblingRisk +
      0.15 * s.deploymentAnomaly,
  );
  let interpretation = "No visible concern";
  if (score >= 50) interpretation = "Severe visible abnormality";
  else if (score >= 25) interpretation = "Moderate external concern";
  else if (score >= 10) interpretation = "Minor anomaly noted";
  return { score: Math.round(score), interpretation };
}

function computeRecommendation(h: number, rul: number, srv: number, urg: number, eco: number, ext: number, s: RawSatellite) {
  const OpScore = clamp(0.22 * h + 0.23 * rul + 0.22 * srv + 0.13 * (100 - urg) + 0.2 * eco);
  let rec: Recommendation = "Monitor";
  let reason = "Borderline condition — stable for now but warrants closer observation before intervention.";
  if (h < 35 && rul < 25 && srv < 35) {
    rec = "Replace";
    reason = "Critical health, near-zero RUL, and low serviceability make replacement the only credible path.";
  } else if (urg > 70 && h < 45 && srv < 45) {
    rec = "Retire";
    reason = "High retirement urgency combined with poor health and limited servicing options.";
  } else if (s.propellantFraction < 0.2 && srv > 65 && eco > 60 && s.refuelPort > 0) {
    rec = "Refuel";
    reason = "Low propellant reserve with strong servicing profile and positive economic case for refueling.";
  } else if (srv > 65 && eco > 65 && h > 45 && s.refuelPort === 0) {
    rec = "Extend";
    reason = "Good serviceability and economics support life extension without a refuel path.";
  } else if (urg >= 40 && urg < 70 && srv > 45 && eco > 40) {
    rec = "Reposition";
    reason = "Moderate urgency with residual maneuverability; repositioning preserves asset and defers replacement.";
  } else if (h > 75 && rul > 65 && urg < 40) {
    rec = "Continue";
    reason = "Strong health, ample remaining life, and low retirement urgency support continued nominal operations.";
  }
  const confidence = clamp(60 + 0.15 * h + 0.1 * rul - 0.08 * ext + 0.05 * srv);
  return { rec, reason, OpScore: Math.round(OpScore), confidence: Math.round(confidence) };
}

const SATELLITES: ScoredSatellite[] = RAW_SATELLITES.map((s) => {
  const health = computeHealth(s);
  const rul = computeRUL(s);
  const srv = computeServiceability(s);
  const urg = computeRetirementUrgency(s);
  const eco = computeEconomics(s);
  const ext = computeExternalDamage(s);
  const eng = computeRecommendation(health.score, rul.score, srv.score, urg.score, eco.score, ext.score, s);
  return { ...s, health, rul, srv, urg, eco, ext, eng };
});

const REC_COLORS: Record<Recommendation, string> = {
  Continue: "border-emerald-400/25 bg-emerald-500/15 text-emerald-300",
  Monitor: "border-amber-400/25 bg-amber-500/15 text-amber-300",
  Extend: "border-sky-400/25 bg-sky-500/15 text-sky-300",
  Refuel: "border-cyan-400/25 bg-cyan-500/15 text-cyan-300",
  Reposition: "border-violet-400/25 bg-violet-500/15 text-violet-300",
  Retire: "border-rose-400/25 bg-rose-500/15 text-rose-300",
  Replace: "border-red-400/25 bg-red-500/15 text-red-300",
};

const NAV = ["Overview", "Fleet", "Detail", "Engine", "Economics", "Alerts"] as const;

type Page = (typeof NAV)[number];

function cx(...v: Array<string | false | null | undefined>) {
  return v.filter(Boolean).join(" ");
}

function Badge({ label, tone }: { label: string; tone?: string }) {
  return <span className={cx("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", tone || "border-slate-700 bg-slate-800/80 text-slate-300")}>{label}</span>;
}

function RecBadge({ rec }: { rec: Recommendation }) {
  return <Badge label={rec} tone={REC_COLORS[rec]} />;
}

function SectionTitle({ kicker, title, description }: { kicker: string; title: string; description?: string }) {
  return (
    <div className="space-y-1.5">
      <div className="text-xs font-medium uppercase tracking-[0.22em] text-sky-300/80">{kicker}</div>
      <h2 className="text-2xl font-semibold tracking-tight text-white">{title}</h2>
      {description && <p className="max-w-3xl text-sm leading-6 text-slate-400">{description}</p>}
    </div>
  );
}

function ScoreBar({ label, value, helper }: { label: string; value: number; helper?: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-slate-400">{label}</span>
        <span className="text-sm font-semibold text-white">{value}</span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-800">
        <div className="h-1.5 rounded-full bg-gradient-to-r from-sky-400 via-cyan-400 to-violet-400" style={{ width: `${value}%` }} />
      </div>
      {helper && <div className="mt-1.5 text-xs leading-5 text-slate-500">{helper}</div>}
    </div>
  );
}

function KpiCard({ label, value, sub }: { label: string; value: string | number; sub: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur transition-all hover:-translate-y-1 hover:border-sky-400/20">
      <div className="mb-4 flex items-center justify-between">
        <div className="rounded-2xl border border-sky-400/20 bg-sky-400/10 p-2 text-sky-300">✦</div>
        <span className="text-xs text-slate-500">{sub}</span>
      </div>
      <div className="text-sm text-slate-400">{label}</div>
      <div className="mt-1 text-3xl font-semibold text-white">{value}</div>
    </div>
  );
}

function OverviewPage({ setPage, setSel }: { setPage: (page: Page) => void; setSel: (s: ScoredSatellite) => void }) {
  const recoCounts = Object.entries(SATELLITES.reduce<Record<string, number>>((acc, s) => {
    acc[s.eng.rec] = (acc[s.eng.rec] || 0) + 1;
    return acc;
  }, {})).map(([name, value]) => ({ name, value }));

  const orbitCounts = Object.entries(SATELLITES.reduce<Record<string, number>>((acc, s) => {
    acc[s.orbit] = (acc[s.orbit] || 0) + 1;
    return acc;
  }, {})).map(([name, value]) => ({ name, value }));

  const totalValue = SATELLITES.reduce((a, s) => a + s.valueAtRisk, 0);
  const healthy = SATELLITES.filter((s) => s.health.score >= 75).length;
  const atRisk = SATELLITES.filter((s) => s.urg.score >= 55).length;
  const serviceable = SATELLITES.filter((s) => s.srv.score >= 65).length;
  const top4 = [...SATELLITES].sort((a, b) => b.valueAtRisk + b.urg.score - (a.valueAtRisk + a.urg.score)).slice(0, 4);

  return (
    <div className="space-y-14">
      <section className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr] lg:items-center">
        <div className="space-y-6">
          <Badge label="Satellite Lifecycle Intelligence · Phase 2" tone="border-sky-400/20 bg-sky-400/10 text-sky-300" />
          <h1 className="text-5xl font-semibold tracking-tight text-white md:text-6xl">A real decision layer for aging satellite fleets.</h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-400">Six scored metric families. Transparent sub-score breakdowns. Rule-based recommendation engine. Economic option comparison. Built for operators, credible enough for investors.</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => setPage("Fleet")} className="rounded-2xl bg-white px-5 py-3 text-sm font-medium text-slate-950">Open fleet →</button>
            <button onClick={() => setPage("Engine")} className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-medium text-white">View scoring engine</button>
          </div>
          <div className="grid gap-4 pt-4 sm:grid-cols-3">
            {[["8", "sample satellites"], [`$${totalValue}M`, "fleet value analysed"], ["6", "metric families"]].map(([v, l]) => (
              <div key={l} className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
                <div className="text-2xl font-semibold text-white">{v}</div>
                <div className="mt-1 text-sm text-slate-400">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[30px] border border-white/10 bg-gradient-to-br from-slate-900 to-slate-950 p-4 shadow-2xl shadow-black/30">
          {(() => {
            const sat = SATELLITES.find((s) => s.id === "solaris-3")!;
            return (
              <div className="rounded-[26px] border border-white/10 bg-slate-950/80 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-500">Featured asset</div>
                    <div className="mt-1 text-xl font-semibold text-white">{sat.name}</div>
                  </div>
                  <RecBadge rec={sat.eng.rec} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <ScoreBar label="Health" value={sat.health.score} />
                  <ScoreBar label="RUL" value={sat.rul.score} />
                  <ScoreBar label="Serviceability" value={sat.srv.score} />
                  <ScoreBar label="Economics" value={sat.eco.score} />
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <div className="text-xs uppercase tracking-widest text-slate-500">Engine reasoning</div>
                  <p className="mt-1.5 text-sm leading-5 text-slate-300">{sat.eng.reason}</p>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      <section className="space-y-8">
        <SectionTitle kicker="Executive Dashboard" title="Mission-control visibility across the fleet" description="Computed KPIs and recommendation distribution from the scoring engine." />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <KpiCard label="Monitored" value={SATELLITES.length} sub="Fleet scope" />
          <KpiCard label="Healthy" value={healthy} sub="Health ≥ 75" />
          <KpiCard label="At risk" value={atRisk} sub="Urgency ≥ 55" />
          <KpiCard label="Serviceable" value={serviceable} sub="Serviceability ≥ 65" />
          <KpiCard label="Value at risk" value={`$${totalValue}M`} sub="Portfolio" />
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-4 text-base font-semibold text-white">Recommendation distribution</div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recoCounts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} fill="#60a5fa" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5">
            <div className="mb-4 text-base font-semibold text-white">Orbit distribution</div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={orbitCounts} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={5}>
                    {orbitCounts.map((_, i) => <Cell key={i} fill={["#60a5fa", "#22c55e", "#a78bfa"][i % 3]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: 12, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5">
          <div className="mb-4 text-base font-semibold text-white">Priority queue</div>
          <div className="grid gap-4 md:grid-cols-2">
            {top4.map((s) => (
              <button key={s.id} onClick={() => { setSel(s); setPage("Detail"); }} className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-left hover:border-sky-400/25">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">{s.name}</div>
                    <div className="mt-1 text-xs text-slate-500">{s.operator} · {s.orbit} · {s.mission}</div>
                  </div>
                  <RecBadge rec={s.eng.rec} />
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-400">{s.eng.reason}</p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function FleetPage({ sel, setSel, setPage }: { sel: ScoredSatellite; setSel: (s: ScoredSatellite) => void; setPage: (page: Page) => void }) {
  const [query, setQuery] = useState("");
  const filtered = SATELLITES.filter((s) => [s.name, s.operator, s.mission, s.orbit, s.eng.rec].join(" ").toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="space-y-8">
      <SectionTitle kicker="Fleet" title="Fleet overview with computed scores" description="Search the scored satellites and open a detail workspace for any asset." />
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by satellite, operator, mission, orbit, or recommendation" className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500" />
      <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.03]">
        <table className="min-w-full text-left">
          <thead className="border-b border-white/10 text-xs uppercase tracking-[0.16em] text-slate-500">
            <tr>
              {['Satellite', 'Orbit', 'Health', 'RUL', 'Service', 'Urgency', 'Economics', 'Recommendation'].map((h) => <th key={h} className="px-5 py-4 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} onClick={() => { setSel(s); setPage("Detail"); }} className={cx("cursor-pointer border-b border-white/5 transition hover:bg-white/[0.035]", sel.id === s.id && "bg-sky-400/5")}>
                <td className="px-5 py-4"><div className="font-medium text-white">{s.name}</div><div className="mt-1 text-sm text-slate-500">{s.operator}</div></td>
                <td className="px-5 py-4 text-sm text-slate-300">{s.orbit}</td>
                <td className="px-5 py-4 text-sm text-white">{s.health.score}</td>
                <td className="px-5 py-4 text-sm text-white">{s.rul.score}</td>
                <td className="px-5 py-4 text-sm text-white">{s.srv.score}</td>
                <td className="px-5 py-4 text-sm text-white">{s.urg.score}</td>
                <td className="px-5 py-4 text-sm text-white">{s.eco.score}</td>
                <td className="px-5 py-4"><RecBadge rec={s.eng.rec} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DetailPage({ s }: { s: ScoredSatellite }) {
  const radar = [
    { metric: 'Health', value: s.health.score },
    { metric: 'RUL', value: s.rul.score },
    { metric: 'Service', value: s.srv.score },
    { metric: 'Urgency', value: 100 - s.urg.score },
    { metric: 'Economics', value: s.eco.score },
    { metric: 'External', value: 100 - s.ext.score },
  ];
  const trend = [
    { q: 'Q1', v: 82 },
    { q: 'Q2', v: 76 },
    { q: 'Q3', v: 69 },
    { q: 'Q4', v: 63 },
    { q: 'Q5', v: 58 },
  ];
  const bestEco = [...s.eco.options].sort((a, b) => b.NEA - a.NEA)[0];
  return (
    <div className="space-y-8">
      <SectionTitle kicker="Satellite Detail" title={`${s.name} · mission decision workspace`} description="Transparent view of the current recommendation, score families, economics, and operator-facing reasoning." />
      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2"><h3 className="text-2xl font-semibold text-white">{s.name}</h3><RecBadge rec={s.eng.rec} /></div>
              <p className="mt-2 text-sm text-slate-400">{s.operator} · {s.mission} · {s.orbit} · {s.age} years in service</p>
            </div>
            <div className="rounded-3xl border border-sky-400/20 bg-sky-400/10 px-4 py-3 text-right"><div className="text-xs uppercase tracking-[0.18em] text-sky-300/70">Confidence</div><div className="mt-1 text-2xl font-semibold text-white">{s.eng.confidence}%</div></div>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <ScoreBar label="Health" value={s.health.score} helper={s.health.interpretation} />
            <ScoreBar label="Remaining useful life" value={s.rul.score} helper={s.rul.interpretation} />
            <ScoreBar label="Serviceability" value={s.srv.score} helper={s.srv.interpretation} />
            <ScoreBar label="Retirement urgency" value={s.urg.score} helper={s.urg.interpretation} />
            <ScoreBar label="Economics" value={s.eco.score} helper={s.eco.interpretation} />
            <ScoreBar label="External condition" value={100 - s.ext.score} helper={s.ext.interpretation} />
          </div>
        </div>
        <div className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6">
          <div className="text-sm text-slate-400">Recommended pathway</div>
          <div className="mt-2 text-2xl font-semibold text-white">{s.eng.rec}</div>
          <p className="mt-3 text-sm leading-6 text-slate-400">{s.eng.reason}</p>
          <div className="mt-6 space-y-3">
            <div className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-300">Propellant reserve: {Math.round(s.propellantFraction * 100)}%</div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-300">Value at risk: ${s.valueAtRisk}M</div>
            <div className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-300">Best economic option: {bestEco.label} ({bestEco.NEA > 0 ? `+$${bestEco.NEA}M` : `${bestEco.NEA}M`})</div>
          </div>
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-4 text-lg font-semibold text-white">Metric radar</div>
          <div className="h-80"><ResponsiveContainer width="100%" height="100%"><RadarChart data={radar}><PolarGrid stroke="#1e293b" /><PolarAngleAxis dataKey="metric" stroke="#94a3b8" /><PolarRadiusAxis stroke="#334155" /><ReRadar dataKey="value" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.3} /></RadarChart></ResponsiveContainer></div>
        </div>
        <div className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-4 text-lg font-semibold text-white">Lifecycle trend</div>
          <div className="h-80"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend}><defs><linearGradient id="grad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8} /><stop offset="95%" stopColor="#38bdf8" stopOpacity={0.05} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#1e293b" /><XAxis dataKey="q" stroke="#64748b" /><YAxis stroke="#64748b" /><Tooltip contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: 12, fontSize: 12 }} /><Area type="monotone" dataKey="v" stroke="#38bdf8" fill="url(#grad)" /></AreaChart></ResponsiveContainer></div>
        </div>
      </div>
    </div>
  );
}

function EnginePage() {
  const families = [
    ["Health", "0.12·Af + 0.18·As + 0.10·Ap + 0.12·Cs + 0.14·Atts + 0.14·Ps + 0.10·Ts + 0.10·Os"],
    ["Remaining Useful Life", "0.15·La + 0.25·Pr + 0.10·Sd + 0.15·Bd + 0.10·Actd + 0.10·Tm + 0.15·Mr"],
    ["Serviceability", "0.18·Dc + 0.15·Ts + 0.10·Oa + 0.10·Ca + 0.12·Is + 0.10·Gs + 0.08·Rp + 0.10·Nr + 0.07·Commr"],
    ["Retirement Urgency", "0.10·(100−Ma) + 0.15·(100−Dc) + 0.15·Cf + 0.15·Oc + 0.10·Compr + 0.15·Abr + 0.20·Colr"],
    ["Economic Priority", "50 + 50 × max(NEAextend, NEArefuel, NEArepo) / RB"],
    ["Operational Score", "0.22·Health + 0.23·RUL + 0.22·Serviceability + 0.13·(100−Urgency) + 0.20·Economics"],
  ];
  return (
    <div className="space-y-8">
      <SectionTitle kicker="Decision Engine" title="Scoring architecture and recommendation logic" description="This cleaned preview keeps the Phase 2 logic visible: six score families, an operational score, and rule-based recommendation outputs." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {families.map(([name, formula]) => (
          <div key={name} className="rounded-[22px] border border-white/10 bg-white/[0.03] p-5">
            <div className="text-sm font-semibold text-white">{name}</div>
            <div className="mt-2 rounded-xl border border-white/10 bg-slate-950/70 p-3 text-xs leading-6 text-sky-300">{formula}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EconomicsPage({ s }: { s: ScoredSatellite }) {
  const options = [...s.eco.options].sort((a, b) => b.NEA - a.NEA);
  return (
    <div className="space-y-8">
      <SectionTitle kicker="Economics" title={`Economic comparison for ${s.name}`} description="Ranked intervention options based on the local economic model in the pasted code." />
      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <div className="overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.03]">
          <table className="min-w-full text-left">
            <thead className="border-b border-white/10 text-xs uppercase tracking-[0.16em] text-slate-500"><tr>{['Option','Cost ($M)','Added life','Risk','NEA'].map((h)=> <th key={h} className="px-5 py-4 font-medium">{h}</th>)}</tr></thead>
            <tbody>{options.map((o)=> <tr key={o.label} className="border-b border-white/5"><td className="px-5 py-4 font-medium text-white">{o.label}</td><td className="px-5 py-4 text-sm text-slate-300">{o.cost}</td><td className="px-5 py-4 text-sm text-slate-300">{o.addedLife}</td><td className="px-5 py-4 text-sm text-slate-300">{o.risk}</td><td className={cx("px-5 py-4 text-sm font-semibold", o.NEA > 0 ? "text-emerald-400" : "text-slate-400")}>{o.NEA}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="rounded-[30px] border border-white/10 bg-white/[0.03] p-6"><div className="mb-4 text-lg font-semibold text-white">Net economic advantage</div><div className="h-80"><ResponsiveContainer width="100%" height="100%"><BarChart data={options}><CartesianGrid strokeDasharray="3 3" stroke="#1e293b" /><XAxis dataKey="label" stroke="#64748b" /><YAxis stroke="#64748b" /><Tooltip contentStyle={{ background: "#020617", border: "1px solid #1e293b", borderRadius: 12, fontSize: 12 }} /><Bar dataKey="NEA" fill="#22d3ee" radius={[8,8,0,0]} /></BarChart></ResponsiveContainer></div></div>
      </div>
    </div>
  );
}

function AlertsPage({ setSel, setPage }: { setSel: (s: ScoredSatellite) => void; setPage: (page: Page) => void }) {
  const alerts = SATELLITES.filter((s) => s.urg.score >= 55 || s.valueAtRisk >= 60 || s.health.score < 45).sort((a, b) => b.urg.score + b.valueAtRisk - (a.urg.score + a.valueAtRisk));
  return (
    <div className="space-y-8">
      <SectionTitle kicker="Alerts" title="Priority queue and intervention watchlist" description="Rules-driven list based on urgency, value at risk, and low health states." />
      <div className="space-y-4">
        {alerts.map((s) => (
          <button key={s.id} onClick={() => { setSel(s); setPage("Detail"); }} className="w-full rounded-[24px] border border-white/10 bg-white/[0.03] p-5 text-left hover:border-sky-400/25">
            <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex items-center gap-2"><div className="text-lg font-semibold text-white">{s.name}</div><RecBadge rec={s.eng.rec} /></div><div className="mt-1 text-sm text-slate-400">{s.operator} · {s.mission} · {s.orbit}</div></div><div className="flex gap-2"><Badge label={`Urgency ${s.urg.score}`} /><Badge label={`$${s.valueAtRisk}M at risk`} /></div></div>
            <p className="mt-3 text-sm leading-6 text-slate-400">{s.eng.reason}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  const [page, setPage] = useState<Page>("Overview");
  const [sel, setSel] = useState<ScoredSatellite>(SATELLITES[1]);
  return (
    <div className="w-full bg-[#020617] text-white" style={{ fontFamily: "DM Sans, Inter, system-ui, sans-serif" }}>
      <div className="pointer-events-none fixed inset-0" style={{ background: "radial-gradient(circle at top left, rgba(56,189,248,0.10) 0%, transparent 28%), radial-gradient(circle at top right, rgba(167,139,250,0.08) 0%, transparent 22%)" }} />
      <div className="relative mx-auto grid min-h-screen max-w-[1680px] lg:grid-cols-[260px_1fr]">
        <aside className="sticky top-0 h-screen overflow-y-auto border-r border-white/10 bg-slate-950/80 p-5 backdrop-blur-xl">
          <div className="mb-8 flex items-center gap-3"><div className="rounded-xl border border-sky-400/25 bg-sky-400/10 p-2.5 text-sky-300">✺</div><div><div className="text-xs text-slate-500">LifecycleOS</div><div className="text-base font-semibold text-white">Orbital Intelligence</div></div></div>
          <div className="mb-6 rounded-2xl border border-emerald-400/15 bg-emerald-400/5 p-3"><div className="text-xs uppercase tracking-widest text-emerald-300/70">Preview active</div><div className="mt-1 text-xs text-slate-400">Cleaned version of your pasted Phase 2 code</div></div>
          <nav className="space-y-1">{NAV.map((item) => <button key={item} onClick={() => setPage(item)} className={cx("flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition", page === item ? "bg-white font-semibold text-slate-950" : "text-slate-300 hover:bg-white/[0.05]")}><span>{item}</span><span className="text-xs opacity-40">›</span></button>)}</nav>
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4"><div className="mb-2 text-xs uppercase tracking-widest text-slate-500">Active satellite</div><div className="text-sm font-semibold text-white">{sel.name}</div><div className="mt-0.5 text-xs text-slate-500">{sel.operator} · {sel.orbit}</div><div className="mt-2"><RecBadge rec={sel.eng.rec} /></div></div>
        </aside>
        <main className="p-6 md:p-8 xl:p-10">
          {page === "Overview" && <OverviewPage setPage={setPage} setSel={setSel} />}
          {page === "Fleet" && <FleetPage sel={sel} setSel={setSel} setPage={setPage} />}
          {page === "Detail" && <DetailPage s={sel} />}
          {page === "Engine" && <EnginePage />}
          {page === "Economics" && <EconomicsPage s={sel} />}
          {page === "Alerts" && <AlertsPage setSel={setSel} setPage={setPage} />}
        </main>
      </div>
    </div>
  );
}

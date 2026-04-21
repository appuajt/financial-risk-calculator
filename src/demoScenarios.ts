import type { ResultsFirstFoldProps } from "./components/ResultsFirstFold";

/** Demo data for High / Moderate / Low carousel in App. */
export const RISK_DEMO_SCENARIOS: ResultsFirstFoldProps[] = [
  {
    riskLevel: "high",
    healthCoverage: { current: 5_00_000, recommended: 25_00_000 },
    lifeCoverage: { current: 10_00_000, recommended: 30_00_000 },
  },
  {
    riskLevel: "moderate",
    healthCoverage: { current: 15_00_000, recommended: 25_00_000 },
    lifeCoverage: { current: 35_00_000, recommended: 50_00_000 },
  },
  {
    riskLevel: "low",
    healthCoverage: { current: 25_00_000, recommended: 25_00_000 },
    lifeCoverage: { current: 1_00_00_000, recommended: 1_00_00_000 },
  },
];

export const RISK_DEMO_TAB_LABELS = [
  "High financial risk preview",
  "Moderate financial risk preview",
  "Low financial risk preview",
] as const;

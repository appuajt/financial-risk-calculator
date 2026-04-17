import type { ResultsFirstFoldProps } from "./components/ResultsFirstFold";

/** Demo data for High / Moderate / Low carousel in App. */
export const RISK_DEMO_SCENARIOS: ResultsFirstFoldProps[] = [
  {
    riskLevel: "high",
    familySizeLabel: "4 members (you, spouse, 2 children)",
    cityLabel: "Mumbai",
    heroKind: "health",
    currentCoverageInr: 5_00_000,
    recommendedCoverageInr: 25_00_000,
    primaryDriver:
      "In Mumbai, a big hospital bill can outrun your current cover. Closing the gap matters most if corporate cover ever stops.",
  },
  {
    riskLevel: "moderate",
    familySizeLabel: "4 members (you, spouse, 2 children)",
    cityLabel: "Mumbai",
    heroKind: "health",
    currentCoverageInr: 15_00_000,
    recommendedCoverageInr: 25_00_000,
    primaryDriver:
      "You are closer to the recommended cover, but a gap remains if premiums rise or your employer reduces benefits.",
  },
  {
    riskLevel: "low",
    familySizeLabel: "4 members (you, spouse, 2 children)",
    cityLabel: "Mumbai",
    heroKind: "health",
    currentCoverageInr: 25_00_000,
    recommendedCoverageInr: 25_00_000,
    primaryDriver:
      "You meet the recommended cover for your profile. Revisit after major life changes so cover keeps pace with costs.",
  },
];

export const RISK_DEMO_TAB_LABELS = [
  "High financial risk preview",
  "Moderate financial risk preview",
  "Low financial risk preview",
] as const;

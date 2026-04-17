import { useState } from "react";
import { ResultsFirstFold } from "./components/ResultsFirstFold";
import { RISK_DEMO_SCENARIOS, RISK_DEMO_TAB_LABELS } from "./demoScenarios";

export function App() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="appShell">
      <ResultsFirstFold {...RISK_DEMO_SCENARIOS[activeIndex]} />
      <div
        className="riskPreviewDots"
        role="tablist"
        aria-label="Risk level samples"
      >
        {RISK_DEMO_SCENARIOS.map((_, index) => (
          <button
            key={RISK_DEMO_TAB_LABELS[index]}
            type="button"
            className={`riskPreviewDots__btn${index === activeIndex ? " is-active" : ""}`}
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={RISK_DEMO_TAB_LABELS[index]}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>
    </div>
  );
}

export type RiskLevel = "high" | "moderate" | "low";

export interface CoveragePair {
  current: number;
  recommended: number;
}

export interface ResultsFirstFoldProps {
  riskLevel: RiskLevel;
  healthCoverage: CoveragePair;
  lifeCoverage: CoveragePair;
}

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function riskWord(level: RiskLevel): string {
  switch (level) {
    case "high":
      return "HIGH";
    case "moderate":
      return "MODERATE";
    case "low":
      return "LOW";
  }
}

/** Compact display: lakhs as ₹5L / ₹55L; from 1 Cr as ₹1Cr / ₹1.5Cr (one decimal when needed). */
function formatCoverageShort(amount: number): string {
  if (amount >= 1_00_00_000) {
    const crores = amount / 1_00_00_000;
    const rounded = Math.round(crores * 10) / 10;
    const display = Number.isInteger(rounded)
      ? String(rounded)
      : rounded.toFixed(1).replace(/\.0$/, "");
    return `₹${display}Cr`;
  }
  if (amount >= 1_00_000) {
    const lakhs = amount / 1_00_000;
    const rounded = Math.round(lakhs * 10) / 10;
    const display = Number.isInteger(rounded)
      ? String(rounded)
      : rounded.toFixed(1).replace(/\.0$/, "");
    return `₹${display}L`;
  }
  if (amount >= 1_000) {
    return `₹${Math.round(amount / 1_000)}K`;
  }
  return inr.format(amount);
}

/** Upper bound for the meter axis: at least max(current, recommended), rounded up to a readable band. */
function scaleMaxForCoverage(current: number, recommended: number): number {
  const raw = Math.max(current, recommended, 1);
  const L = 1_00_000;
  const Cr = 1_00_00_000;
  if (raw >= Cr) {
    return Math.ceil(raw / Cr) * Cr;
  }
  const lakhs = raw / L;
  if (lakhs <= 5) {
    return 5 * L;
  }
  if (lakhs <= 10) {
    return 10 * L;
  }
  if (lakhs <= 25) {
    return 25 * L;
  }
  if (lakhs <= 50) {
    return 50 * L;
  }
  if (lakhs <= 100) {
    return 100 * L;
  }
  return Math.ceil(lakhs / 50) * 50 * L;
}

/**
 * Meter fill: current as a share of the chart max (0–maxScale), so the bar aligns with the ₹0–₹max labels.
 * maxScale is always >= max(current, recommended).
 */
function meterFillPercent(current: number, maxScale: number): number {
  if (maxScale <= 0) {
    return 0;
  }
  return Math.min(100, (current / maxScale) * 100);
}

/** Full INR in shortfall blocks; zero reads as "Nil". */
function formatGapTableValue(shortfall: number): string {
  if (shortfall <= 0) {
    return "Nil";
  }
  return inr.format(shortfall);
}

function shortfallForPair(pair: CoveragePair): number {
  return Math.max(0, pair.recommended - pair.current);
}

/** Lead-in for hero cost line: moderate is slightly softer than high. */
function emergencyLeadCopy(level: RiskLevel): string {
  if (level === "moderate") {
    return "A serious health or life event could still leave you short by up to";
  }
  return "A medical or life emergency could cost you up to";
}

/** Section icon: PNG assets in /public/icons/. */
function AnalysisHeadingIcon({ kind }: { kind: "health" | "life" }) {
  const src =
    kind === "life" ? "/icons/life-coverage.png" : "/icons/health-coverage.png";
  return (
    <img
      src={src}
      alt=""
      className="analysisCard__headingIcon analysisCard__headingIcon--badge"
      aria-hidden
    />
  );
}

function AnalysisFamilyLink({ sectionTitle }: { sectionTitle: string }) {
  return (
    <button
      type="button"
      className="analysisCard__familyLink"
      aria-label={`What does this mean for my family? ${sectionTitle}`}
    >
      <span className="analysisCard__familyLinkLabel">
        What does this mean for my family?
      </span>
      <span className="analysisCard__familyLinkChev" aria-hidden>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path
            d="M9 6l6 6-6 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </button>
  );
}

function CoverageAnalysisSection({
  kind,
  title,
  current,
  recommended,
  riskLevel,
  headingId,
}: {
  kind: "health" | "life";
  title: string;
  current: number;
  recommended: number;
  riskLevel: RiskLevel;
  headingId: string;
}) {
  const shortfall = shortfallForPair({ current, recommended });
  const maxScale = scaleMaxForCoverage(current, recommended);
  const fillPct = meterFillPercent(current, maxScale);
  const currentShort = formatCoverageShort(current);
  const scaleMinLabel = "₹0";
  const scaleMaxLabel = formatCoverageShort(maxScale);
  const ariaMeter = `Scale from ${scaleMinLabel} to ${scaleMaxLabel}. Current coverage ${inr.format(
    current,
  )}, about ${Math.round(fillPct)}% along the scale.`;

  const shortfallNarrative =
    riskLevel === "moderate" ? (
      kind === "health" ? (
        <ul className="shortfall__list">
          <li>Your {currentShort} cover can handle some medical costs.</li>
          <li>
            However, a major hospitalisation or multiple treatments in a year
            could still strain your savings.
          </li>
        </ul>
      ) : (
        <ul className="shortfall__list">
          <li>
            Your current term cover may not be enough to support your family
            long-term.
          </li>
          <li>
            It may fall short for expenses like education, loans, and daily
            living.
          </li>
        </ul>
      )
    ) : riskLevel === "low" ? (
      kind === "health" ? (
        <p className="shortfall__prose">
          Your {currentShort} cover is adequate for most medical needs. Even a
          major hospitalisation is unlikely to create financial strain.
        </p>
      ) : (
        <ul className="shortfall__list">
          <li>Your cover is sufficient to replace your income.</li>
          <li>
            It can help your family manage everyday expenses and stay
            financially stable.
          </li>
        </ul>
      )
    ) : (
      <ul className="shortfall__list">
        {kind === "health" ? (
          <>
            <li>
              {currentShort} leaves you under-protected for large hospital bills.
            </li>
            <li>
              A single major treatment can result in high out-of-pocket expenses.
            </li>
          </>
        ) : (
          <>
            <li>
              {currentShort} may not fully replace income or cover loans if
              something happens to you.
            </li>
            <li>
              Dependents could face a funding gap for long-term goals or daily
              expenses.
            </li>
          </>
        )}
      </ul>
    );

  return (
    <section
      className={`analysisCard analysisCard--${riskLevel}`}
      aria-labelledby={headingId}
    >
      <h2 id={headingId} className="analysisCard__title">
        <AnalysisHeadingIcon kind={kind} />
        <span className="analysisCard__titleText">{title}</span>
      </h2>

      <div className="compare">
        <div className="compare__col">
          <span className="compare__label">Current coverage</span>
          <span className="compare__value">{inr.format(current)}</span>
        </div>
        <div className="compare__divider" aria-hidden />
        <div className="compare__col">
          <span className="compare__label">Recommended</span>
          <span className="compare__value compare__value--emphasis">
            {inr.format(recommended)}
          </span>
        </div>
      </div>

      <div className="meterWrap">
        <div className="meter" role="img" aria-label={ariaMeter}>
          <div className="meter__fill" style={{ width: `${fillPct}%` }} />
        </div>
        <div className="meterScale" aria-hidden>
          <span className="meterScale__edge">{scaleMinLabel}</span>
          <span className="meterScale__edge meterScale__edge--right">
            {scaleMaxLabel}
          </span>
        </div>
      </div>

      <div
        className={`shortfall${riskLevel === "low" ? " shortfall--bulletsOnly" : ""}`}
      >
        {riskLevel !== "low" ? (
          <>
            <p className="shortfall__label">Estimated coverage gap</p>
            <p className="shortfall__amount">
              <strong className="shortfall__amountText">
                {inr.format(shortfall)}
              </strong>
            </p>
          </>
        ) : null}
        {shortfallNarrative}
      </div>

      <AnalysisFamilyLink sectionTitle={title} />
    </section>
  );
}

function BackChevronIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <path
        d="M15 18l-6-6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ResultsFirstFold({
  riskLevel,
  healthCoverage,
  lifeCoverage,
}: ResultsFirstFoldProps) {
  const word = riskWord(riskLevel);
  const healthGap = shortfallForPair(healthCoverage);
  const lifeGap = shortfallForPair(lifeCoverage);
  const totalShortfall = healthGap + lifeGap;

  return (
    <article className="firstFold" aria-labelledby="results-heading">
      <div className="firstFoldTopBar">
        <button
          type="button"
          className="firstFoldBack"
          aria-label="Back"
          onClick={() => window.history.back()}
        >
          <BackChevronIcon />
        </button>
        <h1 id="results-heading" className="firstFoldTopBar__title">
          Financial risk report
        </h1>
      </div>

      <section
        className="firstFoldHero"
        aria-label={`Financial risk ${word}. ${formatGapTableValue(totalShortfall)} total coverage gap.`}
      >
        <p className="firstFoldHero__lead">
          Your family&apos;s financial risk is
        </p>
        <p
          className={`firstFoldHero__level firstFoldHero__level--${riskLevel}`}
        >
          {word}
        </p>

        <div className="firstFoldHero__visual" aria-hidden>
          <span className="firstFoldHero__visualLabel">VISUAL</span>
        </div>

        {totalShortfall > 0 ? (
          <div className="firstFoldHero__explain">
            <p className="firstFoldHero__costLine">
              {emergencyLeadCopy(riskLevel)}{" "}
              <span className="firstFoldHero__costAmount">
                {formatCoverageShort(totalShortfall)}
              </span>
            </p>
          </div>
        ) : (
          <p className="firstFoldHero__adequate">
            You have adequate coverage. It can take care of medical or life
            emergencies without affecting your savings.
          </p>
        )}
      </section>

      <div id="analysis-coverage">
        <CoverageAnalysisSection
          kind="health"
          title="Health coverage analysis"
          current={healthCoverage.current}
          recommended={healthCoverage.recommended}
          riskLevel={riskLevel}
          headingId="analysis-heading-health"
        />

        <CoverageAnalysisSection
          kind="life"
          title="Life coverage analysis"
          current={lifeCoverage.current}
          recommended={lifeCoverage.recommended}
          riskLevel={riskLevel}
          headingId="analysis-heading-life"
        />
      </div>

      <style>{`
        .firstFold {
          width: 100%;
          max-width: 420px;
          background: var(--color-white);
          border-radius: var(--radius-card);
          box-shadow: var(--shadow-card);
          padding: 18px 22px 24px;
          border: 1px solid var(--color-border);
        }

        .firstFoldTopBar {
          display: grid;
          grid-template-columns: 2.5rem minmax(0, 1fr);
          align-items: center;
          gap: 8px;
          margin-bottom: 18px;
        }

        .firstFoldBack {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 2.5rem;
          height: 2.5rem;
          margin: 0;
          padding: 0;
          border: none;
          border-radius: 10px;
          background: transparent;
          color: var(--color-text-primary);
          cursor: pointer;
        }

        .firstFoldBack:active {
          transform: scale(0.96);
        }

        .firstFoldBack:focus-visible {
          outline: 2px solid var(--color-primary);
          outline-offset: 2px;
        }

        .firstFoldTopBar__title {
          margin: 0;
          min-width: 0;
          font-size: 16px;
          line-height: 1.25;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: var(--color-text-primary);
          text-align: left;
        }

        .firstFoldHero {
          text-align: center;
          margin-bottom: 14px;
        }

        .firstFoldHero__lead {
          margin: 0 0 8px;
          font-size: 17px;
          font-weight: 600;
          line-height: 1.4;
          letter-spacing: -0.01em;
          color: var(--color-text-primary);
        }

        .firstFoldHero__level {
          margin: 0 0 16px;
          font-size: clamp(1.625rem, 6.5vw, 2.125rem);
          font-weight: 800;
          line-height: 1.05;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .firstFoldHero__level--high {
          color: #ea580c;
        }

        .firstFoldHero__level--moderate {
          color: #d97706;
        }

        .firstFoldHero__level--low {
          color: var(--color-success-text);
        }

        .firstFoldHero__explain {
          margin: 0;
        }

        .firstFoldHero__costLine {
          margin: 0;
          padding: 0 10px;
          font-size: 16px;
          font-weight: 600;
          line-height: 1.45;
          letter-spacing: -0.015em;
          color: var(--color-text-primary);
        }

        .firstFoldHero__costAmount {
          display: inline;
          font-size: 1.2em;
          font-weight: 800;
          letter-spacing: -0.02em;
          font-variant-numeric: tabular-nums;
          color: var(--color-text-primary);
        }

        .firstFoldHero__adequate {
          margin: 0;
          padding: 0 10px;
          font-size: 16px;
          font-weight: 600;
          line-height: 1.5;
          letter-spacing: -0.015em;
          color: var(--color-text-primary);
        }

        .firstFoldHero__visual {
          display: flex;
          align-items: center;
          justify-content: center;
          width: min(104px, 32vw);
          aspect-ratio: 1;
          margin: 0 auto 16px;
          border-radius: 50%;
          background: rgba(155, 126, 255, 0.55);
          box-shadow: none;
        }

        .firstFoldHero__visualLabel {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          color: rgba(255, 255, 255, 0.92);
        }

        .analysisCard {
          border: 1px solid var(--color-border);
          border-radius: var(--radius-inset);
          padding: 18px 16px 0;
          margin-bottom: 16px;
          background: var(--color-white);
          box-shadow: var(--shadow-card);
        }

        .analysisCard__title {
          margin: 0 0 16px;
          font-size: 15px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 10px;
          line-height: 1.3;
          color: var(--color-text-primary);
        }

        .analysisCard__headingIcon {
          flex-shrink: 0;
        }

        .analysisCard__headingIcon--badge {
          display: block;
          width: auto;
          height: 26px;
          object-fit: contain;
        }

        .analysisCard__titleText {
          flex: 1;
          min-width: 0;
        }

        .analysisCard__familyLink {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          margin: 4px 0 0;
          padding: 14px 0 18px;
          border: none;
          border-top: 1px solid var(--color-border-subtle);
          background: transparent;
          font: inherit;
          cursor: pointer;
          text-align: left;
          color: var(--color-text-primary);
          border-radius: 0 0 var(--radius-inset) var(--radius-inset);
        }

        .analysisCard__familyLink:active {
          transform: scale(0.97);
        }

        .analysisCard__familyLink:focus-visible {
          outline: 2px solid var(--color-primary);
          outline-offset: 2px;
        }

        .analysisCard__familyLinkLabel {
          font-size: var(--font-body-sm-size);
          font-weight: 700;
          line-height: var(--font-body-sm-line);
          padding-right: 12px;
        }

        .analysisCard__familyLinkChev {
          flex-shrink: 0;
          display: flex;
          color: var(--color-text-primary);
        }

        .compare {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          gap: 12px;
          align-items: stretch;
          margin-bottom: 12px;
        }

        .compare__col {
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 6px;
        }

        .compare__label {
          font-size: var(--font-label-md-size);
          line-height: var(--font-label-md-line);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          color: var(--color-text-secondary);
          white-space: normal;
          text-align: left;
        }

        .compare__value {
          width: 100%;
          font-size: 16px;
          font-weight: 700;
          letter-spacing: -0.02em;
          text-align: left;
          white-space: normal;
          overflow-wrap: anywhere;
          word-break: break-word;
          line-height: 1.25;
        }

        .compare__value--emphasis {
          color: var(--color-text-primary);
        }

        .analysisCard--high .compare__col:first-of-type .compare__value {
          color: var(--color-error);
        }

        .analysisCard--moderate .compare__col:first-of-type .compare__value {
          color: #ea580c;
        }

        .analysisCard--low .compare__col:first-of-type .compare__value {
          color: var(--color-success-text);
        }

        .compare__divider {
          width: 1px;
          align-self: stretch;
          background: var(--color-border-subtle);
          margin-top: 0;
        }

        .meterWrap {
          margin-bottom: 16px;
        }

        .meter {
          height: 10px;
          border-radius: 999px;
          background: #e5e5e5;
          overflow: hidden;
          margin-bottom: 6px;
        }

        .meter__fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.4s ease;
          background: linear-gradient(
            90deg,
            #ff7676 0%,
            #ffa069 25%,
            #ffb84d 50%,
            #d9e03d 75%,
            #82e352 100%
          );
        }

        .meterScale {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 600;
          color: var(--color-text-secondary);
          line-height: 1.2;
        }

        .meterScale__edge--right {
          text-align: right;
        }

        .shortfall {
          border-radius: var(--radius-inset);
          padding: 12px 14px;
          margin-bottom: 0;
          background: var(--color-card-bg);
          border: 1px solid var(--color-border-subtle);
        }

        .analysisCard--high .shortfall__label {
          color: var(--color-text-secondary);
        }

        .analysisCard--high .shortfall__amount,
        .analysisCard--high .shortfall__amountText {
          color: var(--color-error);
        }

        .analysisCard--moderate .shortfall__label {
          color: var(--color-text-secondary);
        }

        .analysisCard--moderate .shortfall__amount,
        .analysisCard--moderate .shortfall__amountText {
          color: #ea580c;
        }

        .analysisCard--low .shortfall__label {
          color: var(--color-text-secondary);
        }

        .analysisCard--low .shortfall__amount,
        .analysisCard--low .shortfall__amountText {
          color: var(--color-success-text);
        }

        .analysisCard .shortfall__list {
          color: var(--color-text-secondary);
        }

        .analysisCard .shortfall__list li::marker {
          color: var(--color-text-secondary);
        }

        .shortfall__label {
          margin: 0 0 2px;
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        .shortfall__amount {
          margin: 0 0 8px;
          font-size: 18px;
          line-height: 1.25;
        }

        .shortfall__amountText {
          font-weight: 700;
          font-variant-numeric: tabular-nums;
        }

        .shortfall__list {
          margin: 0;
          padding-left: 1.2em;
          list-style-type: disc;
          list-style-position: outside;
          font-size: 12px;
          line-height: 1.55;
        }

        .shortfall__list li {
          margin: 0 0 6px;
          padding-left: 0.15em;
        }

        .shortfall__list li::marker {
          font-size: 0.85em;
          color: var(--color-text-secondary);
        }

        .shortfall__list li:last-child {
          margin-bottom: 0;
        }

        .shortfall__prose {
          margin: 0;
          font-size: 12px;
          line-height: 1.55;
          color: var(--color-text-secondary);
        }

        .shortfall--bulletsOnly {
          padding-top: 14px;
          margin-top: 2px;
        }

        .shortfall--bulletsOnly .shortfall__list {
          margin-top: 0;
        }
      `}</style>
    </article>
  );
}

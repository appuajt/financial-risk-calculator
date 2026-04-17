export type RiskLevel = "high" | "moderate" | "low";

export interface ResultsFirstFoldProps {
  riskLevel: RiskLevel;
  familySizeLabel: string;
  cityLabel: string;
  heroKind: "health" | "life";
  currentCoverageInr: number;
  recommendedCoverageInr: number;
  primaryDriver: string;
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

/** Shown in the coverage gap tile; zero reads as "Nil" for clarity. */
function formatGapDisplay(amount: number): string {
  if (amount <= 0) {
    return "Nil";
  }
  return formatCoverageShort(amount);
}

function FooterShield() {
  return (
    <svg
      className="riskCard__footerIcon"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M12 2l8 3v6c0 5-3.4 9.5-8 11-4.6-1.5-8-6-8-11V5l8-3z"
      />
    </svg>
  );
}

/** Silver-rim badge with purple plus (health), or rim with document (life). */
function AnalysisHeadingIcon({ kind }: { kind: "health" | "life" }) {
  const rimId = `analysisBadgeRim-${kind}`;
  return (
    <svg
      className="analysisCard__headingIcon analysisCard__headingIcon--badge"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      aria-hidden
    >
      <defs>
        <linearGradient id={rimId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
      <circle
        cx="12"
        cy="12"
        r="10"
        fill="#ffffff"
        stroke={`url(#${rimId})`}
        strokeWidth="1.65"
      />
      {kind === "life" ? (
        <path
          fill="#7c3aed"
          d="M14 7H9c-.55 0-1 .45-1 1v8c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V9l-2-2zm0 2.5V9h1.5L14 9.5zM10 11h4v1h-4v-1zm0 2h4v1h-4v-1z"
        />
      ) : (
        <path fill="#7c3aed" d="M11 7h2v4h4v2h-4v4h-2v-4H7v-2h4V7z" />
      )}
    </svg>
  );
}

export function ResultsFirstFold({
  riskLevel,
  familySizeLabel,
  cityLabel,
  heroKind,
  currentCoverageInr,
  recommendedCoverageInr,
  primaryDriver,
}: ResultsFirstFoldProps) {
  const word = riskWord(riskLevel);
  const shortfall = Math.max(0, recommendedCoverageInr - currentCoverageInr);
  const analysisTitle =
    heroKind === "health"
      ? "Health coverage analysis"
      : "Life coverage analysis";

  const rec = recommendedCoverageInr;
  const coveragePct =
    rec > 0 ? Math.min(100, (currentCoverageInr / rec) * 100) : 0;

  const currentShort = formatCoverageShort(currentCoverageInr);

  return (
    <article className="firstFold" aria-labelledby="results-heading">
      <header className="firstFold__header">
        <h1 id="results-heading" className="firstFold__title">
          Your Family Financial Risk Report
        </h1>
        <p className="firstFold__subhead">
          Here&apos;s where you stand in case of an unexpected medical emergency
          or job loss.
        </p>
      </header>

      <div
        className={`riskCard riskCard--${riskLevel}`}
        aria-label={`Coverage gap ${inr.format(shortfall)}. Financial risk ${word}.`}
      >
        <div className="factStack factStack--inCard">
          <p className="factStack__line">
            <span className="factStack__label">Family:</span>
            <span className="factStack__value">{familySizeLabel}</span>
          </p>
          <p className="factStack__line">
            <span className="factStack__label">Current coverage:</span>
            <span className="factStack__value">
              {inr.format(currentCoverageInr)}
            </span>
          </p>
          <p className="factStack__line">
            <span className="factStack__label">Recommended coverage:</span>
            <span className="factStack__value">
              {inr.format(recommendedCoverageInr)}
            </span>
          </p>
        </div>

        <div className="riskCard__tiles">
          <div className="riskCard__gapTile">
            <p className="riskCard__gapLabel">Coverage gap</p>
            <p className="riskCard__gapAmt">{formatGapDisplay(shortfall)}</p>
          </div>
          <div className="riskCard__riskTile">
            <p className="riskCard__riskLabel">Financial risk</p>
            <p className="riskCard__riskWord">{word}</p>
          </div>
        </div>

        <div className="riskCard__insight">
          <span className="riskCard__insightBar" aria-hidden />
          <p className="riskCard__insightText">{primaryDriver}</p>
        </div>

        <p className="riskCard__footer">
          <FooterShield />
          <span>FINANCIAL RISK CHECK</span>
        </p>
      </div>

      <section
        className={`analysisCard analysisCard--${riskLevel}`}
        aria-labelledby="analysis-heading"
      >
        <h2 id="analysis-heading" className="analysisCard__title">
          <AnalysisHeadingIcon kind={heroKind} />
          <span className="analysisCard__titleText">{analysisTitle}</span>
        </h2>

        <div className="compare">
          <div className="compare__col">
            <span className="compare__label">Current coverage</span>
            <span className="compare__value">
              {inr.format(currentCoverageInr)}
            </span>
          </div>
          <div className="compare__divider" aria-hidden />
          <div className="compare__col">
            <span className="compare__label">Recommended coverage</span>
            <span className="compare__value compare__value--emphasis">
              {inr.format(recommendedCoverageInr)}
            </span>
          </div>
        </div>

        <div
          className="meter"
          role="img"
          aria-label={`Current coverage is about ${Math.round(coveragePct)}% of recommended coverage.`}
        >
          <div className="meter__fill" style={{ width: `${coveragePct}%` }} />
        </div>

        <div
          className={`shortfall${riskLevel === "low" ? " shortfall--bulletsOnly" : ""}`}
        >
          {riskLevel !== "low" ? (
            <>
              <p className="shortfall__label">Estimated coverage gap</p>
              <p className="shortfall__amount">{inr.format(shortfall)}</p>
            </>
          ) : null}
          <ul className="shortfall__list">
            <li>
              {currentShort} leaves you under-protected for large hospital bills.
            </li>
            <li>
              A single major treatment can result in high out-of-pocket expenses.
            </li>
          </ul>
        </div>
      </section>

      <p className="trust">
        Estimates use your inputs and typical costs in {cityLabel}.{" "}
        <button type="button" className="trust__link">
          How we calculated this
        </button>
      </p>

      <style>{`
        .firstFold {
          width: 100%;
          max-width: 420px;
          background: var(--surface);
          border-radius: calc(var(--radius) + 4px);
          box-shadow: var(--shadow);
          padding: 26px 22px 24px;
          border: 1px solid var(--border);
        }

        .firstFold__header {
          margin-bottom: 18px;
        }

        .firstFold__title {
          margin: 0 0 8px;
          font-size: 20px;
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1.25;
          color: var(--text);
        }

        .firstFold__subhead {
          margin: 0;
          font-size: 14px;
          color: var(--muted);
          line-height: 1.5;
        }

        .factStack {
          border: none;
          border-radius: 12px;
          padding: 12px 14px;
          background: #faf8ff;
        }

        .factStack--inCard {
          margin: 0 0 18px;
        }

        .factStack__line {
          margin: 0;
          padding: 8px 0;
          font-size: 13px;
          line-height: 1.45;
          color: var(--text);
          border-bottom: 1px solid var(--border);
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }

        .factStack__line:first-child {
          padding-top: 0;
        }

        .factStack__line:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }

        .factStack__label {
          flex-shrink: 0;
          font-weight: 600;
          color: var(--muted);
          text-align: left;
        }

        .factStack__value {
          min-width: 0;
          font-weight: 600;
          color: var(--text);
          text-align: right;
          overflow-wrap: anywhere;
          word-break: break-word;
        }

        .riskCard {
          border-radius: var(--radius);
          padding: 18px 16px 16px;
          margin-bottom: 18px;
          border: 1px solid var(--border);
          background: #ffffff;
        }

        .riskCard--high {
          border-color: #c4b5fd;
          box-shadow: 0 4px 20px rgb(91 33 182 / 0.09);
        }

        .riskCard--moderate {
          border-color: var(--border);
          box-shadow: 0 4px 18px rgb(91 33 182 / 0.07);
        }

        .riskCard--low {
          border-color: var(--border);
          box-shadow: 0 4px 16px rgb(22 101 52 / 0.1);
        }

        .riskCard__tiles {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 16px;
        }

        .riskCard__riskTile {
          position: relative;
          border-radius: 12px;
          padding: 12px 12px 14px;
          min-height: 88px;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          color: #ffffff;
        }

        .riskCard--high .riskCard__riskTile {
          background: linear-gradient(145deg, #fca5a5 0%, #f87171 38%, #dc2626 100%);
        }

        .riskCard--moderate .riskCard__riskTile {
          background: linear-gradient(145deg, #fdba74 0%, #fb923c 42%, #ea580c 100%);
        }

        .riskCard--low .riskCard__riskTile {
          background: linear-gradient(145deg, #4ade80 0%, #22c55e 42%, #15803d 100%);
        }

        .riskCard__riskLabel {
          margin: 0;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          opacity: 0.95;
        }

        .riskCard__riskWord {
          margin: 6px 0 0;
          font-size: 22px;
          font-weight: 800;
          letter-spacing: 0.02em;
          line-height: 1.05;
        }

        .riskCard__gapTile {
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          padding: 12px 12px 14px;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          min-height: 88px;
        }

        .riskCard--high .riskCard__gapTile {
          background: #fef2f2;
          border-color: #fecaca;
        }

        .riskCard--moderate .riskCard__gapTile {
          background: #fffaf5;
          border-color: #ffe4d4;
        }

        .riskCard--low .riskCard__gapTile {
          background: #ecfdf5;
          border-color: #86efac;
        }

        .riskCard__gapLabel {
          margin: 0;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: var(--muted);
        }

        .riskCard__gapAmt {
          margin: 6px 0 0;
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 1.05;
          color: #dc2626;
        }

        .riskCard--high .riskCard__gapAmt {
          color: #dc2626;
        }

        .riskCard--moderate .riskCard__gapAmt {
          color: #f97316;
        }

        .riskCard--low .riskCard__gapAmt {
          color: #166534;
        }

        .riskCard__insight {
          display: flex;
          gap: 12px;
          align-items: stretch;
          margin-bottom: 14px;
        }

        .riskCard__insightBar {
          width: 4px;
          flex-shrink: 0;
          border-radius: 4px;
          background: #dc2626;
        }

        .riskCard--high .riskCard__insightBar {
          background: #ef4444;
        }

        .riskCard--moderate .riskCard__insightBar {
          background: #f97316;
        }

        .riskCard--low .riskCard__insightBar {
          background: #22c55e;
        }

        .riskCard__insightText {
          margin: 0;
          flex: 1;
          font-size: 14px;
          line-height: 1.5;
          font-weight: 500;
          color: var(--text);
        }

        .riskCard__footer {
          margin: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #94a3b8;
        }

        .riskCard__footerIcon {
          flex-shrink: 0;
          color: #94a3b8;
        }

        .analysisCard {
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 18px 16px 18px;
          margin-bottom: 16px;
          background: linear-gradient(180deg, #ffffff 0%, #faf8ff 100%);
        }

        .analysisCard__title {
          margin: 0 0 16px;
          font-size: 15px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 10px;
          line-height: 1.3;
        }

        .analysisCard__headingIcon {
          flex-shrink: 0;
        }

        .analysisCard__headingIcon--badge {
          display: block;
        }

        .analysisCard__titleText {
          flex: 1;
          min-width: 0;
        }

        .compare {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          gap: 12px;
          align-items: stretch;
          margin-bottom: 16px;
        }

        .compare__col {
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 6px;
        }

        .compare__label {
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          color: var(--muted);
          white-space: nowrap;
          text-align: left;
          line-height: 1.25;
        }

        .compare__value {
          width: 100%;
          font-size: 16px;
          font-weight: 700;
          letter-spacing: -0.02em;
          text-align: left;
          white-space: nowrap;
          line-height: 1.2;
        }

        .compare__value--emphasis {
          color: #212121;
        }

        .analysisCard--high .compare__col:first-of-type .compare__value {
          color: #dc2626;
        }

        .analysisCard--moderate .compare__col:first-of-type .compare__value {
          color: #ea580c;
        }

        .analysisCard--low .compare__col:first-of-type .compare__value {
          color: #15803d;
        }

        .compare__divider {
          width: 1px;
          align-self: stretch;
          background: var(--border);
          margin-top: 0;
        }

        .meter {
          height: 10px;
          border-radius: 999px;
          background: #e2e8f0;
          overflow: hidden;
          margin-bottom: 16px;
        }

        .meter__fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.4s ease;
        }

        .analysisCard--high .meter__fill {
          background: linear-gradient(90deg, #fca5a5, #ef4444);
        }

        .analysisCard--moderate .meter__fill {
          background: linear-gradient(90deg, #fdba74, #fb923c);
        }

        .analysisCard--low .meter__fill {
          background: linear-gradient(90deg, #4ade80 0%, #22c55e 55%, #15803d 100%);
        }

        .shortfall {
          border-radius: 12px;
          padding: 12px 14px;
        }

        .analysisCard--high .shortfall {
          background: #fef2f2;
          border: 1px solid #fecaca;
        }

        .analysisCard--high .shortfall__label {
          color: #b91c1c;
        }

        .analysisCard--high .shortfall__amount {
          color: #dc2626;
        }

        .analysisCard--high .shortfall__list {
          color: #7f1d1d;
        }

        .analysisCard--high .shortfall__list li::marker {
          color: #ef4444;
        }

        .analysisCard--moderate .shortfall {
          background: #fffaf6;
          border: 1px solid #ffe8dc;
        }

        .analysisCard--moderate .shortfall__label {
          color: #b45309;
        }

        .analysisCard--moderate .shortfall__amount {
          color: #c2410c;
        }

        .analysisCard--moderate .shortfall__list {
          color: #92400e;
        }

        .analysisCard--moderate .shortfall__list li::marker {
          color: #ea580c;
        }

        .analysisCard--low .shortfall {
          background: #ecfdf5;
          border: 1px solid #86efac;
        }

        .analysisCard--low .shortfall__label {
          color: #166534;
        }

        .analysisCard--low .shortfall__amount {
          color: #15803d;
        }

        .analysisCard--low .shortfall__list {
          color: #14532d;
        }

        .analysisCard--low .shortfall__list li::marker {
          color: #22c55e;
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
          font-weight: 800;
          letter-spacing: -0.03em;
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
        }

        .shortfall__list li:last-child {
          margin-bottom: 0;
        }

        .shortfall--bulletsOnly {
          padding-top: 14px;
          margin-top: 2px;
        }

        .shortfall--bulletsOnly .shortfall__list {
          margin-top: 0;
        }

        .trust {
          margin: 0;
          font-size: 12px;
          color: var(--muted);
          line-height: 1.5;
        }

        .trust__link {
          padding: 0;
          border: none;
          background: none;
          color: #6d28d9;
          font: inherit;
          font-weight: 600;
          text-decoration: underline;
          text-underline-offset: 2px;
          cursor: pointer;
        }

        .trust__link:hover {
          color: #5b21b6;
        }
      `}</style>
    </article>
  );
}

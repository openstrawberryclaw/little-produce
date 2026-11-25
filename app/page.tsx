"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { catalog, findProduce } from "@/lib/catalog";
import {
  countForWeight,
  pregnancyAt,
  validateDueDate,
  weightAtWeek,
  WEIGHT_SOURCE,
} from "@/lib/pregnancy";
import {
  clearPreferences,
  loadPreferences,
  savePreferences,
} from "@/lib/storage";
import type { Produce, ResolveResult } from "@/lib/types";
import { ProduceArt } from "@/components/ProduceArt";
import { ProduceScene } from "@/components/ProduceScene";

const starters = ["strawberry", "avocado", "carrot", "blueberry"];
type ArtResponse = {
  status?: string;
  artStatus?: string;
  imageUrl?: string;
  message?: string;
};
function Sprout() {
  return (
    <svg viewBox="0 0 36 36" width="34" height="34" aria-hidden="true">
      <path
        d="M18 31V17"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M18 20C5 21 4 9 4 9C18 8 19 18 18 20M18 15C17 4 31 4 31 4C32 17 21 19 18 15"
        fill="currentColor"
      />
    </svg>
  );
}
export default function Home() {
  const [produce, setProduce] = useState<Produce>(catalog[0]);
  const [dueDate, setDueDate] = useState("");
  const [dateDraft, setDateDraft] = useState("");
  const [previewWeek, setPreviewWeek] = useState<number | null>(20);
  const [today, setToday] = useState<Date | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [dateError, setDateError] = useState("");
  const [choices, setChoices] = useState<string[]>([]);
  const [weightDraft, setWeightDraft] = useState("");
  const [weightOpen, setWeightOpen] = useState(false);
  const [weightError, setWeightError] = useState("");
  const [artMessage, setArtMessage] = useState("");
  const [artLoading, setArtLoading] = useState(false);
  const [storageWarning, setStorageWarning] = useState(false);
  const [methodOpen, setMethodOpen] = useState(false);
  const requestVersion = useRef(0);
  const artVersion = useRef(0);
  const searchController = useRef<AbortController | null>(null);
  const currentProduce = useRef(produce);
  const currentDueDate = useRef(dueDate);

  function persist(p: Produce, date: string) {
    if (p.grams)
      setStorageWarning(!savePreferences({ dueDate: date, produce: p }));
  }
  function applyProduce(p: Produce) {
    currentProduce.current = p;
    setProduce(p);
    persist(p, currentDueDate.current);
  }

  useEffect(() => {
    queueMicrotask(() => {
      setToday(new Date());
      const stored = loadPreferences();
      if (stored) {
        setProduce(stored.produce);
        currentProduce.current = stored.produce;
        if (stored.dueDate && !validateDueDate(stored.dueDate)) {
          setDueDate(stored.dueDate);
          setDateDraft(stored.dueDate);
          currentDueDate.current = stored.dueDate;
          setPreviewWeek(null);
        }
      }
    });
    const refresh = () => setToday(new Date());
    const interval = setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      searchController.current?.abort();
    };
  }, []);

  const status = dueDate && today ? pregnancyAt(dueDate, today) : null;
  const week = previewWeek ?? status?.week ?? 20;
  const grams = weightAtWeek(week);
  const quantity =
    grams && produce.grams ? countForWeight(grams, produce.grams) : null;
  const isCurrent = previewWeek === null && !!status;

  async function makeArt(p: Produce) {
    if (p.imageUrl || findProduce(p.id)) return;
    const version = ++artVersion.current;
    setArtLoading(true);
    setArtMessage(
      "Painting your produce… You can explore every week while you wait.",
    );
    try {
      let response = await fetch(`/api/art/${p.id}`, {
        method: "POST",
        signal: AbortSignal.timeout(90000),
      });
      let data = (await response.json()) as ArtResponse;
      if (data.status === "pending") {
        for (
          let attempt = 0;
          attempt < 30 && version === artVersion.current;
          attempt++
        ) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
          response = await fetch(`/api/produce/${p.id}`, {
            signal: AbortSignal.timeout(10000),
          });
          data = (await response.json()) as ArtResponse;
          if (data.artStatus === "ready") {
            data.status = "ready";
            break;
          }
          if (data.artStatus === "failed") {
            data.status = "failed";
            break;
          }
        }
      }
      if (version !== artVersion.current || currentProduce.current.id !== p.id)
        return;
      if (
        data.status === "ready" &&
        typeof data.imageUrl === "string" &&
        data.imageUrl === `/api/art/${p.id}`
      ) {
        applyProduce({
          ...currentProduce.current,
          imageUrl: data.imageUrl,
          artStatus: "ready",
        });
        setArtMessage("");
      } else
        setArtMessage(
          data.message ||
            "Your comparison is ready. The custom illustration is still unavailable; you can retry it below.",
        );
    } catch {
      if (version === artVersion.current)
        setArtMessage(
          "Your comparison is ready. The illustration took a little too long; try it again below.",
        );
    } finally {
      if (version === artVersion.current) setArtLoading(false);
    }
  }

  async function choose(value: string) {
    searchController.current?.abort();
    const version = ++requestVersion.current;
    artVersion.current++;
    setArtLoading(false);
    setArtMessage("");
    setMessage("");
    setChoices([]);
    setWeightError("");
    const local = findProduce(value);
    if (local) {
      applyProduce(local);
      setLoading(false);
      setWeightOpen(false);
      setQuery("");
      return;
    }
    if (!value.trim()) {
      setMessage("Type a fruit or vegetable to get started.");
      return;
    }
    const controller = new AbortController();
    searchController.current = controller;
    setLoading(true);
    try {
      const response = await fetch("/api/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: value }),
        signal: AbortSignal.any([
          controller.signal,
          AbortSignal.timeout(60000),
        ]),
      });
      if (
        !response.ok &&
        response.headers.get("Content-Type")?.includes("text/html")
      )
        throw new Error(
          "The produce service isn't connected to this preview. Try one of the suggestions.",
        );
      const data: ResolveResult = await response.json();
      if (version !== requestVersion.current) return;
      if (data.status === "clarify") {
        setMessage(data.message);
        setChoices(data.options);
      } else if (data.status === "ready" || data.status === "needs_weight") {
        applyProduce(data.produce);
        setQuery("");
        setWeightOpen(data.status === "needs_weight");
        setWeightDraft("");
        if (data.status === "needs_weight")
          setMessage(
            `Found ${data.produce.name}. Add the weight of one item to make your comparison.`,
          );
        void makeArt(data.produce);
      } else
        setMessage(
          data.status === "error"
            ? data.message
            : "Please try that name again.",
        );
    } catch (error) {
      if (!controller.signal.aborted && version === requestVersion.current)
        setMessage(
          error instanceof Error && error.message.includes("preview")
            ? error.message
            : "Couldn't look that up right now. Please try again; your current comparison is saved.",
        );
    } finally {
      if (version === requestVersion.current) setLoading(false);
    }
  }

  function saveDate(event: React.FormEvent) {
    event.preventDefault();
    const error = validateDueDate(dateDraft);
    if (error) {
      setDateError(error);
      return;
    }
    setDateError("");
    setDueDate(dateDraft);
    currentDueDate.current = dateDraft;
    setPreviewWeek(null);
    persist(produce, dateDraft);
    setToday(new Date());
  }
  function saveWeight(event: React.FormEvent) {
    event.preventDefault();
    const value = Number(weightDraft);
    if (!Number.isFinite(value) || value < 0.01 || value > 100000) {
      setWeightError("Use a weight between 0.01 and 100,000 grams.");
      return;
    }
    applyProduce({
      ...produce,
      grams: value,
      custom: true,
      sourceLabel: "Your custom weight",
      sourceUrl: null,
      portion: "One item, using your own weight",
    });
    setWeightOpen(false);
    setWeightError("");
    setMessage("");
  }
  function reset() {
    clearPreferences();
    currentDueDate.current = "";
    setDueDate("");
    setDateDraft("");
    setPreviewWeek(20);
    setStorageWarning(false);
    currentProduce.current = catalog[0];
    setProduce(catalog[0]);
    setMessage("");
    setWeightOpen(false);
    setArtMessage("");
    setChoices([]);
    requestVersion.current++;
    artVersion.current++;
    searchController.current?.abort();
    setLoading(false);
    setArtLoading(false);
  }

  return (
    <main>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Little Produce home">
          <span className="brand-mark">
            <Sprout />
          </span>
          <span>
            little produce<span className="brand-period">.</span>
          </span>
        </Link>
        <a
          className="source-link"
          href="https://github.com/openstrawberryclaw/little-produce"
          target="_blank"
          rel="noreferrer"
        >
          View source
        </a>
      </header>
      <section className="intro">
        <div className="eyebrow">
          <span className="tiny-spark" aria-hidden="true">
            ✳
          </span>{" "}
          SMALL BEGINNINGS, DELICIOUS COMPARISONS
        </div>
        <h1>
          A little bigger.
          <br />
          <em>A little sweeter.</em>
        </h1>
        <p>
          Your growing little one, measured in your favorite fruit or vegetable.
          <br className="desktop-break" /> Pick something you love. Watch them
          grow.
        </p>
        <div className="hero-doodle" aria-hidden="true">
          <ProduceArt produce={catalog.find((p) => p.id === "carrot")!} />
          <span>growing, growing…</span>
        </div>
      </section>
      <div className="dashboard">
        <aside className="controls">
          <section className="control-card">
            <div className="card-heading">
              <span className="line-icon" aria-hidden="true">
                ☼
              </span>
              <h2>Your little one</h2>
            </div>
            <p className="control-description">
              A due date makes this journey yours.
            </p>
            <form onSubmit={saveDate}>
              <label htmlFor="due-date">Due date</label>
              <div className="date-row">
                <input
                  id="due-date"
                  type="date"
                  value={dateDraft}
                  onChange={(e) => {
                    setDateDraft(e.target.value);
                    setDateError("");
                  }}
                  aria-describedby={dateError ? "date-error" : "privacy-note"}
                />
                <button className="small-button" type="submit">
                  {dueDate ? "Update" : "Save"}
                </button>
              </div>
              {dateError && (
                <p id="date-error" className="error" role="alert">
                  {dateError}
                </p>
              )}
              <p id="privacy-note" className="privacy-note">
                <span aria-hidden="true">♧</span> Your due date stays on this
                device.
              </p>
            </form>
            {status && (
              <div className="due-summary">
                <strong>
                  Week {status.week} <small>+ {status.days} days</small>
                </strong>
                <span>
                  {status.before
                    ? "Your journey is still ahead"
                    : status.past
                      ? "Your due date has passed"
                      : status.remainingDays === 0
                        ? "Your due date is today"
                        : `${status.remainingDays} days until your due date`}
                </span>
              </div>
            )}
          </section>
          <section className="control-card produce-control">
            <div className="card-heading">
              <span className="line-icon" aria-hidden="true">
                ♧
              </span>
              <h2>Pick your produce</h2>
            </div>
            <p className="control-description">
              Anything from a blueberry to a butternut squash.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void choose(query);
              }}
            >
              <label htmlFor="produce-query" className="visually-hidden">
                Fruit or vegetable
              </label>
              <div className="search-wrap">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    cx="10"
                    cy="10"
                    r="6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M15 15l5 5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  id="produce-query"
                  placeholder="Try “dragon fruit”"
                  maxLength={70}
                  autoComplete="off"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <button
                className="primary-button"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner" />
                    Finding your produce…
                  </>
                ) : (
                  "Make it my comparison"
                )}
              </button>
            </form>
            <p className="suggestion-label">Or try a little inspiration</p>
            <div className="suggestions">
              {starters.map((id) => {
                const p = catalog.find((x) => x.id === id)!;
                return (
                  <button
                    key={id}
                    type="button"
                    className={produce.id === id ? "selected" : ""}
                    aria-pressed={produce.id === id}
                    onClick={() => void choose(id)}
                  >
                    <span aria-hidden="true">{p.emoji}</span>
                    {p.name}
                  </button>
                );
              })}
            </div>
            <div aria-live="polite">
              {message && <p className="notice">{message}</p>}
              {choices.length > 0 && (
                <div className="clarifications">
                  {choices.map((c) => (
                    <button
                      className="choice-button"
                      key={c}
                      onClick={() => void choose(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {(weightOpen || !produce.grams) && (
              <form className="weight-form" onSubmit={saveWeight}>
                <label htmlFor="custom-weight">
                  Weight of one {produce.name}
                </label>
                <p>
                  Use an edible-portion weight in grams. This will be labeled as
                  your own estimate.
                </p>
                <div className="weight-row">
                  <input
                    type="number"
                    id="custom-weight"
                    min="0.01"
                    max="100000"
                    step="0.01"
                    placeholder="e.g. 150"
                    value={weightDraft}
                    onChange={(e) => setWeightDraft(e.target.value)}
                    required
                  />
                  <span>g</span>
                  <button className="small-button" type="submit">
                    Use weight
                  </button>
                </div>
                {weightError && (
                  <p className="error" role="alert">
                    {weightError}
                  </p>
                )}
                {produce.grams && (
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => setWeightOpen(false)}
                  >
                    Cancel
                  </button>
                )}
              </form>
            )}
          </section>
          <div className="little-note">
            <span aria-hidden="true">♡</span>
            <p>
              A playful way to picture the journey.
              <br />
              Every baby grows at their own pace.
            </p>
          </div>
        </aside>
        <section className="comparison" aria-label="Weekly produce comparison">
          <div className="comparison-top">
            <span className="week-badge">
              {isCurrent ? "YOUR CURRENT WEEK" : "EXPLORING"}{" "}
              <strong>{week}</strong>
            </span>
            <span className="produce-badge">
              {produce.emoji} {produce.name}
            </span>
          </div>
          <div className="comparison-title">
            <p>
              {!grams
                ? "Little beginnings"
                : !produce.grams
                  ? "One more little detail"
                  : "Your little one weighs about"}
            </p>
            <h2>
              {quantity ? (
                <>
                  <span className="quantity">{quantity.label}</span>{" "}
                  <em>
                    {quantity.count === 1 ? produce.name : produce.plural}
                  </em>
                </>
              ) : !grams ? (
                <>
                  So much <em>possibility.</em>
                </>
              ) : (
                <>
                  How much is <em>one?</em>
                </>
              )}
            </h2>
            {!grams && (
              <p className="early-message">
                Weight comparisons begin at week 8. There’s plenty to look
                forward to.
              </p>
            )}
            {grams && !produce.grams && (
              <p className="early-message">
                Add the weight of one {produce.name} to see this week’s
                comparison.
              </p>
            )}
          </div>
          <div className="art-stage">
            <span className="art-spark spark-one" aria-hidden="true">
              ✧
            </span>
            <span className="art-spark spark-two" aria-hidden="true">
              ✦
            </span>
            <ProduceScene produce={produce} grams={grams} />
          </div>
          {artMessage && (
            <div className="art-status" aria-live="polite">
              {artLoading && <span className="spinner" />}
              {artMessage}
              {!artLoading && !produce.imageUrl && (
                <button
                  className="text-button"
                  onClick={() => void makeArt(produce)}
                >
                  Retry illustration
                </button>
              )}
            </div>
          )}
          <div className="comparison-stats">
            <div>
              <span>WEEK {week}</span>
              <strong>
                {grams
                  ? `${new Intl.NumberFormat("en-US").format(grams)} g`
                  : "Just beginning"}
              </strong>
              <small>approximate baby weight</small>
            </div>
            <span className="stat-divider" />
            <div>
              <span>YOUR COMPARISON</span>
              <strong>
                {produce.grams ? `${produce.grams} g` : "Add a weight"}
              </strong>
              <small>
                per {produce.name}
                {produce.custom ? " · custom" : " · edible portion"}
              </small>
            </div>
          </div>
          <div className="week-explorer">
            <div className="explorer-heading">
              <label htmlFor="week">A little different, every week</label>
              <button
                type="button"
                className="text-button"
                disabled={!status || isCurrent}
                onClick={() => setPreviewWeek(null)}
              >
                Back to my week
              </button>
            </div>
            <input
              id="week"
              type="range"
              min="1"
              max="42"
              value={week}
              aria-label="Explore pregnancy week"
              aria-valuetext={`Week ${week}`}
              onChange={(e) => setPreviewWeek(Number(e.target.value))}
              style={
                {
                  "--progress": `${((week - 1) / 41) * 100}%`,
                } as React.CSSProperties
              }
            />
            <div className="range-labels">
              <span>Week 1</span>
              <span>Week {week}</span>
              <span>Week 42</span>
            </div>
          </div>
        </section>
      </div>
      <section className="method-card">
        <button
          className="method-toggle"
          onClick={() => setMethodOpen(!methodOpen)}
          aria-expanded={methodOpen}
          aria-controls="method-content"
        >
          <span>
            <span aria-hidden="true">⌘</span> A little context for your
            comparison
          </span>
          <span aria-hidden="true">{methodOpen ? "−" : "+"}</span>
        </button>
        {methodOpen && (
          <div id="method-content" className="method-content">
            <p>
              We divide an approximate baby weight by the weight of one produce
              item, then round the result. This compares{" "}
              <strong>weight, rather than length or volume</strong>. Partial
              illustrations show fractions; labeled groups keep larger
              quantities readable.
            </p>
            <p>
              <strong>Selected portion:</strong> {produce.portion}
              {produce.grams ? ` (${produce.grams} g).` : "."}{" "}
              {produce.sourceUrl && (
                <a href={produce.sourceUrl} target="_blank" rel="noreferrer">
                  View {produce.sourceLabel}
                </a>
              )}{" "}
              {!produce.custom &&
                "USDA portions describe edible material; peels, pits, or cores may be excluded. The illustration shows the recognizable item."}
            </p>
            <p>
              <a href={WEIGHT_SOURCE} target="_blank" rel="noreferrer">
                Weekly weights: UNSW Embryology
              </a>
              . Weeks 1–7 have no weight comparison. Weeks are completed
              gestational weeks; the due date is week 40. Dates beyond the
              supported range display week 1 or 42.
            </p>
            <p>
              This is a playful approximation, not a measurement of your baby or
              medical advice. Illustrations are stylized; custom pictures are
              generated with AI and may be imperfect.
            </p>
            <div className="method-actions">
              <button
                className="text-button"
                onClick={() => {
                  setWeightOpen(true);
                  setWeightDraft(produce.grams?.toString() ?? "");
                  document.getElementById("produce-query")?.focus();
                }}
              >
                Use my own produce weight
              </button>
              <button className="text-button" onClick={reset}>
                Clear saved preferences
              </button>
            </div>
          </div>
        )}
      </section>
      {storageWarning && (
        <p className="notice">
          Your browser couldn’t save these preferences. They will stay available
          until you close this page.
        </p>
      )}
      <footer>
        <span className="footer-brand">
          <Sprout /> Little things. Big love.
        </span>
        <span>Open source. Made with care.</span>
      </footer>
    </main>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { catalog, findProduce } from "@/lib/catalog";
import {
  countForWeight,
  pregnancyAt,
  parseDate,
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
import { ProduceScene } from "@/components/ProduceScene";

const starters = ["strawberry", "avocado", "carrot", "blueberry"];
type ArtResponse = {
  status?: string;
  artStatus?: string;
  imageUrl?: string;
  message?: string;
};
export default function Home() {
  const [produce, setProduce] = useState<Produce>(catalog[0]);
  const [dueDate, setDueDate] = useState("");
  const [dateDraft, setDateDraft] = useState("");
  const [previewWeek, setPreviewWeek] = useState<number | null>(null);
  const [today, setToday] = useState<Date | null>(null);
  const [dateEditing, setDateEditing] = useState(false);
  const [produceEditing, setProduceEditing] = useState(false);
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
    setArtMessage("Generating image…");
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
        setArtMessage(data.message || "Image unavailable. Retry the image.");
    } catch {
      if (version === artVersion.current)
        setArtMessage("Image generation timed out. Retry the image.");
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
      setProduceEditing(false);
      setQuery("");
      return;
    }
    if (!value.trim()) {
      setMessage("Enter a fruit or vegetable.");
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
        setProduceEditing(data.status === "needs_weight");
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
    setDateEditing(false);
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
    setProduceEditing(false);
    setWeightError("");
    setMessage("");
  }
  function reset() {
    clearPreferences();
    currentDueDate.current = "";
    setDueDate("");
    setDateDraft("");
    setPreviewWeek(null);
    setDateEditing(false);
    setProduceEditing(false);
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
  if (!today)
    return (
      <main className="app-shell">
        <div className="soft-card loading">Loading…</div>
      </main>
    );

  if (!dueDate || dateEditing)
    return (
      <main className="app-shell setup">
        <section className="soft-card setup-card">
          <p className="app-name">Little Produce</p>
          <h1>{dueDate ? "Change due date" : "When is your due date?"}</h1>
          <p className="supporting">
            Your due date determines the current pregnancy week.
          </p>
          <form onSubmit={saveDate}>
            <label htmlFor="due-date">Due date</label>
            <input
              id="due-date"
              name="due-date"
              type="date"
              value={dateDraft}
              required
              onChange={(e) => {
                setDateDraft(e.target.value);
                setDateError("");
              }}
              aria-describedby={dateError ? "date-error" : "privacy-note"}
            />
            {dateError && (
              <p className="error" id="date-error" role="alert">
                {dateError}
              </p>
            )}
            <div className="button-row">
              <button className="primary" type="submit">
                {dueDate ? "Update due date" : "Save due date"}
              </button>
              {dueDate && (
                <button type="button" onClick={() => setDateEditing(false)}>
                  Cancel
                </button>
              )}
            </div>
            <p id="privacy-note" className="small">
              Stored only on this device.
            </p>
          </form>
        </section>
      </main>
    );

  return (
    <main className="app-shell">
      <div className="dashboard">
        <header className="soft-card week-header">
          <p className="app-name">Little Produce</p>
          <h1>Week {week}</h1>
          <p className="small">
            Due{" "}
            {new Intl.DateTimeFormat("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            }).format(parseDate(dueDate)!)}
          </p>
        </header>
        {status && (
          <section className="week-summary" aria-label="Pregnancy progress">
            <div>
              <p>Completed week</p>
              <strong>Week {status.week}</strong>
            </div>
            <div>
              <p>Remaining</p>
              <strong>
                {status.past
                  ? "Due date passed"
                  : status.remainingDays === 0
                    ? "Due today"
                    : `${Math.ceil(status.remainingDays / 7)} ${Math.ceil(status.remainingDays / 7) === 1 ? "week" : "weeks"} to go`}
              </strong>
            </div>
          </section>
        )}
        <section className="soft-card produce-control">
          <div className="control-heading">
            <div>
              <p className="small">Compare with</p>
              <strong className="produce-name">{produce.name}</strong>
            </div>
            <button
              type="button"
              onClick={() => setProduceEditing(!produceEditing)}
              aria-expanded={produceEditing}
              aria-controls="produce-fields"
            >
              {produceEditing ? "Close" : "Change"}
            </button>
          </div>
          {produceEditing && (
            <div id="produce-fields">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void choose(query);
                }}
              >
                <label htmlFor="produce-query">Fruit or vegetable</label>
                <div className="input-row">
                  <input
                    id="produce-query"
                    placeholder="e.g. apple, carrot, dragon fruit"
                    maxLength={70}
                    value={query}
                    autoComplete="off"
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <button className="primary" type="submit" disabled={loading}>
                    {loading ? "Finding…" : "Use"}
                  </button>
                </div>
              </form>
              <div className="suggestions">
                {starters.map((id) => {
                  const p = catalog.find((x) => x.id === id)!;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={produce.id === id}
                      onClick={() => void choose(id)}
                    >
                      {p.emoji} {p.name}
                    </button>
                  );
                })}
              </div>
              <div aria-live="polite">
                {message && <p className="notice">{message}</p>}
                {choices.length > 0 && (
                  <div className="choices">
                    {choices.map((choice) => (
                      <button key={choice} onClick={() => void choose(choice)}>
                        {choice}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
          {(weightOpen || !produce.grams) && (
            <form className="weight-form" onSubmit={saveWeight}>
              <label htmlFor="custom-weight">
                Weight of one {produce.name}
              </label>
              <p className="small">
                Enter the edible-portion weight in grams. This is saved as a
                custom estimate.
              </p>
              <div className="input-row">
                <input
                  id="custom-weight"
                  type="number"
                  min="0.01"
                  max="100000"
                  step="0.01"
                  placeholder="Grams"
                  required
                  value={weightDraft}
                  onChange={(e) => setWeightDraft(e.target.value)}
                />
                <button className="primary" type="submit">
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
                  className="text-button"
                  type="button"
                  onClick={() => setWeightOpen(false)}
                >
                  Cancel
                </button>
              )}
            </form>
          )}
        </section>
        <section
          className="illustration-card"
          aria-label="Produce illustration"
        >
          <ProduceScene produce={produce} grams={grams} />
          {artMessage && (
            <div className="art-status" aria-live="polite">
              {artMessage}
              {!artLoading && !produce.imageUrl && (
                <button
                  className="text-button"
                  onClick={() => void makeArt(produce)}
                >
                  Retry image
                </button>
              )}
            </div>
          )}
        </section>
        <section className="soft-card caption-card" aria-live="polite">
          <h2>
            {quantity ? (
              <>
                At {week} {week === 1 ? "week" : "weeks"}, your baby weighs
                about {quantity.label.toLowerCase()}{" "}
                {quantity.count === 1 ? produce.name : produce.plural}.
              </>
            ) : !grams ? (
              "Weight comparisons begin at week 8."
            ) : (
              `Enter the weight of one ${produce.name} to see the comparison.`
            )}
          </h2>
          {quantity && (
            <p className="small">
              About {new Intl.NumberFormat("en-US").format(grams!)} g ·{" "}
              {produce.grams} g per {produce.name}
              {produce.custom ? " · custom weight" : ""}
            </p>
          )}
          {status?.past && <p className="notice">Your due date has passed.</p>}
          {status?.before && (
            <p className="notice">
              This due date is before the supported pregnancy window.
            </p>
          )}
        </section>
        <section className="soft-card week-explorer">
          <div className="control-heading">
            <label htmlFor="week">View week {week}</label>
            {!isCurrent && (
              <button
                className="text-button"
                type="button"
                onClick={() => setPreviewWeek(null)}
              >
                Current week
              </button>
            )}
          </div>
          <input
            id="week"
            type="range"
            min="1"
            max="42"
            value={week}
            aria-label="View pregnancy week"
            aria-valuetext={`Week ${week}`}
            onChange={(e) => setPreviewWeek(Number(e.target.value))}
          />
          <div className="range-labels">
            <span>1</span>
            <span>42</span>
          </div>
        </section>
        <section className="soft-card settings">
          <p className="small">
            Comparisons use approximate fetal weight. This is not medical
            advice.
          </p>
          <div className="button-row">
            <button
              type="button"
              onClick={() => {
                setDateDraft(dueDate);
                setDateError("");
                setDateEditing(true);
              }}
            >
              Change due date
            </button>
            <button
              className="text-button"
              type="button"
              onClick={() => setMethodOpen(!methodOpen)}
              aria-expanded={methodOpen}
              aria-controls="comparison-details"
            >
              About comparisons
            </button>
          </div>
          {methodOpen && (
            <div id="comparison-details" className="method-content">
              <p>
                Each full picture shows one item. A partial picture shows the
                remaining fraction. Larger quantities scroll so every item is
                shown.
              </p>
              <p>
                We divide the estimated baby weight by one produce item’s
                weight, then round the count. This compares weight, not length
                or volume.
              </p>
              <p>
                <strong>Selected portion:</strong> {produce.portion}
                {produce.grams ? ` (${produce.grams} g).` : "."}{" "}
                {produce.sourceUrl && (
                  <a href={produce.sourceUrl} target="_blank" rel="noreferrer">
                    {produce.sourceLabel}
                  </a>
                )}
              </p>
              {!produce.custom && (
                <p>
                  USDA weights describe edible material and may exclude peels,
                  pits, or cores.
                </p>
              )}
              <p>
                <a href={WEIGHT_SOURCE} target="_blank" rel="noreferrer">
                  Weekly weights: UNSW Embryology
                </a>
                . Weeks 1–7 have no weight estimate. Dates outside the range
                display week 1 or 42.
              </p>
              <p>
                Custom artwork is generated with AI and may be imperfect. Your
                due date and custom weights stay on this device.
              </p>
              <div className="button-row">
                <button
                  type="button"
                  onClick={() => {
                    setWeightOpen(true);
                    setProduceEditing(true);
                    setWeightDraft(produce.grams?.toString() ?? "");
                  }}
                >
                  Set custom weight
                </button>
                <button className="text-button" type="button" onClick={reset}>
                  Clear saved data
                </button>
              </div>
              <a
                className="source-link"
                href="https://github.com/openstrawberryclaw/little-produce"
                target="_blank"
                rel="noreferrer"
              >
                Source code
              </a>
            </div>
          )}
        </section>
        {storageWarning && (
          <p className="notice">
            Your browser couldn’t save these preferences. They will remain
            available until you close this page.
          </p>
        )}
      </div>
    </main>
  );
}

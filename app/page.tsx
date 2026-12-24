"use client";
import { useEffect, useRef, useState } from "react";
import { catalog, findProduce } from "@/lib/catalog";
import {
  countForVolume,
  pregnancyAt,
  parseDate,
  validateDueDate,
  volumeAtWeek,
} from "@/lib/pregnancy";
import { loadPreferences, savePreferences } from "@/lib/storage";
import { withVolume } from "@/lib/volume";
import type { Produce, ResolveResult } from "@/lib/types";
import { ProduceScene } from "@/components/ProduceScene";

const starters = ["strawberry", "avocado", "carrot", "blueberry"];
export default function Home() {
  const [produce, setProduce] = useState<Produce>(catalog[0]);
  const [dueDate, setDueDate] = useState("");
  const [dateDraft, setDateDraft] = useState("");
  const [today, setToday] = useState<Date | null>(null);
  const [dateEditing, setDateEditing] = useState(false);
  const [produceEditing, setProduceEditing] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [storageWarning, setStorageWarning] = useState(false);
  const [dateError, setDateError] = useState("");
  const [choices, setChoices] = useState<string[]>([]);
  const requestVersion = useRef(0);
  const searchController = useRef<AbortController | null>(null);
  const currentDueDate = useRef(dueDate);

  function persist(p: Produce, date: string) {
    setStorageWarning(!savePreferences({ dueDate: date, produce: p }));
  }
  function applyProduce(p: Produce) {
    setProduce(p);
    persist(p, currentDueDate.current);
  }

  useEffect(() => {
    queueMicrotask(() => {
      setToday(new Date());
      const stored = loadPreferences();
      if (stored) {
        setProduce(stored.produce);
        if (stored.dueDate && !validateDueDate(stored.dueDate)) {
          setDueDate(stored.dueDate);
          setDateDraft(stored.dueDate);
          currentDueDate.current = stored.dueDate;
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
  const week = status?.week ?? 1;
  const volumeMl = volumeAtWeek(week);
  const quantity = volumeMl
    ? countForVolume(volumeMl, withVolume(produce).volumeMl)
    : null;

  async function choose(value: string) {
    searchController.current?.abort();
    const version = ++requestVersion.current;
    setMessage("");
    setChoices([]);
    const local = findProduce(value);
    if (local) {
      applyProduce(local);
      setLoading(false);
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
          AbortSignal.timeout(15000),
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
      } else if (data.status === "ready") {
        applyProduce(withVolume(data.produce));
        setQuery("");
        setProduceEditing(false);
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
    persist(produce, dateDraft);
    setToday(new Date());
    setDateEditing(false);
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
            Your due date determines the completed pregnancy week.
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
            Completed week · Due{" "}
            {new Intl.DateTimeFormat("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            }).format(parseDate(dueDate)!)}
          </p>
        </header>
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
        </section>
        <section
          className="illustration-card"
          aria-label="Produce illustration"
        >
          <ProduceScene
            key={produce.id}
            produce={produce}
            volumeMl={volumeMl}
          />
          <div className="caption-card" aria-live="polite">
            <h2>
              {quantity ? (
                <>
                  Your baby is about the size of {quantity.label.toLowerCase()}{" "}
                  {quantity.count === 1 ? produce.name : produce.plural}.
                </>
              ) : (
                "Size comparisons begin at week 8."
              )}
            </h2>
            {quantity && (
              <p className="small">
                By volume · about{" "}
                {volumeMl! >= 1000
                  ? `${(volumeMl! / 1000).toFixed(1)} L`
                  : `${Math.round(volumeMl!)} mL`}
              </p>
            )}
          </div>
        </section>
        <button
          className="text-button date-link"
          type="button"
          onClick={() => {
            setDateDraft(dueDate);
            setDateError("");
            setDateEditing(true);
          }}
        >
          Change due date
        </button>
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

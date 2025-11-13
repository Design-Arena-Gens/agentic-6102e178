"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import Image from "next/image";
import { PropertySearchResponse } from "@/lib/types";

const US_STATES = [
  "AL",
  "AK",
  "AZ",
  "AR",
  "CA",
  "CO",
  "CT",
  "DE",
  "FL",
  "GA",
  "HI",
  "ID",
  "IL",
  "IN",
  "IA",
  "KS",
  "KY",
  "LA",
  "ME",
  "MD",
  "MA",
  "MI",
  "MN",
  "MS",
  "MO",
  "MT",
  "NE",
  "NV",
  "NH",
  "NJ",
  "NM",
  "NY",
  "NC",
  "ND",
  "OH",
  "OK",
  "OR",
  "PA",
  "RI",
  "SC",
  "SD",
  "TN",
  "TX",
  "UT",
  "VT",
  "VA",
  "WA",
  "WV",
  "WI",
  "WY",
] as const;

type SearchFormState = {
  city: string;
  state: string;
  radiusMiles: number;
  limit: number;
  zip?: string;
};

export default function Home() {
  const [form, setForm] = useState<SearchFormState>({
    city: "",
    state: "CA",
    radiusMiles: 5,
    limit: 25,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PropertySearchResponse | null>(null);

  const totalViolations = useMemo(() => {
    if (!result) return 0;
    return result.properties.reduce(
      (sum, property) => sum + property.diagnostics.totalViolations,
      0,
    );
  }, [result]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          radiusMiles: Number(form.radiusMiles),
          limit: Number(form.limit),
          zip: form.zip ? form.zip.trim() : undefined,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? "Request failed");
      }

      const payload = (await response.json()) as PropertySearchResponse;
      setResult(payload);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : String(requestError),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange =
    <K extends keyof SearchFormState>(key: K) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value =
        event.target.type === "number"
          ? Number(event.target.value)
          : event.target.value;

      setForm((prev) => ({
        ...prev,
        [key]: value,
      }));
    };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 pb-20 pt-12">
        <header className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-indigo-300">
              Property Violation Intelligence
            </p>
            <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">
              Discover distressed properties, owners, and mortgage risk
            </h1>
          </div>
          <p className="max-w-3xl text-base text-slate-300">
            Search any U.S. market to surface code violations, pull the latest
            property image from Google Drive, skip trace ownership contacts, and
            flag if the mortgage is behind on payments. Results are enriched
            with Estated, ATTOM, and municipal open-data sources.
          </p>
        </header>

        <section className="grid gap-6 sm:grid-cols-[1.3fr,1fr]">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/10 p-6 backdrop-blur"
          >
            <h2 className="text-lg font-medium text-white">
              Search configuration
            </h2>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-xs uppercase tracking-[0.25em] text-indigo-200">
                City
              </span>
              <input
                required
                className="rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-base text-white outline-none ring-indigo-400 transition focus:ring-2"
                placeholder="Los Angeles"
                value={form.city}
                onChange={handleChange("city")}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-xs uppercase tracking-[0.25em] text-indigo-200">
                State
              </span>
              <select
                className="rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-base text-white outline-none ring-indigo-400 transition focus:ring-2"
                value={form.state}
                onChange={handleChange("state")}
              >
                {US_STATES.map((stateCode) => (
                  <option key={stateCode} value={stateCode}>
                    {stateCode}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-xs uppercase tracking-[0.25em] text-indigo-200">
                  Radius (miles)
                </span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  className="rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-base text-white outline-none ring-indigo-400 transition focus:ring-2"
                  value={form.radiusMiles}
                  onChange={handleChange("radiusMiles")}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-xs uppercase tracking-[0.25em] text-indigo-200">
                  Result limit
                </span>
                <input
                  type="number"
                  min={1}
                  max={200}
                  className="rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-base text-white outline-none ring-indigo-400 transition focus:ring-2"
                  value={form.limit}
                  onChange={handleChange("limit")}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-xs uppercase tracking-[0.25em] text-indigo-200">
                  Zip (optional)
                </span>
                <input
                  className="rounded-lg border border-white/20 bg-slate-900 px-3 py-2 text-base text-white outline-none ring-indigo-400 transition focus:ring-2"
                  value={form.zip ?? ""}
                  onChange={handleChange("zip")}
                  placeholder="90011"
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex items-center justify-center rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold uppercase tracking-[0.3em] text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:bg-indigo-700/70"
            >
              {loading ? "Searching…" : "Run Search"}
            </button>
            {error && (
              <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {error}
              </p>
            )}
            {result?.warnings.length ? (
              <ul className="space-y-2 rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-3 text-sm text-yellow-100">
                {result.warnings.map((warning) => (
                  <li key={warning}>⚠️ {warning}</li>
                ))}
              </ul>
            ) : null}
          </form>

          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-gradient-to-br from-indigo-500/40 via-purple-500/20 to-slate-900 px-6 py-8 text-sm text-indigo-100">
            <div>
              <p className="text-xs uppercase tracking-[0.3em]">
                Intelligence Digest
              </p>
              <h3 className="mt-2 text-3xl font-semibold text-white">
                {result
                  ? `${result.properties.length} properties`
                  : "Awaiting search"}
              </h3>
              <p className="mt-2 text-white/70">
                {result
                  ? `Aggregated ${totalViolations} code violations in ${result.runtimeMs}ms`
                  : "Configure a market to analyze distressed assets."}
              </p>
            </div>

            <div className="space-y-4 rounded-xl border border-white/10 bg-slate-900/40 p-4 backdrop-blur">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-indigo-200">
                  Datasets Queried
                </p>
                <ul className="mt-2 space-y-1 text-white/80">
                  {result?.properties.length
                    ? Array.from(
                        new Set(
                          result.properties.flatMap((property) =>
                            property.diagnostics.datasetsQueried,
                          ),
                        ),
                      ).map((dataset) => <li key={dataset}>{dataset}</li>)
                    : [
                        "Socrata municipal code enforcement feeds",
                        "Estated ownership graph",
                        "ATTOM mortgage distress indicators",
                        "Google Drive property image bank",
                      ].map((dataset) => <li key={dataset}>{dataset}</li>)}
                </ul>
              </div>
              {result?.requestedAt ? (
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-indigo-200">
                    Last refreshed
                  </p>
                  <p className="mt-1 text-white">
                    {new Date(result.requestedAt).toLocaleString()}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <header className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              Property-level intelligence
            </h2>
            {result?.properties.length ? (
              <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs uppercase tracking-[0.3em] text-indigo-200">
                {result.properties.length} matches
              </span>
            ) : null}
          </header>

          {!result && (
            <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 p-12 text-center text-sm text-white/60">
              Run a market scan to populate properties with active code
              violations, skip-traced owners, and mortgage delinquency insight.
            </div>
          )}

          {result?.properties.map((property) => {
            const address = [
              property.canonicalAddress.line1,
              property.canonicalAddress.city,
              property.canonicalAddress.state,
              property.canonicalAddress.postalCode,
            ]
              .filter(Boolean)
              .join(", ");

            const diagnosticWarnings = property.diagnostics.warnings ?? [];

            const imageSrc = property.image
              ? `/api/property-image?fileId=${property.image.fileId}`
              : null;

            return (
              <article
                key={`${property.canonicalAddress.line1}-${property.canonicalAddress.city}-${property.canonicalAddress.state}`}
                className="grid gap-6 rounded-2xl border border-white/10 bg-white/5 p-6 lg:grid-cols-[2fr,1fr]"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {address}
                      </h3>
                      <p className="text-xs uppercase tracking-[0.3em] text-indigo-200">
                        {property.diagnostics.totalViolations} violations
                      </p>
                    </div>
                    <div className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-emerald-200">
                      {property.mortgage?.behindOnPayments
                        ? "Behind on mortgage"
                        : "Mortgage current / unknown"}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-200">
                      Violations
                    </h4>
                    <div className="overflow-hidden rounded-xl border border-white/10">
                      <table className="min-w-full divide-y divide-white/10 text-left text-sm">
                        <thead className="bg-white/10 text-xs uppercase tracking-[0.3em] text-indigo-200">
                          <tr>
                            <th className="px-3 py-2">Source</th>
                            <th className="px-3 py-2">Description</th>
                            <th className="px-3 py-2">Status</th>
                            <th className="px-3 py-2">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 bg-slate-950/40 text-slate-100">
                          {property.violations.map((violation) => (
                            <tr key={violation.sourceId}>
                              <td className="px-3 py-2 text-xs text-indigo-200">
                                {violation.datasetName}
                              </td>
                              <td className="px-3 py-2">
                                <p className="text-sm">
                                  {violation.violationDescription ??
                                    "— Description unavailable —"}
                                </p>
                                {violation.severity ? (
                                  <p className="text-xs text-white/60">
                                    Severity: {violation.severity}
                                  </p>
                                ) : null}
                              </td>
                              <td className="px-3 py-2 text-xs text-white/70">
                                {violation.status ?? "Unknown"}
                              </td>
                              <td className="px-3 py-2 text-xs text-white/70">
                                {violation.violationDate
                                  ? new Date(
                                      violation.violationDate,
                                    ).toLocaleDateString()
                                  : "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2 rounded-xl border border-white/10 bg-slate-900/40 p-4">
                      <h4 className="text-xs uppercase tracking-[0.3em] text-indigo-200">
                        Ownership & Skip Trace
                      </h4>
                      {property.ownerContacts.length === 0 ? (
                        <p className="text-sm text-white/60">
                          Ownership data unavailable.
                        </p>
                      ) : (
                        <ul className="space-y-3 text-sm">
                          {property.ownerContacts.map((owner) => (
                            <li
                              key={`${owner.name}-${owner.mailingAddress ?? owner.type ?? "owner"}`}
                              className="rounded-lg border border-white/5 bg-white/5 p-3"
                            >
                              <p className="font-medium text-white">
                                {owner.name}
                              </p>
                              {owner.type ? (
                                <p className="text-xs uppercase tracking-[0.3em] text-indigo-200">
                                  {owner.type}
                                </p>
                              ) : null}
                              {owner.mailingAddress ? (
                                <p className="mt-1 text-xs text-white/70">
                                  {owner.mailingAddress}
                                </p>
                              ) : null}
                              {owner.phones.length ? (
                                <p className="mt-2 text-xs text-indigo-200">
                                  Phones:{" "}
                                  {owner.phones
                                    .map((phone) => phone.number)
                                    .join(", ")}
                                </p>
                              ) : null}
                              {owner.emails.length ? (
                                <p className="text-xs text-indigo-200">
                                  Emails:{" "}
                                  {owner.emails
                                    .map((email) => email.address)
                                    .join(", ")}
                                </p>
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="space-y-2 rounded-xl border border-white/10 bg-slate-900/40 p-4">
                      <h4 className="text-xs uppercase tracking-[0.3em] text-indigo-200">
                        Mortgage Insights
                      </h4>
                      {property.mortgage ? (
                        <dl className="space-y-2 text-sm">
                          <div>
                            <dt className="text-xs text-white/60">Status</dt>
                            <dd className="text-white">
                              {property.mortgage.behindOnPayments === null
                                ? "Not enough data"
                                : property.mortgage.behindOnPayments
                                  ? "Likely delinquent"
                                  : "Current / no delinquency signals"}
                            </dd>
                          </div>
                          {property.mortgage.lastKnownStatus ? (
                            <div>
                              <dt className="text-xs text-white/60">
                                Details
                              </dt>
                              <dd className="text-white">
                                {property.mortgage.lastKnownStatus}
                              </dd>
                            </div>
                          ) : null}
                          {property.mortgage.loanAmount ? (
                            <div>
                              <dt className="text-xs text-white/60">
                                Loan Amount
                              </dt>
                              <dd className="text-white">
                                $
                                {property.mortgage.loanAmount.toLocaleString()}
                              </dd>
                            </div>
                          ) : null}
                          {property.mortgage.lenderName ? (
                            <div>
                              <dt className="text-xs text-white/60">
                                Lender
                              </dt>
                              <dd className="text-white">
                                {property.mortgage.lenderName}
                              </dd>
                            </div>
                          ) : null}
                          {property.mortgage.recordedDate ? (
                            <div>
                              <dt className="text-xs text-white/60">
                                Recorded
                              </dt>
                              <dd className="text-white">
                                {new Date(
                                  property.mortgage.recordedDate,
                                ).toLocaleDateString()}
                              </dd>
                            </div>
                          ) : null}
                          <p className="text-xs uppercase tracking-[0.3em] text-white/50">
                            Source: {property.mortgage.source}
                          </p>
                        </dl>
                      ) : (
                        <p className="text-sm text-white/60">
                          Mortgage data unavailable.
                        </p>
                      )}
                    </div>
                  </div>

                  {diagnosticWarnings.length ? (
                    <ul className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-3 text-xs text-yellow-100">
                      {diagnosticWarnings.map((warning) => (
                        <li key={warning}>⚠️ {warning}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                <div className="flex flex-col gap-4">
                  {imageSrc ? (
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-white/10 bg-black">
                      <Image
                        src={imageSrc}
                        alt={`Property at ${address}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-white/20 bg-slate-900/60 text-sm text-white/50">
                      No Google Drive imagery available
                    </div>
                  )}

                  <div className="rounded-xl border border-white/10 bg-slate-900/60 p-4 text-xs text-white/60">
                    <p>
                      Data latency (days since most recent violation):
                      {" "}
                      {property.diagnostics.dataLatencyDays ?? "Unknown"}
                    </p>
                    <p>
                      Datasets: {property.diagnostics.datasetsQueried.join(", ")}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
}

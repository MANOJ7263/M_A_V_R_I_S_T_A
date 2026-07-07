"use client";

import { useState } from "react";
import { Search, CheckCircle2, XCircle, AlertCircle } from "lucide-react";

// TODO: Connect /verify page to certificate database API
// The lookup below is a UI stub — replace with a real API call

type VerifyStatus = "idle" | "loading" | "found" | "not-found" | "error";

interface CertResult {
  name: string;
  course: string;
  completionDate: string;
  organization: string;
  certificateId: string;
}

export function VerifyForm() {
  const [certId, setCertId] = useState("");
  const [status, setStatus] = useState<VerifyStatus>("idle");
  const [result, setResult] = useState<CertResult | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certId.trim()) return;

    setStatus("loading");
    setResult(null);

    // TODO: Replace with real API call to certificate database
    await new Promise((r) => setTimeout(r, 900));

    // UI stub: IDs starting with "MX-" return a demo result
    if (certId.trim().toUpperCase().startsWith("MX-")) {
      setResult({
        name: "[Demo — Replace with real name]",
        course: "Python Development",
        completionDate: "15 June 2025",
        organization: "Mavrrix Technologies (MSME Registered & Startup India Recognized)",
        certificateId: certId.trim().toUpperCase(),
      });
      setStatus("found");
    } else {
      setStatus("not-found");
    }
  };

  return (
    <>
      {/* Lookup form */}
      <form
        onSubmit={handleLookup}
        aria-label="Certificate verification form"
        className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm mb-6"
      >
        <div className="mb-5">
          <label
            htmlFor="cert-id-input"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Certificate ID{" "}
            <span aria-hidden="true" className="text-red-500">*</span>
          </label>
          <input
            id="cert-id-input"
            type="text"
            value={certId}
            onChange={(e) => setCertId(e.target.value)}
            required
            placeholder="e.g. MX-123456"
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition placeholder:text-slate-400 placeholder:font-sans"
            aria-required="true"
            aria-describedby="cert-id-hint"
          />
          <p id="cert-id-hint" className="text-xs text-slate-400 mt-1">
            The certificate ID is printed at the bottom of the certificate document
            (format: MX-XXXXXX).
          </p>
        </div>

        <button
          type="submit"
          id="verify-lookup-btn"
          disabled={status === "loading" || !certId.trim()}
          className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white rounded-xl font-semibold text-sm transition-all"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          {status === "loading" ? "Looking up…" : "Verify certificate"}
        </button>
      </form>

      {/* Result: found */}
      {status === "found" && result && (
        <div
          className="bg-white border border-emerald-200 rounded-2xl p-6 shadow-sm mb-6"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" aria-hidden="true" />
            <p className="text-sm font-semibold text-emerald-700">
              Certificate verified ✓
            </p>
          </div>
          <dl className="space-y-2.5 text-sm">
            {[
              { label: "Certificate ID", value: result.certificateId },
              { label: "Intern name", value: result.name },
              { label: "Program completed", value: result.course },
              { label: "Completion date", value: result.completionDate },
              { label: "Issued by", value: result.organization },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="flex flex-col sm:flex-row sm:justify-between gap-0.5"
              >
                <dt className="text-slate-500 font-medium">{label}</dt>
                <dd className="text-slate-800 font-mono text-xs sm:text-sm sm:font-sans">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-slate-400 mt-4 pt-4 border-t border-slate-100">
            {/* TODO: Connect /verify page to certificate database API */}
            Demo result — production lookup will query the live certificate database.
          </p>
        </div>
      )}

      {/* Result: not found */}
      {status === "not-found" && (
        <div
          className="bg-white border border-red-200 rounded-2xl p-6 shadow-sm mb-6"
          role="alert"
          aria-live="polite"
        >
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="w-5 h-5 text-red-500" aria-hidden="true" />
            <p className="text-sm font-semibold text-red-700">Certificate not found</p>
          </div>
          <p className="text-sm text-slate-600 mb-3">
            No certificate found for ID &ldquo;{certId}&rdquo;. Please double-check the
            ID printed on the certificate and try again.
          </p>
          <p className="text-sm text-slate-500">
            If you believe this is an error, contact{" "}
            <a
              href="mailto:mavrrixtechnologies@gmail.com"
              className="text-teal-600 hover:underline"
            >
              mavrrixtechnologies@gmail.com
            </a>
          </p>
        </div>
      )}

      {/* Error state */}
      {status === "error" && (
        <div
          className="bg-white border border-amber-200 rounded-2xl p-6 shadow-sm mb-6"
          role="alert"
          aria-live="polite"
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-5 h-5 text-amber-600" aria-hidden="true" />
            <p className="text-sm font-semibold text-amber-700">Lookup error</p>
          </div>
          <p className="text-sm text-slate-600">
            We couldn&apos;t complete the lookup right now. Please try again, or contact{" "}
            <a
              href="mailto:mavrrixtechnologies@gmail.com"
              className="text-teal-600 hover:underline"
            >
              mavrrixtechnologies@gmail.com
            </a>
          </p>
        </div>
      )}

      {/* Info box */}
      <div className="bg-slate-100 border border-slate-200 rounded-xl p-5 text-sm text-slate-600">
        <p className="font-semibold text-slate-700 mb-2">
          How certificate verification works
        </p>
        <ul className="space-y-1.5 text-xs text-slate-500">
          <li>• Every Mavrrix certificate has a unique ID (format: MX-XXXXXX)</li>
          <li>• Employers can verify authenticity instantly by entering the ID above</li>
          <li>• Verification confirms the intern name, program, and completion date</li>
          <li>
            • Issuing organization (Mavrrix) can be independently verified via{" "}
            <a
              href="https://udyamregistration.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-600 hover:underline"
            >
              MSME Udyam portal
            </a>
          </li>
        </ul>
      </div>
    </>
  );
}

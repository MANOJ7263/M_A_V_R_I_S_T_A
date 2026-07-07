import type { Metadata } from "next";
import { VerifyForm } from "@/components/verify/VerifyForm";

export const metadata: Metadata = {
  title: "Verify Certificate — Mavrrix",
  description:
    "Verify the authenticity of a Mavrrix internship completion certificate. Enter the Certificate ID printed on the document to confirm it was issued by our MSME Registered organization.",
  alternates: { canonical: "/verify" },
};

export default function VerifyPage() {
  return (
    <>
      {/* Page header */}
      <div className="bg-navy-900 text-white pt-28 pb-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-teal-400 text-sm font-semibold mb-3 uppercase tracking-wider">
            Certificate Verification
          </p>
          <h1
            className="text-4xl sm:text-5xl font-bold mb-4"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Verify a certificate
          </h1>
          <p className="text-slate-300 text-lg max-w-xl">
            Enter a certificate ID to verify its authenticity. Every Mavrrix certificate
            includes a unique verifiable ID printed at the bottom.
          </p>
        </div>
      </div>

      <div className="bg-slate-50 min-h-screen py-14">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
          <VerifyForm />
        </div>
      </div>
    </>
  );
}

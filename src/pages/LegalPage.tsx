import React from 'react';
import { Surface } from '../components/ui';

export function LegalPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#0F2942]">
          About WealthWise &amp; Educational Disclosures
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Platform principles, privacy practices, and regulatory boundaries.
        </p>
      </div>

      <Surface className="p-6 sm:p-8 space-y-8 text-sm text-slate-700 leading-relaxed">
        <section id="about">
          <h2 className="font-display text-lg font-semibold text-slate-900">About WealthWise</h2>
          <p className="mt-2">
            WealthWise is an educational personal financial planning platform designed to help
            individuals evaluate household cash flow, emergency readiness, financial goals, and
            asset-class suitability across Fixed Deposits, Bonds, Gold, Mutual Funds, and Equities.
          </p>
        </section>

        <section id="disclaimer" className="pt-6 border-t border-slate-200">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Educational Use Disclaimer
          </h2>
          <p className="mt-2">
            WealthWise is not a SEBI-registered investment advisor, broker, or financial product
            distributor. All suitability scores, return ranges, and calculator outputs are
            illustrative educational estimates. Actual market returns, tax impacts, and risks vary
            significantly. Users should evaluate their individual circumstances or consult a qualified
            fiduciary advisor before making financial commitments.
          </p>
        </section>

        <section id="privacy" className="pt-6 border-t border-slate-200">
          <h2 className="font-display text-lg font-semibold text-slate-900">Privacy & Data Scope</h2>
          <p className="mt-2">
            WealthWise never asks for bank passwords, UPI PINs, card numbers, or brokerage
            credentials. Financial profiles, goals, and demo booking requests are stored solely to
            power your planning workspace and are scoped strictly to your authenticated account.
          </p>
        </section>

        <section id="terms" className="pt-6 border-t border-slate-200">
          <h2 className="font-display text-lg font-semibold text-slate-900">Terms of Demonstration</h2>
          <p className="mt-2">
            The advisor booking workflow displays sample profiles for educational demonstration only.
            Submitting a booking request records a demonstration entry in the application database and
            does not schedule a live consultation with an external advisor.
          </p>
        </section>

        <section id="contact" className="pt-6 border-t border-slate-200">
          <h2 className="font-display text-lg font-semibold text-slate-900">Contact</h2>
          <p className="mt-2">
            For project inquiries or technical documentation feedback, refer to the repository
            README and architecture documentation included with this platform.
          </p>
        </section>
      </Surface>
    </div>
  );
}

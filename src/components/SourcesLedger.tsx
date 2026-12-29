import { useState } from 'react';
import { OFFERS_DB, PLACES_DB, TRAVEL_EDGES, formatPkr } from '../shared/data';
import { UI_STRINGS } from '../shared/i18n';
import type { LanguageCode, OfferEvaluation, RejectionItem } from '../shared/types';

interface SourcesLedgerProps {
  language: LanguageCode;
  offerChecks: OfferEvaluation[];
  rejections: RejectionItem[];
  tripDate: string;
}

type SourceTab = 'places' | 'offers' | 'travel' | 'rejections';

export function SourcesLedger({ language, offerChecks, rejections, tripDate }: SourcesLedgerProps) {
  const t = UI_STRINGS[language];
  const [tab, setTab] = useState<SourceTab>('offers');

  const tabs: Array<{ id: SourceTab; label: string }> = [
    { id: 'offers', label: `${t.sources.offersTab} (${OFFERS_DB.length})` },
    { id: 'places', label: `${t.sources.placesTab} (${PLACES_DB.length})` },
    { id: 'travel', label: t.sources.travelTab },
    { id: 'rejections', label: `${t.sources.rejectionsTab} (${rejections.length})` },
  ];

  return (
    <section
      id="sources"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
      aria-label={t.sources.heading}
    >
      <div
        dir={t.isRtl ? 'rtl' : 'ltr'}
        className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6"
      >
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{t.sources.heading}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{tripDate}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {tab === 'offers' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2.5 pr-4 font-medium">Venue</th>
                  <th className="pb-2.5 pr-4 font-medium">Rule</th>
                  <th className="pb-2.5 pr-4 font-medium">Min spend</th>
                  <th className="pb-2.5 pr-4 font-medium">Expiry</th>
                  <th className="pb-2.5 font-medium">Status for trip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {OFFERS_DB.map((offer) => {
                  const check = offerChecks.find((c) => c.offerId === offer.id);
                  return (
                    <tr key={offer.id}>
                      <td className="py-3 pr-4 font-semibold text-slate-900">{offer.placeName}</td>
                      <td className="py-3 pr-4 text-slate-700">
                        {offer.discountPercent}% off · {offer.validDaysLabel}
                        {offer.exclusions ? ` (${offer.exclusions.toLowerCase()})` : ''}
                      </td>
                      <td className="py-3 pr-4 font-mono text-slate-700">
                        {formatPkr(offer.minSpend)}
                      </td>
                      <td className="py-3 pr-4 font-mono text-slate-700">{offer.expiryDate}</td>
                      <td className="py-3">
                        <span
                          className={`font-semibold ${
                            check?.applicable ? 'text-[#0F5C4D]' : 'text-amber-800'
                          }`}
                        >
                          {check ? check.statusLabel : 'Pending'}
                        </span>
                        {check && (
                          <p className="mt-0.5 text-[11px] font-normal text-slate-500">
                            {check.reason}
                          </p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'places' && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2.5 pr-4 font-medium">Place</th>
                  <th className="pb-2.5 pr-4 font-medium">Zone</th>
                  <th className="pb-2.5 pr-4 font-medium">Hours</th>
                  <th className="pb-2.5 pr-4 font-medium">Cost / person</th>
                  <th className="pb-2.5 pr-4 font-medium">Walking</th>
                  <th className="pb-2.5 font-medium">Setting</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {PLACES_DB.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">{p.name}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{p.zone}</td>
                    <td className="py-2.5 pr-4 font-mono text-slate-700">
                      {p.openTime}–{p.closeTime}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-slate-700">
                      {p.entryFeePerPerson > 0
                        ? `Entry ${formatPkr(p.entryFeePerPerson)}`
                        : p.foodCostPerPerson > 0
                          ? `Food ${formatPkr(p.foodCostPerPerson)}`
                          : 'Free'}
                    </td>
                    <td className="py-2.5 pr-4 capitalize text-slate-700">{p.walking}</td>
                    <td className="py-2.5 capitalize text-slate-700">{p.setting}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'travel' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {TRAVEL_EDGES.map((edge) => (
                <div
                  key={`${edge.from}-${edge.to}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs"
                >
                  <span className="font-medium text-slate-800">
                    {edge.from} ↔ {edge.to}
                  </span>
                  <span className="font-mono font-semibold text-[#0F5C4D] tabular-nums">
                    {edge.minutes} min
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs">
                <span className="text-slate-700">Saddar ↔ City (via Old City)</span>
                <span className="font-mono font-semibold text-slate-800 tabular-nums">35 min</span>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Same-zone hops use a 5-minute buffer. Unlisted pairs compute the shortest path across the Peshawar zone graph. Transport fares are excluded from venue totals and shown separately as estimates.
            </p>
          </div>
        )}

        {tab === 'rejections' && (
          <div>
            {rejections.length === 0 ? (
              <p className="text-xs text-slate-600">
                No venues were rejected under your current mobility, budget, and start-time settings.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {rejections.map((r) => (
                  <li key={`${r.placeId}-${r.stage}-${r.category}`} className="py-3 text-xs">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-semibold text-slate-900">{r.placeName}</span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="text-slate-500">
                        {r.zone} · {r.setting} · {r.walking} walking
                      </span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <span className="font-medium text-red-700 capitalize">{r.category}</span>
                    </div>
                    <p className="mt-1 text-slate-600">{r.reason}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

import { useState } from 'react';
import { Car, Coffee, Landmark, MapPin, Trees, Utensils, Building2 } from 'lucide-react';
import { PLACE_IMAGES } from '../lib/images';
import { formatPkr } from '../shared/data';
import type { StopItem } from '../shared/types';

interface TimelineCardProps {
  stop: StopItem;
  familySize: number;
}

function getCategoryIcon(category: StopItem['place']['category']) {
  switch (category) {
    case 'museum':
    case 'heritage':
      return Landmark;
    case 'food':
      return Utensils;
    case 'tea':
      return Coffee;
    case 'park':
    case 'viewpoint':
      return Trees;
    case 'bazaar':
      return Building2;
    default:
      return MapPin;
  }
}

function getStatusLabel(status: StopItem['status']): { text: string; className: string } | null {
  switch (status) {
    case 'completed':
      return { text: 'Completed · Locked', className: 'text-[#0F5C4D]' };
    case 'added':
      return { text: 'Added indoor replacement', className: 'text-amber-800' };
    case 'extended':
      return { text: 'Retimed & sheltered indoors', className: 'text-amber-800' };
    case 'dropped':
      return { text: 'Dropped (weather / closure)', className: 'text-red-700' };
    default:
      return null;
  }
}

export function TimelineCard({ stop, familySize }: TimelineCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const photoUrl = PLACE_IMAGES[stop.place.id];
  const showPhoto = Boolean(photoUrl) && !imgFailed;
  const Icon = getCategoryIcon(stop.place.category);
  const statusInfo = getStatusLabel(stop.status);
  const rawCost = stop.entryCost + stop.foodRawCost;

  return (
    <div>
      {stop.travelFromPrev && (
        <div className="flex items-center gap-2 py-2.5 pl-3 text-xs text-slate-500">
          <Car className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="font-mono tabular-nums font-medium text-slate-700">
            {stop.travelFromPrev.minutes} min drive
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {stop.travelFromPrev.path.join(' → ')}
            {!stop.travelFromPrev.isDirect ? ' (shortest route)' : ''}
          </span>
        </div>
      )}

      <article
        className={`overflow-hidden rounded-xl border bg-white transition-colors ${
          stop.status === 'completed'
            ? 'border-[#0F5C4D]/35'
            : stop.status === 'added' || stop.status === 'extended'
              ? 'border-amber-300'
              : 'border-slate-200'
        }`}
      >
        <div className="flex flex-col sm:flex-row">
          {/* Thumbnail or clean heritage visual fallback */}
          <div className="relative h-36 w-full shrink-0 bg-slate-100 sm:h-auto sm:w-40">
            {showPhoto ? (
              <img
                src={photoUrl}
                alt={`${stop.place.name} in ${stop.place.zone}, Peshawar`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-emerald-50/70 p-4 text-center">
                <Icon className="h-7 w-7 text-[#0F5C4D]/70" aria-hidden="true" />
                <span className="mt-2 text-xs font-medium text-slate-600">
                  {stop.place.zone}
                </span>
              </div>
            )}
          </div>

          {/* Main details */}
          <div className="flex flex-1 flex-col justify-between p-4">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                    {stop.arrivalTime}–{stop.departureTime}
                  </span>
                  <span className="text-xs text-slate-300" aria-hidden="true">·</span>
                  <span className="text-xs text-slate-500 tabular-nums">{stop.durationMin} min</span>
                  {statusInfo && (
                    <>
                      <span className="text-xs text-slate-300" aria-hidden="true">·</span>
                      <span className={`text-xs font-semibold ${statusInfo.className}`}>
                        {statusInfo.text}
                      </span>
                    </>
                  )}
                </div>

                <div className="text-right font-mono tabular-nums">
                  <span className="text-sm font-semibold text-slate-900">
                    {stop.netCost === 0 ? 'Free' : formatPkr(stop.netCost)}
                  </span>
                  {stop.discountAmount > 0 && (
                    <span className="ml-1.5 text-xs text-slate-400 line-through">
                      {formatPkr(rawCost)}
                    </span>
                  )}
                </div>
              </div>

              <h4 className="mt-1 text-base font-semibold text-slate-900">
                {stop.order}. {stop.place.name}
              </h4>

              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600">
                <span>{stop.place.zone}</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span>Open {stop.place.openTime}–{stop.place.closeTime}</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="capitalize">{stop.place.setting}</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="capitalize">{stop.place.walking} walking</span>
                {stop.place.friendlyFor.length > 0 && (
                  <>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <span>
                      {stop.place.friendlyFor
                        .map((f) => (f === 'child' ? 'Child' : 'Grandparent'))
                        .join(' + ')}{' '}
                      friendly
                    </span>
                  </>
                )}
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600">{stop.agentNote}</p>
            </div>

            {/* Cost formula line */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 tabular-nums">
              <span>
                {stop.place.entryFeePerPerson > 0
                  ? `Entry: ${familySize} × Rs ${stop.place.entryFeePerPerson} = ${formatPkr(stop.entryCost)}`
                  : stop.place.foodCostPerPerson > 0
                    ? `Meal/tea: ${familySize} × Rs ${stop.place.foodCostPerPerson} = ${formatPkr(stop.foodRawCost)}`
                    : 'No entry or required meal cost'}
              </span>
              {stop.offerCheck?.applicable && (
                <span className="font-medium text-amber-800">
                  Offer applied: −{formatPkr(stop.discountAmount)} ({stop.offerCheck.discountPercent}% off
                  {stop.offerCheck.exclusions ? `, ${stop.offerCheck.exclusions.toLowerCase()}` : ''})
                </span>
              )}
              {stop.offerCheck && !stop.offerCheck.applicable && (
                <span className="text-slate-500">
                  Offer not applied: {stop.offerCheck.statusLabel}
                </span>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

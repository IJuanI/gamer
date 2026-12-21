"use client";

import type { CSSProperties, ReactNode } from "react";
import type { FlyerBrandTokens } from "@/lib/flyer-brands";
import type { FlyerFormat } from "@/lib/flyer-formats";
import { isFieldHidden, isJamEditionEyebrow, parseSchedule, type FlyerData, type FlyerHidden, type ScheduleEntry } from "@/lib/flyer-kinds";
import { FlyerBackdrop, FlyerKeyframes } from "@/components/flyers/flyer-backdrop";
import { Reveal } from "@/components/flyers/story-motion";
import { EventLogoImg, SPONSOR_BLOCK, SPONSOR_H, SponsorStrip } from "@/components/flyers/brand-flyer";

interface ScheduleFlyerProps {
  brand: FlyerBrandTokens;
  data: FlyerData;
  format: FlyerFormat;
  hidden: FlyerHidden;
}

interface DayGroup {
  day: string;
  entries: ScheduleEntry[];
}

/** Consecutive entries that share a day sit under one heading. An entry with no day stays in the group above it. */
function groupByDay(entries: ScheduleEntry[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const entry of entries) {
    const last = groups[groups.length - 1];
    if (last && (!entry.day || entry.day === last.day)) last.entries.push(entry);
    else groups.push({ day: entry.day, entries: [entry] });
  }
  return groups;
}

/**
 * Activity agenda. Each line of `scheduleText` is "Día | Hora | Actividad", where day and time are optional.
 * Days become headings, times a column. Type scales down so long agendas still fit above the sponsors.
 */
export function ScheduleFlyer({ brand, data, format, hidden }: ScheduleFlyerProps) {
  const { width, height, safeZone } = format;
  const u = width / 1080;
  const square = width === height;
  const sp = square ? 0.75 : 1;
  const shown = (key: "eyebrow" | "title" | "subtitle" | "schedule" | "city") => !isFieldHidden(hidden, key);
  const entries = shown("schedule") ? parseSchedule(data.scheduleText) : [];
  const groups = groupByDay(entries);
  const hasTime = entries.some((e) => e.time);
  const hasSponsors = !isFieldHidden(hidden, "sponsors") && data.sponsors.length > 0;
  const eventLogoEl = !isFieldHidden(hidden, "eventLogo") && data.eventLogo ? <EventLogoImg src={data.eventLogo} u={u} /> : null;
  const sponsorsEl = hasSponsors ? <SponsorStrip sponsors={data.sponsors} u={u * sp} /> : null;
  const showCity = shown("city") && Boolean(data.city);
  const showSubtitle = shown("subtitle") && Boolean(data.subtitle) && !square && entries.length <= 7;

  // Space the agenda gets, in design units, against what it would need at full size.
  const rowH = 66;
  const dayH = 84;
  const cardPad = 56;
  const headerH = (square ? 270 : 390) + (showSubtitle ? 90 : 0);
  const footerH = showCity ? 60 : 0;
  const avail = height / u - (safeZone.top + safeZone.bottom) / u - headerH - footerH - (hasSponsors ? SPONSOR_BLOCK * sp : 0) - cardPad - 20;
  const need = entries.length * rowH + groups.filter((g) => g.day).length * dayH;
  const k = need === 0 ? 1 : Math.max(0.5, Math.min(1.25, avail / need));

  const headline: CSSProperties = {
    fontFamily: brand.titleFont === "azonix" ? "'Azonix', sans-serif" : "inherit",
    color: brand.titleColor ?? brand.text,
    lineHeight: 0.95,
    textTransform: brand.titleFont === "azonix" ? "uppercase" : "none",
    fontWeight: 800,
  };

  const header = (
    <Reveal order={0} u={u}>
      <div className="flex flex-col items-center text-center" style={{ gap: (square ? 10 : 20) * u }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={brand.logo} alt={brand.logoAlt} style={{ height: (square ? 80 : 110) * u, width: "auto" }} />
        {shown("eyebrow") && data.eyebrow && !(brand.id === "jam" && isJamEditionEyebrow(data.eyebrow)) && (
          <p className="font-bold uppercase tracking-[0.2em]" style={{ fontSize: 28 * u, color: brand.accent }}>{data.eyebrow}</p>
        )}
        {shown("title") &&
          (brand.titleImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.titleImage} alt={data.title} style={{ width: square ? "34%" : "48%", height: "auto" }} />
          ) : (
            <h2 style={{ ...headline, fontSize: (square ? 64 : 84) * u }}>{data.title}</h2>
          ))}
        <p className="font-bold uppercase tracking-[0.3em]" style={{ fontSize: (square ? 30 : 38) * u, color: brand.accent }}>Cronograma</p>
        {showSubtitle && (
          <p style={{ fontSize: 30 * u, lineHeight: 1.3, color: brand.muted, maxWidth: 800 * u }}>{data.subtitle}</p>
        )}
      </div>
    </Reveal>
  );

  let order = 0;
  const body: ReactNode = (
    <div
      className="flex flex-col"
      style={{
        gap: 20 * k * u,
        border: `${2 * u}px solid ${brand.accent}44`,
        borderRadius: 16 * u,
        backgroundColor: "rgba(0,0,0,0.35)",
        padding: `${28 * u}px ${30 * u}px`,
        textAlign: "left",
      }}
    >
      {groups.map((group, gi) => (
        <Reveal key={`${group.day}-${gi}`} order={++order} u={u}>
          <div>
            {group.day && (
              <p
                className="font-bold uppercase tracking-[0.18em]"
                style={{ fontSize: 36 * k * u, color: brand.accent, paddingBottom: 10 * k * u, marginBottom: 12 * k * u, borderBottom: `${2 * u}px solid ${brand.accent}55` }}
              >
                {group.day}
              </p>
            )}
            <div className="flex flex-col" style={{ gap: 14 * k * u }}>
              {group.entries.map((entry, i) => (
                <div key={i} className="flex items-baseline" style={{ gap: 26 * u }}>
                  {hasTime ? (
                    <p
                      className="shrink-0 font-bold tabular-nums"
                      style={{ ...headline, fontSize: 46 * k * u, width: 200 * k * u + 40 * u, color: entry.time ? brand.text : brand.muted }}
                    >
                      {entry.time || "·"}
                    </p>
                  ) : (
                    <span className="shrink-0" style={{ width: 16 * u, height: 16 * u, borderRadius: 9999, backgroundColor: brand.accent, transform: `translateY(${-4 * u}px)` }} />
                  )}
                  <p className="font-semibold" style={{ fontSize: 42 * k * u, lineHeight: 1.15, color: brand.text }}>{entry.title}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );

  return (
    <div className="flyer-frame relative overflow-hidden" style={{ width, height, background: brand.bg, color: brand.text }}>
      <FlyerKeyframes />
      <FlyerBackdrop brand={brand} width={width} height={height} u={u} background={data.background} />
      <div className="absolute" style={{ top: safeZone.top, left: safeZone.left, width: 72 * u, height: 72 * u, borderTop: `${3 * u}px solid ${brand.accent}`, borderLeft: `${3 * u}px solid ${brand.accent}` }} />
      <div className="absolute" style={{ bottom: safeZone.bottom, right: safeZone.right, width: 72 * u, height: 72 * u, borderBottom: `${3 * u}px solid ${brand.accentAlt}`, borderRight: `${3 * u}px solid ${brand.accentAlt}` }} />
      {eventLogoEl && (
        <div className="absolute" style={{ top: safeZone.top, right: safeZone.right }}>
          {eventLogoEl}
        </div>
      )}
      <div
        className="absolute flex flex-col justify-between"
        style={{
          top: safeZone.top,
          bottom: safeZone.bottom,
          left: safeZone.left,
          right: safeZone.right,
          gap: (square ? 14 : 36) * u,
          paddingBottom: sponsorsEl ? SPONSOR_BLOCK * u * sp : 0,
        }}
      >
        {header}
        <div style={{ width: "100%" }}>{body}</div>
        {showCity ? <p className="font-semibold text-center" style={{ fontSize: 36 * u, color: brand.muted }}>{data.city}</p> : <span />}
      </div>
      {sponsorsEl && (
        <div className="absolute flex items-center justify-center" style={{ bottom: safeZone.bottom, left: safeZone.left, right: safeZone.right, height: SPONSOR_H * u * sp }}>
          {sponsorsEl}
        </div>
      )}
    </div>
  );
}

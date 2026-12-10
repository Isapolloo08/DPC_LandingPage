import React, { useMemo, useState, useEffect } from "react";
import {
  ArrowRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
} from "lucide-react";
import { ChurchEvent } from "../../types/church";

interface MinistryCalendarProps {
  events: ChurchEvent[];
  onSelectEvent: (event: ChurchEvent) => void;
  onPlanVisitClick?: () => void;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const MINISTRY_ORDER = [
  "kinder",
  "elementary",
  "highschool",
  "high school",
  "youth",
  "young adult",
  "junior adult",
  "old adult",
  "churchwide",
];

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function formatLongDate(key: string): string {
  return parseDateKey(key).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatMonthTitle(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function getEventMinistry(event: ChurchEvent): string {
  if (event.ministryName && event.ministryName.trim()) {
    return event.ministryName.trim();
  }
  const badge = event.badge?.trim();
  if (
    badge &&
    MINISTRY_ORDER.some((name) => badge.toLowerCase().includes(name))
  ) {
    return badge;
  }
  if (event.category === "Youth") return "Youth";
  return "Churchwide";
}

function sortMinistries(names: string[]): string[] {
  return [...names].sort((a, b) => {
    const ai = MINISTRY_ORDER.findIndex((m) => a.toLowerCase().includes(m));
    const bi = MINISTRY_ORDER.findIndex((m) => b.toLowerCase().includes(m));
    if (ai !== -1 && bi !== -1 && ai !== bi) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.localeCompare(b);
  });
}

/**
 * Returns YYYY-MM-DD keys an event occupies within a given (year, month)
 * as well as its primary start date for jumping/sorting.
 */
function resolveEventDateRange(event: ChurchEvent): {
  start: Date | null;
  end: Date | null;
  recurringFirstSunday: boolean;
} {
  const lower = event.date.toLowerCase();
  if (lower.includes("1st sunday") || lower.includes("first sunday")) {
    return { start: null, end: null, recurringFirstSunday: true };
  }

  if (event.startDateIso) {
    const start = new Date(event.startDateIso);
    if (!isNaN(start.getTime())) {
      const end = event.endDateIso ? new Date(event.endDateIso) : start;
      const validEnd =
        !isNaN(end.getTime()) && end.getTime() >= start.getTime() ? end : start;
      const durationMs = validEnd.getTime() - start.getTime();
      // Overnight single-session events ending early next morning (e.g. 4:00 PM – 1:30 AM)
      // should stay on their start date instead of spilling onto the next calendar day.
      const isOvernightSingleEvent =
        durationMs < 18 * 60 * 60 * 1000 && validEnd.getHours() < 6;
      const effectiveEnd = isOvernightSingleEvent ? start : validEnd;
      return {
        start: new Date(start.getFullYear(), start.getMonth(), start.getDate()),
        end: new Date(
          effectiveEnd.getFullYear(),
          effectiveEnd.getMonth(),
          effectiveEnd.getDate(),
        ),
        recurringFirstSunday: false,
      };
    }
  }

  const dateStr = event.date.trim();
  if (dateStr.includes("–") || dateStr.includes("-")) {
    const parts = dateStr.split(/[–-]/).map((p) => p.trim());
    const endRaw = parts[parts.length - 1];
    const startRaw = parts[0];
    const yearMatch = endRaw.match(/\b(\d{4})\b/);
    const year = yearMatch ? yearMatch[1] : String(new Date().getFullYear());
    const monthMatch = startRaw.match(/^[A-Za-z]+/);

    const startParsed = Date.parse(
      /\d{4}/.test(startRaw) ? startRaw : `${startRaw}, ${year}`,
    );
    const endParsed = Date.parse(
      /^[A-Za-z]+/.test(endRaw)
        ? endRaw
        : monthMatch
          ? `${monthMatch[0]} ${endRaw}`
          : endRaw,
    );

    if (!isNaN(startParsed)) {
      const s = new Date(startParsed);
      const e = !isNaN(endParsed) && endParsed >= startParsed ? new Date(endParsed) : s;
      return {
        start: new Date(s.getFullYear(), s.getMonth(), s.getDate()),
        end: new Date(e.getFullYear(), e.getMonth(), e.getDate()),
        recurringFirstSunday: false,
      };
    }
  }

  const single = Date.parse(dateStr);
  if (!isNaN(single)) {
    const d = new Date(single);
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return { start: day, end: day, recurringFirstSunday: false };
  }

  return { start: null, end: null, recurringFirstSunday: false };
}

function getFirstSundayOfMonth(year: number, month: number): Date {
  const first = new Date(year, month, 1);
  const offset = (7 - first.getDay()) % 7;
  return new Date(year, month, 1 + offset);
}

function getEventKeysInMonth(
  event: ChurchEvent,
  year: number,
  month: number,
): string[] {
  const { start, end, recurringFirstSunday } = resolveEventDateRange(event);
  if (recurringFirstSunday) {
    return [toDateKey(getFirstSundayOfMonth(year, month))];
  }
  if (!start || !end) return [];

  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  if (end < monthStart || start > monthEnd) return [];

  const clampedStart = start < monthStart ? monthStart : start;
  const clampedEnd = end > monthEnd ? monthEnd : end;
  const keys: string[] = [];
  const cursor = new Date(clampedStart);
  while (cursor <= clampedEnd) {
    keys.push(toDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return keys;
}

function getPrimaryEventDateKey(event: ChurchEvent, fallbackYear: number, fallbackMonth: number): string | null {
  const { start, recurringFirstSunday } = resolveEventDateRange(event);
  if (recurringFirstSunday) {
    return toDateKey(getFirstSundayOfMonth(fallbackYear, fallbackMonth));
  }
  return start ? toDateKey(start) : null;
}

export const MinistryCalendar: React.FC<MinistryCalendarProps> = ({
  events,
  onSelectEvent,
  onPlanVisitClick,
}) => {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const todayKey = useMemo(() => toDateKey(today), [today]);

  const [selectedMinistry, setSelectedMinistry] = useState<string>("all");
  const [viewYear, setViewYear] = useState<number>(today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);

  // Build ministry tabs from active events
  const ministryTabs = useMemo(() => {
    const set = new Set<string>();
    events.forEach((event) => set.add(getEventMinistry(event)));
    return ["all", ...sortMinistries(Array.from(set))];
  }, [events]);

  // Reset selected ministry if it no longer exists after live fetch
  useEffect(() => {
    if (selectedMinistry !== "all" && !ministryTabs.includes(selectedMinistry)) {
      setSelectedMinistry("all");
    }
  }, [ministryTabs, selectedMinistry]);

  // Filter events by selected ministry
  const ministryEvents = useMemo(() => {
    if (selectedMinistry === "all") return events;
    return events.filter(
      (event) => getEventMinistry(event) === selectedMinistry,
    );
  }, [events, selectedMinistry]);

  // Map YYYY-MM-DD -> ChurchEvent[] for the currently viewed month
  const eventsByDateInMonth = useMemo(() => {
    const map = new Map<string, ChurchEvent[]>();
    ministryEvents.forEach((event) => {
      const keys = getEventKeysInMonth(event, viewYear, viewMonth);
      keys.forEach((key) => {
        const list = map.get(key);
        if (list) list.push(event);
        else map.set(key, [event]);
      });
    });
    return map;
  }, [ministryEvents, viewYear, viewMonth]);

  // Total unique events in the currently viewed month
  const monthEventCount = useMemo(() => {
    const seen = new Set<string>();
    eventsByDateInMonth.forEach((list) =>
      list.forEach((event) => seen.add(event.id)),
    );
    return seen.size;
  }, [eventsByDateInMonth]);

  // Build 42-cell (6-week) calendar grid for consistent height across months
  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstOfMonth.getDay();
    const gridStart = new Date(viewYear, viewMonth, 1 - startWeekday);

    const days: Array<{
      date: Date;
      key: string;
      inCurrentMonth: boolean;
      isToday: boolean;
      dayEvents: ChurchEvent[];
    }> = [];

    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      const key = toDateKey(d);
      const inCurrentMonth = d.getMonth() === viewMonth;
      days.push({
        date: d,
        key,
        inCurrentMonth,
        isToday: key === todayKey,
        dayEvents: inCurrentMonth ? eventsByDateInMonth.get(key) ?? [] : [],
      });
    }
    return days;
  }, [viewYear, viewMonth, todayKey, eventsByDateInMonth]);

  // Upcoming events for the selected ministry (sorted chronologically)
  const upcomingForMinistry = useMemo(() => {
    const items = ministryEvents
      .map((event) => ({
        event,
        dateKey: getPrimaryEventDateKey(event, viewYear, viewMonth),
      }))
      .filter((item): item is { event: ChurchEvent; dateKey: string } =>
        Boolean(item.dateKey),
      )
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
    const future = items.filter((item) => item.dateKey >= todayKey);
    return (future.length > 0 ? future : items).slice(0, 5);
  }, [ministryEvents, viewYear, viewMonth, todayKey]);

  const handleMinistrySelect = (ministry: string) => {
    setSelectedMinistry(ministry);
    const filtered =
      ministry === "all"
        ? events
        : events.filter((event) => getEventMinistry(event) === ministry);

    // Check if the currently selected date already has events for this ministry
    const currentMonthHasSelected = filtered.some((event) =>
      getEventKeysInMonth(event, viewYear, viewMonth).includes(selectedDateKey),
    );
    if (currentMonthHasSelected) return;

    // Otherwise check if the viewed month has any event for this ministry
    const datesInViewedMonth = filtered
      .flatMap((event) => getEventKeysInMonth(event, viewYear, viewMonth))
      .sort();
    if (datesInViewedMonth.length > 0) {
      const nextInMonth =
        datesInViewedMonth.find((k) => k >= todayKey) ?? datesInViewedMonth[0];
      setSelectedDateKey(nextInMonth);
      return;
    }

    // Otherwise jump to the nearest upcoming event's month for this ministry
    const allDates = filtered
      .map((event) => getPrimaryEventDateKey(event, viewYear, viewMonth))
      .filter((k): k is string => Boolean(k))
      .sort();
    const target = allDates.find((k) => k >= todayKey) ?? allDates[0];
    if (target) {
      const d = parseDateKey(target);
      setViewYear(d.getFullYear());
      setViewMonth(d.getMonth());
      setSelectedDateKey(target);
    }
  };

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    const nextYear = next.getFullYear();
    const nextMonth = next.getMonth();
    setViewYear(nextYear);
    setViewMonth(nextMonth);

    // Select today if in that month, else first event date in that month, else 1st of month
    if (nextYear === today.getFullYear() && nextMonth === today.getMonth()) {
      setSelectedDateKey(todayKey);
      return;
    }
    const keysInNext = ministryEvents
      .flatMap((event) => getEventKeysInMonth(event, nextYear, nextMonth))
      .sort();
    setSelectedDateKey(keysInNext[0] ?? toDateKey(next));
  };

  const jumpToToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDateKey(todayKey);
  };

  const jumpToDateKey = (key: string) => {
    const d = parseDateKey(key);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setSelectedDateKey(key);
  };

  const selectedDayEvents = eventsByDateInMonth.get(selectedDateKey) ?? [];

  return (
    <div className="ministry-calendar-wrap">
      <div
        className="event-filters ministry-calendar-filters"
        role="group"
        aria-label="Filter calendar by ministry"
      >
        {ministryTabs.map((ministry) => (
          <button
            key={ministry}
            type="button"
            className={selectedMinistry === ministry ? "active" : ""}
            aria-pressed={selectedMinistry === ministry}
            onClick={() => handleMinistrySelect(ministry)}
          >
            {ministry === "all" ? "All ministries" : ministry}
          </button>
        ))}
      </div>

      <div className="ministry-calendar-layout">
        {/* Left: Month Calendar Grid */}
        <div className="calendar-card" aria-label="Church activity calendar">
          <div className="calendar-header">
            <div>
              <span className="eyebrow">
                {selectedMinistry === "all"
                  ? "CHURCHWIDE CALENDAR"
                  : `${selectedMinistry.toUpperCase()} CALENDAR`}
              </span>
              <h3 className="calendar-month-title">
                {formatMonthTitle(viewYear, viewMonth)}
              </h3>
            </div>
            <div className="calendar-nav">
              <button
                type="button"
                className="calendar-today-btn"
                onClick={jumpToToday}
              >
                Today
              </button>
              <button
                type="button"
                className="calendar-nav-btn"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="calendar-nav-btn"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="calendar-weekdays" aria-hidden="true">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="calendar-grid" role="grid">
            {calendarDays.map((cell) => {
              const isSelected = cell.key === selectedDateKey;
              const eventCount = cell.dayEvents.length;
              return (
                <button
                  key={cell.key}
                  type="button"
                  role="gridcell"
                  className={
                    "calendar-day" +
                    (cell.inCurrentMonth ? "" : " is-outside") +
                    (cell.isToday ? " is-today" : "") +
                    (isSelected ? " is-selected" : "") +
                    (eventCount > 0 ? " has-events" : "")
                  }
                  aria-current={cell.isToday ? "date" : undefined}
                  aria-pressed={isSelected}
                  aria-label={`${formatLongDate(cell.key)}${
                    eventCount > 0
                      ? `, ${eventCount} ${eventCount === 1 ? "activity" : "activities"}`
                      : ""
                  }`}
                  onClick={() => {
                    if (!cell.inCurrentMonth) {
                      jumpToDateKey(cell.key);
                    } else {
                      setSelectedDateKey(cell.key);
                    }
                  }}
                >
                  <span className="calendar-day-num">
                    {cell.date.getDate()}
                  </span>
                  {eventCount > 0 && (
                    <span className="calendar-day-markers" aria-hidden="true">
                      {eventCount <= 3 ? (
                        Array.from({ length: eventCount }).map((_, idx) => (
                          <span key={idx} className="calendar-dot" />
                        ))
                      ) : (
                        <span className="calendar-count-pill">
                          {eventCount}
                        </span>
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="calendar-footer">
            <span className="calendar-legend">
              <span className="calendar-dot" aria-hidden="true" />
              Scheduled activity
            </span>
            <span className="calendar-month-summary">
              {monthEventCount}{" "}
              {monthEventCount === 1 ? "activity" : "activities"} this month
            </span>
          </div>
        </div>

        {/* Right: Selected Day Activity Agenda */}
        <aside
          className="calendar-agenda"
          aria-label="Activities for selected date"
        >
          <div className="calendar-agenda-header">
            <div>
              <span className="eyebrow">
                {selectedDateKey === todayKey ? "TODAY’S SCHEDULE" : "SELECTED DATE"}
              </span>
              <h4>{formatLongDate(selectedDateKey)}</h4>
            </div>
            <span className="agenda-count-badge">
              {selectedDayEvents.length}{" "}
              {selectedDayEvents.length === 1 ? "activity" : "activities"}
            </span>
          </div>

          {selectedDayEvents.length > 0 ? (
            <div className="calendar-agenda-list">
              {selectedDayEvents.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  className="agenda-item"
                  onClick={() => onSelectEvent(event)}
                  aria-label={`View ${event.title}`}
                >
                  <div className="agenda-item-top">
                    <span className="agenda-ministry-tag">
                      {getEventMinistry(event)}
                    </span>
                    <span className="agenda-view-link">
                      Details <ArrowRight size={13} />
                    </span>
                  </div>
                  <h5>{event.title}</h5>
                  <div className="agenda-item-meta">
                    <span>
                      <Clock size={12} /> {event.time}
                    </span>
                    {event.location && (
                      <span>
                        <MapPin size={12} /> {event.location}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="calendar-agenda-empty">
              <div className="agenda-empty-message">
                <CalendarIcon size={20} strokeWidth={1.5} />
                <p>
                  No{" "}
                  {selectedMinistry === "all"
                    ? "church"
                    : selectedMinistry}{" "}
                  activities scheduled on this date.
                </p>
              </div>

              {upcomingForMinistry.length > 0 ? (
                <div className="agenda-upcoming">
                  <span className="eyebrow">NEXT UPCOMING</span>
                  <div className="agenda-upcoming-list">
                    {upcomingForMinistry.map(({ event, dateKey }) => (
                      <button
                        key={event.id}
                        type="button"
                        className="agenda-upcoming-row"
                        onClick={() => jumpToDateKey(dateKey)}
                      >
                        <div>
                          <small>{getEventMinistry(event)}</small>
                          <strong>{event.title}</strong>
                          <span>
                            {event.date} · {event.time}
                          </span>
                        </div>
                        <ArrowRight size={14} />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                onPlanVisitClick && (
                  <button
                    type="button"
                    className="text-link"
                    onClick={onPlanVisitClick}
                  >
                    Join us this Sunday <ArrowRight size={15} />
                  </button>
                )
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default MinistryCalendar;

import { ScheduleSlot } from "./types";

const DAY_MAP: Record<string, number> = {
  domingo: 0,
  domingos: 0,
  diumenge: 0,
  diumenges: 0,
  sunday: 0,
  lunes: 1,
  dilluns: 1,
  monday: 1,
  martes: 2,
  dimarts: 2,
  tuesday: 2,
  miercoles: 3,
  dimecres: 3,
  wednesday: 3,
  jueves: 4,
  dijous: 4,
  thursday: 4,
  viernes: 5,
  divendres: 5,
  friday: 5,
  sabado: 6,
  sabados: 6,
  dissabte: 6,
  dissabtes: 6,
  saturday: 6,
};

function norm(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function expandDayRange(start: number, end: number): number[] {
  const days: number[] = [];
  let cur = start;
  for (let i = 0; i < 7; i++) {
    days.push(cur);
    if (cur === end) break;
    cur = (cur + 1) % 7;
  }
  return days;
}

function extractDaysFromClause(clause: string): number[] {
  const n = norm(clause);
  const allDays = [0, 1, 2, 3, 4, 5, 6];

  if (/(todos los dias|tots els dies|24 horas|24h|sea la hora que sea|every day)/.test(n)) {
    return allDays;
  }

  let days: number[] = [];

  if (/(fin de semana|fines de semana|cap de setmana|weekend)/.test(n)) {
    days.push(0, 6);
  }

  // Range pattern: "lunes a viernes", "martes a sabado"
  const rangeRegex =
    /\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo|dilluns|dimarts|dimecres|dijous|divendres|dissabte|diumenge)\s+a\s+(lunes|martes|miercoles|jueves|viernes|sabado|domingo|dilluns|dimarts|dimecres|dijous|divendres|dissabte|diumenge)\b/g;
  for (const m of n.matchAll(rangeRegex)) {
    const s = DAY_MAP[m[1]];
    const e = DAY_MAP[m[2]];
    if (s !== undefined && e !== undefined) {
      days.push(...expandDayRange(s, e));
    }
  }

  // Individual day mentions (only if no range matched in this clause, or additive)
  if (days.length === 0) {
    for (const [token, idx] of Object.entries(DAY_MAP)) {
      if (new RegExp(`\\b${token}\\b`).test(n)) {
        days.push(idx);
      }
    }
  }

  return Array.from(new Set(days));
}

function extractTimeRanges(clause: string): Array<{ start: number; end: number }> {
  const n = norm(clause);
  if (/(24 horas|24h|sea la hora que sea)/.test(n)) {
    return [{ start: 0, end: 1440 }];
  }

  const ranges: Array<{ start: number; end: number }> = [];
  const rangeRegex =
    /\b(\d{1,2})(?::(\d{2}))?\s*h?\.?\s*(?:a|-|–)\s*(\d{1,2})(?::(\d{2}))?\s*h?\b/g;

  for (const m of n.matchAll(rangeRegex)) {
    const sh = parseInt(m[1], 10);
    const sm = parseInt(m[2] || "0", 10);
    const eh = parseInt(m[3], 10);
    const em = parseInt(m[4] || "0", 10);
    if (sh > 24 || eh > 24 || sm >= 60 || em >= 60) continue;
    const start = sh * 60 + sm;
    const end = eh * 60 + em;
    if (end > start) {
      ranges.push({ start, end });
    }
  }

  // Single-time meals like "a las 10h" or "a las 16h" -> assume 60-minute service window
  if (ranges.length === 0) {
    const singleRegex = /\ba las?\s+(\d{1,2})(?::(\d{2}))?\s*h\b/g;
    for (const m of n.matchAll(singleRegex)) {
      const sh = parseInt(m[1], 10);
      const sm = parseInt(m[2] || "0", 10);
      if (sh <= 23 && sm < 60) {
        ranges.push({ start: sh * 60 + sm, end: Math.min(1440, sh * 60 + sm + 60) });
      }
    }
  }

  return ranges;
}

export function parseScheduleSlots(scheduleText: string): ScheduleSlot[] {
  if (!scheduleText || !scheduleText.trim()) return [];
  const n = norm(scheduleText);

  if (/(24 horas|24h|sea la hora que sea)/.test(n)) {
    return [{ days: [0, 1, 2, 3, 4, 5, 6], startMinutes: 0, endMinutes: 1440 }];
  }

  // Detect closed/except days across the whole text
  const excludedDays = new Set<number>();
  const exceptMatches = n.match(/(?:cierra|tanca|excepto|excepte)[^.;]*/g) || [];
  for (const ex of exceptMatches) {
    for (const [token, idx] of Object.entries(DAY_MAP)) {
      if (new RegExp(`\\b${token}\\b`).test(ex)) {
        excludedDays.add(idx);
      }
    }
  }

  const clauses = scheduleText
    .split(/(?:\.\s+|;\s+)/)
    .map((c) => c.trim())
    .filter(Boolean);

  const slots: ScheduleSlot[] = [];
  let lastDays: number[] = [0, 1, 2, 3, 4, 5, 6];

  for (const clause of clauses) {
    const cn = norm(clause);
    // Ignore appointment-only or closed-only sentences
    if (/^(cierra|tanca|pedir cita|debes pedir|tienes que pedir|hay que ir|antes)/.test(cn)) {
      continue;
    }

    const clauseDays = extractDaysFromClause(clause);
    const activeDays = (clauseDays.length > 0 ? clauseDays : lastDays).filter(
      (d) => !excludedDays.has(d)
    );
    if (clauseDays.length > 0) {
      lastDays = clauseDays;
    }

    const timeRanges = extractTimeRanges(clause);
    for (const tr of timeRanges) {
      if (activeDays.length > 0) {
        slots.push({
          days: activeDays,
          startMinutes: tr.start,
          endMinutes: tr.end,
        });
      }
    }
  }

  return slots;
}

function getBarcelonaNowParts(date: Date): { dayOfWeek: number; minutesOfDay: number } {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Madrid",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const weekdayStr = parts.find((p) => p.type === "weekday")?.value || "Mon";
  const hour = parseInt(parts.find((p) => p.type === "hour")?.value || "12", 10) % 24;
  const minute = parseInt(parts.find((p) => p.type === "minute")?.value || "0", 10);

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return {
    dayOfWeek: weekdayMap[weekdayStr] ?? date.getDay(),
    minutesOfDay: hour * 60 + minute,
  };
}

function fmtMinutes(m: number): string {
  const h = Math.floor(m / 60) % 24;
  const min = m % 60;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export function evaluateOpenNow(
  scheduleText: string,
  now: Date = new Date()
): { isOpenNow: boolean | null; openStatusLabel: string; slots: ScheduleSlot[] } {
  const slots = parseScheduleSlots(scheduleText);
  if (slots.length === 0) {
    return { isOpenNow: null, openStatusLabel: "Check hours", slots: [] };
  }

  const { dayOfWeek, minutesOfDay } = getBarcelonaNowParts(now);

  for (const slot of slots) {
    if (slot.days.includes(dayOfWeek)) {
      if (slot.startMinutes === 0 && slot.endMinutes === 1440) {
        return { isOpenNow: true, openStatusLabel: "Open 24h", slots };
      }
      if (minutesOfDay >= slot.startMinutes && minutesOfDay < slot.endMinutes) {
        return {
          isOpenNow: true,
          openStatusLabel: `Open until ${fmtMinutes(slot.endMinutes)}`,
          slots,
        };
      }
    }
  }

  // Find next opening today
  const laterToday = slots
    .filter((s) => s.days.includes(dayOfWeek) && s.startMinutes > minutesOfDay)
    .sort((a, b) => a.startMinutes - b.startMinutes);

  if (laterToday.length > 0) {
    return {
      isOpenNow: false,
      openStatusLabel: `Opens today ${fmtMinutes(laterToday[0].startMinutes)}`,
      slots,
    };
  }

  return { isOpenNow: false, openStatusLabel: "Closed now", slots };
}

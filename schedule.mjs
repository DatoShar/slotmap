export function minutes(value) {
  if (typeof value !== "string" || !/^\d{2}:\d{2}$/.test(value)) throw Error("Use HH:MM");
  const [h, m] = value.split(":").map(Number);
  if (h > 23 || m > 59) throw Error("Invalid time");
  return h * 60 + m;
}

export function appointment(name, start, end, id) {
  const title = String(name).trim();
  const from = minutes(start), to = minutes(end);
  if (!title || title.length > 80) throw Error("Use a name between 1 and 80 characters");
  if (from >= to) throw Error("End time must be later than start time");
  if (typeof id !== "string" || !id) throw Error("Missing item identifier");
  return {id, title, start, end, from, to};
}

export function layout(entries) {
  const sorted = [...entries].sort((a, b) => a.from - b.from || a.to - b.to || a.id.localeCompare(b.id));
  const laneEnds = [];
  const result = sorted.map(entry => {
    let lane = laneEnds.findIndex(end => end <= entry.from);
    if (lane < 0) lane = laneEnds.length;
    laneEnds[lane] = entry.to;
    return {...entry, lane,
      conflict: sorted.some(other => other.id !== entry.id && other.from < entry.to && entry.from < other.to)};
  });
  return {entries: result, lanes: laneEnds.length};
}

export function restore(raw) {
  if (!raw) return [];
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) throw Error("Invalid saved schedule");
  const seen = new Set();
  return data.map(entry => {
    const parsed = appointment(entry.title, entry.start, entry.end, entry.id);
    if (seen.has(parsed.id)) throw Error("Duplicate identifier");
    seen.add(parsed.id);
    return parsed;
  });
}

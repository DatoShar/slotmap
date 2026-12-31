import {appointment, layout, restore} from "./schedule.mjs";
const $ = id => document.getElementById(id);
const key = "slotmap:v1";
let entries = [];
try { entries = restore(localStorage.getItem(key)); }
catch { $("storage").textContent = "Saved schedule unavailable"; }
function save() {
  try { localStorage.setItem(key, JSON.stringify(entries)); $("storage").textContent = "Stored in this browser"; }
  catch { $("storage").textContent = "Session only — storage unavailable"; }
}
function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function render() {
  const view = layout(entries);
  const timeline = $("timeline");
  timeline.replaceChildren();
  const ticks = element("div", "ticks");
  for (let hour = 0; hour <= 24; hour += 2) {
    const tick = element("span", "tick" + (hour === 24 ? " last" : ""), String(hour).padStart(2, "0") + ":00");
    tick.style.left = hour / 24 * 100 + "%";
    ticks.append(tick);
  }
  timeline.append(ticks);
  for (let n = 0; n < Math.max(1, view.lanes); n++) {
    const lane = element("div", "lane");
    for (const item of view.entries.filter(e => e.lane === n)) {
      const block = element("div", "block" + (item.conflict ? " conflict" : ""), item.title);
      block.style.left = item.from / 1440 * 100 + "%";
      block.style.width = (item.to - item.from) / 1440 * 100 + "%";
      block.title = item.start + "–" + item.end + " " + item.title;
      lane.append(block);
    }
    timeline.append(lane);
  }
  $("summary").textContent = entries.length + (entries.length === 1 ? " appointment" : " appointments") + " · " + view.entries.filter(e => e.conflict).length + " overlapping";
  $("items").replaceChildren();
  if (!view.entries.length) $("items").append(element("p", "empty", "No appointments yet. Add one to start planning."));
  for (const item of view.entries) {
    const row = element("div", "item");
    row.append(element("time", "", item.start + "–" + item.end));
    const title = element("div");
    title.append(element("b", "", item.title));
    if (item.conflict) title.append(element("small", "", "Time conflict"));
    row.append(title);
    const remove = element("button", "remove", "Remove");
    remove.setAttribute("aria-label", "Remove " + item.title);
    remove.onclick = () => { entries = entries.filter(e => e.id !== item.id); save(); render(); $("title").focus(); };
    row.append(remove);
    $("items").append(row);
  }
}
$("form").addEventListener("submit", event => {
  event.preventDefault();
  try {
    entries.push(appointment($("title").value, $("start").value, $("end").value, crypto.randomUUID()));
    save(); render(); $("error").textContent = ""; $("title").value = ""; $("title").focus();
  } catch (error) { $("error").textContent = error.message; }
});
render();

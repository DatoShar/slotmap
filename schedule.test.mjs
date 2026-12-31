import test from "node:test";
import assert from "node:assert/strict";
import {minutes, appointment, layout, restore} from "./schedule.mjs";

test("strict times and interval validation", () => {
  assert.equal(minutes("23:59"), 1439);
  for (const time of ["24:00", "9:00", "13:99", "", null]) assert.throws(() => minutes(time));
  assert.throws(() => appointment("bad", "12:00", "11:00", "1"));
  assert.throws(() => appointment(" ", "11:00", "12:00", "1"));
});
test("adjacent intervals share a lane without conflict", () => {
  const a = appointment("First", "10:00", "11:00", "a");
  const b = appointment("Second", "11:00", "12:00", "b");
  const v = layout([b, a]);
  assert.equal(v.lanes, 1);
  assert.equal(v.entries.every(e => !e.conflict), true);
});
test("overlapping lanes reuse capacity", () => {
  const items = [
    appointment("A", "09:00", "12:00", "a"),
    appointment("B", "10:00", "11:00", "b"),
    appointment("C", "11:00", "12:00", "c"),
  ];
  const v = layout(items);
  assert.equal(v.lanes, 2);
  assert.deepEqual(v.entries.map(x => x.lane), [0, 1, 1]);
  assert.ok(v.entries.every(e => e.conflict));
});
test("restoration validates and derives times rather than trusting stored numbers", () => {
  const source = [{title:"Task", start:"10:00", end:"10:30", id:"x", from:42}];
  assert.equal(restore(JSON.stringify(source))[0].from, 600);
  assert.throws(() => restore(JSON.stringify([...source, ...source])));
  assert.throws(() => restore("{}"));
  assert.deepEqual(restore(null), []);
});

// Waiting-room colour and severity names (js/severity.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { doorPriority, classify, finalPriority, byPriority } from "../js/severity.js";
import { pack, renderPrioReason, LANGS } from "../js/i18n.js";

test("any danger sign is red; emergency signs are flagged and listed first", () => {
  const p = doorPriority(3, 39.8, ["vomits_everything", "impaired_consciousness"], false);
  assert.equal(p.level, "red");
  assert.equal(p.emergency, true);
  assert.deepEqual(p.reasons, ["sign:impaired_consciousness", "sign:vomits_everything"]);
  assert.equal(doorPriority(30, 37, ["jaundice"], false).emergency, false);
});

test("priority signs are yellow", () => {
  assert.deepEqual(doorPriority(0.1, 37, [], false).reasons, ["tiny_baby"]);
  assert.deepEqual(doorPriority(3, 39.0, [], false).reasons, ["very_hot_child"]);
  assert.deepEqual(doorPriority(25, 38, [], true).reasons, ["pregnant_fever"]);
});

test("adults with fever and pregnant women without fever wait in the normal queue", () => {
  assert.equal(doorPriority(30, 39.5, [], false).level, "green");
  assert.equal(doorPriority(25, 36.8, [], true).level, "green");
  assert.equal(doorPriority(null, null, [], false).level, "green");
});

const I = (o) => Object.assign({ symptoms: [], danger_signs: [], test_result: "not_done", temperature_c: null }, o);
test("severity names", () => {
  assert.equal(classify(I({ symptoms: ["fever"], danger_signs: ["convulsions"] }), { action: "REFER_URGENT" }), "severe_suspected");
  assert.equal(classify(I({ temperature_c: 36.8, danger_signs: ["breathing_difficulty"] }), { action: "REFER_URGENT" }), "danger_other");
  assert.equal(classify(I({ symptoms: ["fever"] }), { action: "CONTINUE_TREATMENT" }), "on_treatment");
  assert.equal(classify(I({ symptoms: ["fever"] }), { action: "SEND_LAB" }), "treatment_failure");
  assert.equal(classify(I({ test_result: "inconclusive" }), { action: "SEND_LAB" }), "test_unclear");
  assert.equal(classify(I({ test_result: "rdt_negative" }), { action: "SEND_LAB" }), "negative_but_suspicious");
  assert.equal(classify(I({ test_result: "rdt_positive" }), { action: "TREAT_PER_PROTOCOL" }), "uncomplicated_confirmed");
  assert.equal(classify(I({ symptoms: ["fever"] }), { action: "DO_RDT" }), "suspected_untested");
  assert.equal(classify(I({ test_result: "rdt_negative" }), { action: "OTHER_CAUSE" }), "unlikely");
  assert.equal(classify(I({}), { action: "STANDARD_CARE" }), "no_signal");
});

test("the colour after the check is never lower than at the door", () => {
  assert.equal(finalPriority({ level: "yellow" }, "unlikely"), "yellow");
  assert.equal(finalPriority({ level: "green" }, "treatment_failure"), "yellow");
  assert.equal(finalPriority({ level: "green" }, "severe_suspected"), "red");
});

test("waiting-room order: red, yellow, green, then arrival", () => {
  const list = [{ level: "green", arrivedAt: 1 }, { level: "red", arrivedAt: 5 }, { level: "yellow", arrivedAt: 2 }, { level: "red", arrivedAt: 3 }];
  assert.deepEqual(list.sort(byPriority).map((w) => `${w.level}${w.arrivedAt}`), ["red3", "red5", "yellow2", "green1"]);
});

test("every colour, reason and severity has English and French words", () => {
  const sev = ["severe_suspected", "danger_other", "treatment_failure", "on_treatment", "uncomplicated_confirmed",
    "suspected_untested", "test_unclear", "negative_but_suspicious", "unlikely", "no_signal"];
  for (const lang of LANGS) {
    const x = pack(lang);
    for (const s of sev) assert.ok(x.severity[s], `${lang} ${s}`);
    for (const l of ["red", "yellow", "green"]) assert.ok(x.priority[l] && x.priorityShort[l], `${lang} ${l}`);
    for (const c of ["tiny_baby", "very_hot_child", "pregnant_fever", "sign:convulsions"]) assert.notEqual(renderPrioReason(lang, c), c);
    assert.ok(x.actions.CONTINUE_TREATMENT);
  }
});

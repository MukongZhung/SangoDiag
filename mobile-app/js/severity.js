// Waiting-room colour and severity name (demo rules, not clinically validated).
//
// Two questions a nurse asks at different moments:
//   1. At the door, before any consultation: who must be seen first?
//      doorPriority(): three colours inspired by WHO ETAT (Emergency Triage Assessment
//      and Treatment). RED = any danger sign, see now (convulsions, coma or breathing
//      difficulty also mean start emergency care). YELLOW = priority: baby under 2 months,
//      child under 5 at 39 C or more, pregnant with fever. GREEN = normal queue.
//   2. After the check: what is this, in words the clinic uses?
//      classify(): suspected severe malaria, confirmed uncomplicated malaria, possible
//      treatment failure, on treatment, ...
// Pure functions of what the nurse entered and the rules' decision: no model, same
// input, same colour.

export const EMERGENCY_SIGNS = ["convulsions", "impaired_consciousness", "breathing_difficulty"];
export const PRIORITY_ORDER = { red: 0, yellow: 1, green: 2 };
const TINY_BABY_YEARS = 2 / 12;
const UNDER_FIVE_YEARS = 5;
const VERY_HOT_CHILD_C = 39.0;

const has = (v) => v !== null && v !== undefined && v !== "";

/** Colour at the door. Returns { level, emergency, reasons } where reasons are codes for i18n. */
export function doorPriority(ageYears, temperatureC, dangerSigns, pregnant) {
  const signs = (dangerSigns || []).slice();
  if (signs.length) {
    const emergency = signs.filter((d) => EMERGENCY_SIGNS.indexOf(d) >= 0);
    const ordered = emergency.concat(signs.filter((d) => EMERGENCY_SIGNS.indexOf(d) < 0));
    return { level: "red", emergency: emergency.length > 0, reasons: ordered.map((d) => "sign:" + d) };
  }
  const reasons = [];
  const age = has(ageYears) ? Number(ageYears) : null;
  const temp = has(temperatureC) ? Number(temperatureC) : null;
  if (age !== null && age < TINY_BABY_YEARS) reasons.push("tiny_baby");
  if (age !== null && age < UNDER_FIVE_YEARS && temp !== null && temp >= VERY_HOT_CHILD_C) reasons.push("very_hot_child");
  if (pregnant && temp !== null && temp >= 37.5) reasons.push("pregnant_fever");
  return { level: reasons.length ? "yellow" : "green", emergency: false, reasons };
}

/** Name the picture after the check. Returns a code translated by i18n (severity). */
export function classify(intake, result) {
  const action = result.action;
  const test = intake.test_result || "not_done";
  const positive = test === "rdt_positive" || test === "smear_positive";
  const negative = test === "rdt_negative" || test === "smear_negative";
  const fever = (intake.symptoms || []).indexOf("fever") >= 0 || (has(intake.temperature_c) && Number(intake.temperature_c) >= 37.5);
  if ((intake.danger_signs || []).length) return fever || positive ? "severe_suspected" : "danger_other";
  if (action === "CONTINUE_TREATMENT") return "on_treatment";
  if (action === "SEND_LAB") {
    if (test === "inconclusive") return "test_unclear";
    if (negative) return "negative_but_suspicious";
    return "treatment_failure";
  }
  if (positive) return "uncomplicated_confirmed";
  if (action === "DO_RDT") return "suspected_untested";
  if (action === "OTHER_CAUSE") return "unlikely";
  return "no_signal";
}

/** Colour after the check: never lower than at the door; suspected severe malaria is red. */
export function finalPriority(door, severity) {
  const level = (door && door.level) || "green";
  if (severity === "severe_suspected" || severity === "danger_other") return "red";
  if (severity === "treatment_failure" && level === "green") return "yellow";
  return level;
}

/** Waiting-room order: red, then yellow, then green; same colour, first come first served. */
export function byPriority(a, b) {
  return (PRIORITY_ORDER[a.level] - PRIORITY_ORDER[b.level]) || (a.arrivedAt - b.arrivedAt);
}

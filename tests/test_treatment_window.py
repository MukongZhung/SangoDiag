"""Fever or a positive test after treatment: days 0 to 2 continue the course, days 3 to 28 go to microscopy.

WHO treatment-outcome definitions count treatment failure from day 3 (earlier only with danger signs,
which SangoDiag refers first anyway), and HRP2 RDTs stay positive for weeks after a cure.
"""

import pytest

from agent.triage import DAY_MS, Intake, extract_evidence, triage

NOW = 1_800_000_000_000
PID = "b2d4f6a8-3c5e-4d7f-9a21-2b3c4d5e6f02"


def run(days_ago, test="not_done", fever=True, danger=()):
    mem = [] if days_ago is None else [{"id": "m1", "tags": ["rec:TREAT_PER_PROTOCOL"], "timestamp": NOW - days_ago * DAY_MS}]
    intake = Intake(PID, 38.7 if fever else 36.8, symptoms=["fever"] if fever else [], danger_signs=list(danger),
                    test_result=test)
    return triage(intake, extract_evidence([], mem, None, PID, NOW))


@pytest.mark.parametrize("days", [0, 1, 2])
def test_first_days_continue_the_course(days):
    r = run(days)
    assert r.action == "CONTINUE_TREATMENT"
    assert any("day 3" in s for s in r.next_steps)
    assert not any("failure" in s for s in r.next_steps)


@pytest.mark.parametrize("days", [3, 10, 28])
def test_from_day_3_possible_failure(days):
    r = run(days)
    assert r.action == "SEND_LAB"
    assert "possible treatment failure" in r.next_steps[0]


@pytest.mark.parametrize("days,action", [(1, "CONTINUE_TREATMENT"), (5, "SEND_LAB")])
def test_positive_rdt_after_treatment_is_never_retreated(days, action):
    r = run(days, test="rdt_positive", fever=False)
    assert r.action == action
    assert r.action != "TREAT_PER_PROTOCOL"


def test_after_28_days_a_positive_test_is_a_new_episode():
    assert run(29, test="rdt_positive").action == "TREAT_PER_PROTOCOL"


def test_no_fever_and_no_positive_test_ignores_old_treatment():
    assert run(2, test="rdt_negative", fever=False).action != "CONTINUE_TREATMENT"


def test_danger_sign_still_refers_first():
    assert run(1, danger=["convulsions"]).action == "REFER_URGENT"


def test_continue_visits_do_not_reset_the_treatment_clock():
    # Only rec:TREAT_PER_PROTOCOL starts the clock; a day-1 "continue" record must not push day 3 back.
    mem = [{"id": "m1", "tags": ["rec:TREAT_PER_PROTOCOL"], "timestamp": NOW - 4 * DAY_MS},
           {"id": "m2", "tags": ["rec:CONTINUE_TREATMENT"], "timestamp": NOW - 3 * DAY_MS}]
    ev = extract_evidence([], mem, None, PID, NOW)
    assert ev.recent_treatment_days == 4
    assert triage(Intake(PID, 38.7, symptoms=["fever"]), ev).action == "SEND_LAB"

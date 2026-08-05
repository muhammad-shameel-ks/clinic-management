# ADR-001: Demo scope - prove fast patient lookup

Status: Accepted

## Context

The clinic keeps each patient's details in a paper file. Every time a patient
visits, staff manually dig through hundreds of files to find the right one,
hand-write remarks on it, and stuff more papers in.
This creates three pains:

1. Finding a patient's file is slow and error-prone.
2. Remarks are appended as free-form paper that grows forever.
3. There is no single glance-able view of a patient's history.

This is a demo application for a dental clinic.
It must prove the value proposition quickly and convincingly.
The audience is non-technical clinic staff.

## Decision

The demo's single most important job is proving "find a patient fast":
search to a complete patient view in under two seconds.

- Search-first home screen with one fuzzy search box (name, mobile, or patient ID).
- Patient detail page with a red medical-alert banner, contact info, and a visit timeline.
- Add a new patient (replaces "create a paper file").
- Add a visit (replaces "hand-write remarks and stuff papers in").

Out of scope for the demo: auth, roles, billing, tooth chart, prescriptions,
edit/delete, appointment reminders, multi-user concurrency.

## Consequences

- The demo story is: search -> patient -> history -> new visit. Four steps, zero login.
- Everything outside this story is deliberately excluded to keep the build fast.
- The seeded data must be realistic enough to make the search demo compelling.

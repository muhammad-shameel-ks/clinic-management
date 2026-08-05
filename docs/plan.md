# Build plan - Dental Clinic demo

Locked decisions from the grilling session (see ADR-001..003, glossary.md).

## Goal

A Tauri 2 desktop app that proves: find a patient fast, see their full
history at a glance, add visit notes in seconds. No login, no billing.

## Flow

1. App opens on a search box.
2. Type any substring of name / mobile / patient number -> live results.
3. Click a patient -> detail page: red medical-alert banner,
   contact info, visit timeline (newest first).
4. "+ New visit" -> form (date auto-filled, complaint, treatment,
   remarks, next appointment optional) -> saves, timeline updates.
5. "+ New patient" on the home screen -> form (name, phone, age,
   patient number auto-generated, allergies, medical conditions).

## Build steps

1. Scaffold: create-tauri-app, React-TS template, Tailwind 4.
2. Add tauri-plugin-sql, register in lib.rs, add permissions.
3. Schema + seed script (SQL migration run on first launch):
   20 Kerala-flavored patients (e.g. Anoop Menon, Lakshmi Nair...),
   realistic dental visit history across several visits.
4. DB layer in TS: searchPatients, getPatient, listVisits,
   createPatient, createVisit.
5. UI: search home, patient detail with red alert banner + timeline,
   new visit modal, new patient form.
6. Polish: empty states, "no results" message, keyboard flow
   (Enter opens first result).
7. Verify: cargo check, tsc, npm run build, launch app, E2E walkthrough
   of the four demo steps.

## Demo script (for the client)

- Open app. "Watch this - type 'nair'." Patient appears in under a second.
- Open Lakshmi Nair: red banner "ALLERGIC: penicillin". Say:
  "On paper this is buried; here it is the first thing you see."
- Scroll the timeline: three visits, each with complaint, treatment, remarks.
- Add a new visit with a remark, show it appear instantly.
- Add a new patient to show "no more creating paper files".

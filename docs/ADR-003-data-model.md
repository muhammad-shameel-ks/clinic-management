# ADR-003: Data model - patients and visits

Status: Accepted

## Context

The domain was ground-truthed against how real dental clinics keep paper files.
A file has two parts: the patient record (created once) and the visit records
(appended every visit). The demo needs both, plus a search index over
name, mobile, and patient ID.

## Decision

Two tables, no joins beyond the obvious.

```sql
patients (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_no        TEXT NOT NULL UNIQUE,      -- e.g. 'PT-1042', mirrors paper file numbering
  name              TEXT NOT NULL,
  phone             TEXT NOT NULL,
  age               INTEGER,
  allergies         TEXT,                      -- red alert material
  medical_conditions TEXT,                     -- red alert material
  created_at        TEXT NOT NULL DEFAULT (datetime('now'))
)

visits (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id    INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  visit_date    TEXT NOT NULL,                 -- date of visit
  complaint     TEXT,                          -- why they came
  treatment     TEXT,                          -- what was done
  remarks       TEXT,                          -- advice / follow-up notes (replaces handwritten remarks)
  next_appointment TEXT,                       -- optional next visit date
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
)
```

Search is a single query: `WHERE name LIKE ? OR phone LIKE ? OR patient_no LIKE ?`
with substring matching on a normalized query.

## Consequences

- Adding a new field later is a migration; the demo treats the schema as fixed.
- The timeline is just `SELECT * FROM visits WHERE patient_id = ? ORDER BY visit_date DESC`.
- Medical alerts are plain text but rendered with strong visual weight
  (red banner) on the patient page - the "better than paper" moment.

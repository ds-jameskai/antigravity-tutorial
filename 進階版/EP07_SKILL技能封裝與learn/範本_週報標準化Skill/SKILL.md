---
name: weekly-executive-report
description: >-
  Convert raw meeting transcripts, CSV metrics, and action logs into a
  standardized executive weekly report with Risks, Owners, and Deadlines. Use
  when the user asks to generate a weekly report, PM status update, or
  executive summary.
---

# Executive Weekly Report SOP

Follow this 4-step workflow whenever generating a weekly status report:

1. **Extract Facts Only**: Read the raw sources in `00_Inbox/` and `02_Data/`. Never invent numbers or dates; mark missing info as `待確認`.
2. **Compute Deltas Programmatically**: If CSV/JSON metrics are present, run a Python check to compute exact period-over-period totals and diffs.
3. **Standard Output Schema**:
   - Executive Summary (3 bullets max)
   - KPI Snapshot Table
   - Action Items Table (`事項 | 負責人 Owner | 期限 Deadline | 風險等級`)
   - Blockers Requiring Decision
4. **Verify**: Ensure every Owner and Deadline traces back to a source file, then save to `99_Outputs/週報_YYYYMMDD.md`.

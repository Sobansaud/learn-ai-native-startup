# Bug Triage Decision Tree (`venture/docs/operations/bug-triage.md`)

1. **Cross-tenant data leak or unapproved money posting?** -> **SEV-0 (Critical)**: Page founder immediately, trigger `pressStopSwitch()`, fix within 1 hour.
2. **Monthly close stalled / wrong total before WD5?** -> **SEV-1 (High)**: Halt affected company close workflow, reply within 4 hours.
3. **UI layout / fallback issue with working text answer?** -> **SEV-2 (Medium)**: Log in sprint queue, fix within 2 business days.
4. **Cosmetic / minor copy improvement?** -> **SEV-3 (Low)**: Batch into weekly Friday release.

# SIPARAP Firestore Security Spec

## Data Invariants
1. Default-deny catch-all at `/databases/{database}/documents/{document=**}`.
2. Public read (`get`, `list`) is intentionally enabled on `/rooms` and `/floors` because SIPARAP is an inpatient information display board accessible to visitors without login (explicit product requirement).
3. All writes (`create`, `update`, `delete`) on `/rooms` and `/floors` require a verified admin identity (`email_verified == true` and either bootstrapped email `novieahdiyat@gmail.com` or document existence in `/admins/{request.auth.uid}`).
4. Every document ID must match `^[a-zA-Z0-9_\-]+$` (length <= 128). Floor document IDs must strictly be one of `lantai-1`, `lantai-2`, `lantai-3`, `nifas`.
5. Every `Room` create/update/delete must atomically update its corresponding `/floors/{floorKey}` document with `updatedAt == request.time` (`getAfter`).
6. Empty room invariant: if `patientName == ''`, then `address == ''` and `doctorName == ''`.
7. `floor` field on a `Room` document is immutable on update.
8. All timestamps (`updatedAt`, `createdAt`) must strictly equal `request.time`.
9. Only bootstrapped verified admin can create/update/delete `/admins/{uid}`.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated `create` on `/rooms/r1` -> DENIED (not signed in).
2. Non-admin verified Google user `update` on `/rooms/r1` -> DENIED (`!isAdmin()`).
3. Spoofed admin email with `email_verified: false` `create` on `/rooms/r1` -> DENIED (`email_verified != true`).
4. Shadow field injection `{ ..., isAdmin: true }` on `/rooms/r1` -> DENIED (`hasOnly`).
5. Oversized `roomNumber` (31+ chars) or `patientName` (121+ chars) or `address` (301+ chars) -> DENIED (`.size()`).
6. Poisoned room ID `rooms/bad$id%20here` -> DENIED (`isValidId`).
7. Invalid floor enum `floor: "lantai-99"` -> DENIED (enum check).
8. Forged client timestamp `updatedAt: 2020-01-01T00:00:00Z` -> DENIED (`!= request.time`).
9. Orphaned write: updating `/rooms/r1` without atomically updating `/floors/lantai-1.updatedAt == request.time` -> DENIED (`getAfter`).
10. Moving room floor on update (`floor: "lantai-2"` when existing is `"lantai-1"`) -> DENIED (`incoming().floor == existing().floor`).
11. Self-escalation: non-admin creating `/admins/{selfUid}` -> DENIED (`!isBootstrappedAdmin()`).
12. Patientless room with dangling PII `{ patientName: "", address: "Jl. Test", doctorName: "dr. A" }` -> DENIED (empty-room invariant).

# Pre-dashboard rollback checkpoint

The verified baseline is in `20261027-123553-pre-intelligent-dashboard/`.
Open `RESTORE.txt` there for safe recovery instructions.

It contains file snapshots of both the campaign and app repositories, including
dirty/untracked work, complete committed Git histories, file hashes and status.
All ZIP entries were read back and SHA256-verified before dashboard edits began.

This folder is deliberately Git-ignored: archives may contain private local
configuration. It is a local backup, not an off-device backup. Copy the whole
checkpoint directory to another private drive if protection against disk loss is
needed. It does not capture live browser character/session storage; use the
app's character export for those records.

Restore to a new directory first. Do not reset or clean the current repositories
to recover uncommitted work: that work is in the ZIP snapshots.

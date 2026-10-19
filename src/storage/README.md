# Local user library

`libraryDatabase.ts` owns the shared IndexedDB connection and transactions.
The `ca2-user-library` database has lightweight `entries` metadata (indexed by
asset kind) and separate Blob `payloads`. Pattern-specific validation and binary
encoding live in `userPatternRepository.ts`, not the database layer. Add other
asset repositories when their features exist; no seed storage is implemented yet.

Metadata and payload writes/deletions share one transaction. A successful save
means the transaction completed; storage failures must remain visible to the
caller. Never silently fall back to session-only storage while claiming a save.
Database version changes close the old connection so another tab can upgrade it.

Entry `byteLength` measures the UTF-8 JSON metadata plus encoded payload bytes.
It excludes database/index overhead and is not a browser disk-usage measurement.
`getLibraryUsage` aggregates these values by kind and across the library without
reading payloads. Deriving totals from entry records avoids a separate counter
that can drift after a failed write or deletion.

Patterns use one byte per cropped logical cell. Age, Trails, lineage, and empty
outer margins are not stored. Listing the library loads metadata only; previews
and activation load and validate payloads on demand through the pattern catalogue.
Loaded payloads stay cached for the session, like bundled patterns.

The library is local to the browser/site, not a backup or cloud account. Export,
persistent-storage requests, cross-tab live synchronization, and a storage
management screen are deferred. Existing snapshot/preferences storage is not
migrated by this feature.

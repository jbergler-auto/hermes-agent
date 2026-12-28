import type { SessionInfo } from '@/types/hermes'

import { ownerLookupSessionRows, sessionMatchesStoredId } from './session'

/**
 * The loaded row a chat id belongs to, preferring the row its owner names.
 *
 * Session ids are only unique inside a profile, and a copied or imported install can list the same
 * id from two connections (#92454). An id-only lookup hands a write whichever copy the merged list
 * happens to hold first, so the clicked row's exact `(connection, profile)` decides; a row with no
 * tag is the primary pool, matching `sessionOwnerRouteFromRow`'s view of it. Falls back to the
 * first match when the owner names none of them (a stale route, an unlisted stub).
 */
export function sessionRowForOwner(
  sessionId: string,
  owner?: null | { connectionId?: null | string; profile?: null | string }
): SessionInfo | undefined {
  const rows = ownerLookupSessionRows().filter(row => sessionMatchesStoredId(row, sessionId))
  const connectionId = owner?.connectionId?.trim()
  const profile = owner?.profile?.trim()

  if (connectionId || profile) {
    const owned = rows.find(row => {
      const rowConnection = row.connection_id?.trim() || 'local'
      const rowProfile = row.profile?.trim() || 'default'

      return (!connectionId || rowConnection === connectionId) && (!profile || rowProfile === profile)
    })

    if (owned) {
      return owned
    }
  }

  return rows[0]
}

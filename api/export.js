import { sessionsEnCsv } from './_lib/csv.js'
import { lireSessions } from './_lib/depot-surfrider.js'
import { MESSAGES_HTTP, creerFonction, repondreErreur } from './_lib/http.js'
import { lireFiltreExport } from './_lib/parametres-surfrider.js'
import { obtenirClient } from './_lib/supabase.js'

export const FICHIER_SURFRIDER = 'sessions-surfrider.csv'
export const FICHIER_SURFEUR = 'mes-sessions-woovy.csv'

async function exporterSessions(request) {
  const { valide, filtre, erreurs } = lireFiltreExport(new URL(request.url).searchParams)
  if (!valide) return repondreErreur(MESSAGES_HTTP.invalide, 400, erreurs)

  const sessions = await lireSessions(obtenirClient(), filtre)
  return new Response(sessionsEnCsv(sessions), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filtre.pseudo ? FICHIER_SURFEUR : FICHIER_SURFRIDER}"`,
      'Cache-Control': 'no-store',
    },
  })
}

export default creerFonction({ GET: exporterSessions })

import { appelerApi } from '../../client-api.js'
import { useChargement } from '../../useChargement.js'

async function chargerSurfrider(parametres) {
  const [statistiques, { signalements }] = await Promise.all([
    appelerApi('/api/statistiques', { parametres }),
    appelerApi('/api/signalements', { parametres }),
  ])
  return { statistiques, signalements }
}

/**
 * Données de l'Espace Surfrider pour les filtres choisis : statistiques et
 * derniers signalements, demandés en parallèle.
 * @param {object} parametres objet stable (useMemo) : un nouvel objet relance le chargement
 */
export function useDonneesSurfrider(parametres) {
  const { donnees, ...etat } = useChargement(chargerSurfrider, parametres)
  return { ...etat, ...donnees }
}

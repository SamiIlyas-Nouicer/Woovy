import { TEXTES } from '../../textes.js'
import { libelleJour } from './calculs.js'

const T = TEXTES.surfrider

/** « Derniers signalements » en tableau : spot, constat et date, du plus récent au plus ancien. */
export default function TableauSignalements({ signalements }) {
  if (signalements.length === 0) return <p>{T.aucun_signalement}</p>

  return (
    <div className="tableau-defilant">
      <table className="tableau tableau-signalements">
        <caption className="visuellement-cache">{T.derniers_signalements}</caption>
        <thead>
          <tr>
            <th scope="col">{T.choix_spot}</th>
            <th scope="col">{T.constat}</th>
            <th scope="col">{T.date}</th>
          </tr>
        </thead>
        <tbody>
          {signalements.map((signalement) => (
            <tr key={signalement.id}>
              <th scope="row">{`${signalement.spot} (${signalement.ville})`}</th>
              <td>
                <ul className="etiquettes">
                  {signalement.pollutions.map((code) => (
                    <li key={code}>{TEXTES.pollutions[code] ?? code}</li>
                  ))}
                </ul>
                {signalement.observations && <p className="signalement-remarque">{signalement.observations}</p>}
              </td>
              <td>
                <time dateTime={signalement.date_session}>{libelleJour(signalement.date_session)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

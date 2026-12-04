import { TEXTES } from '../../textes.js'
import PartageSession from '../partage/PartageSession.jsx'
import { formaterTemps, libelleDate } from '../surfrider/calculs.js'
import { libelleCodes, libelleHoraires } from './calculs.js'

const T = TEXTES.carnet

function Session({ session }) {
  const { pollutions, symptomes, observations } = session
  return (
    <li className="carnet-session">
      <h3>{`${session.spot} · ${session.ville}`}</h3>
      <p>
        <time dateTime={session.date_session}>{libelleDate(session.date_session)}</time>
        {` · ${libelleHoraires(session)} · `}
        <strong>{formaterTemps(session.duree_minutes)}</strong>
      </p>
      {pollutions.length > 0 && <p>{`${T.pollutions} : ${libelleCodes(pollutions, TEXTES.pollutions)}`}</p>}
      {symptomes.length > 0 && <p>{`${T.symptomes} : ${libelleCodes(symptomes, TEXTES.symptomes)}`}</p>}
      {observations && <p className="intro">{observations}</p>}
      <PartageSession session={session} />
    </li>
  )
}

/** Sessions du carnet, de la plus récente à la plus ancienne. */
export default function ListeSessions({ sessions }) {
  return (
    <ul className="carnet-liste">
      {sessions.map((session) => (
        <Session key={session.id} session={session} />
      ))}
    </ul>
  )
}

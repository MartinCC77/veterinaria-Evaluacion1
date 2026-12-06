import { describirVencimiento, colorAviso } from '../../utils/vacunas'

// Aviso para el dueño: sus vacunas por vencer o vencidas. Sin avisos no muestra nada.
export default function BannerAvisosVacunas({ avisos }) {
  if (avisos.length === 0) {
    return null
  }

  return (
    <section className="mb-4" aria-label="Avisos de vacunas">
      <h2 className="h5">Avisos de vacunas</h2>
      {avisos.map((a) => (
        <div key={a.vacunaId} className={`alert alert-${colorAviso(a.estado)} py-2 mb-2`} role="alert">
          <strong>{a.mascota}:</strong> la vacuna {a.vacuna} {describirVencimiento(a.diasRestantes)} ({a.fechaVencimiento}).
        </div>
      ))}
    </section>
  )
}

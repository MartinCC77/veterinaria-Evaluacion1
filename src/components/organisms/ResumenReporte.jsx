import TarjetaResumen from '../molecules/TarjetaResumen'
import TablaReporteServicios from './TablaReporteServicios'
import { formatearPrecio } from '../../utils/precios'

// Pequeña tabla de dos columnas para los desgloses del reporte
function TablaSimple({ titulo, columnas, filas, vacio }) {
  return (
    <div className="mb-4">
      <h3 className="h6">{titulo}</h3>
      {filas.length === 0 ? (
        <p className="text-muted">{vacio}</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-sm table-striped bg-white">
            <thead>
              <tr>
                <th>{columnas[0]}</th>
                <th>{columnas[1]}</th>
              </tr>
            </thead>
            <tbody>
              {filas.map(([nombre, cantidad]) => (
                <tr key={nombre}>
                  <td>{nombre}</td>
                  <td>{cantidad}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// Muestra la respuesta de GET /reportes/resumen
export default function ResumenReporte({ resumen }) {
  const { citas, atenciones, pacientesNuevos } = resumen

  return (
    <div>
      <p className="text-muted mb-1">
        Período: del {resumen.desde} al {resumen.hasta}
      </p>
      <p className="text-muted small">
        Las solicitudes se cuentan por la fecha de la cita; las atenciones y los pacientes nuevos, por el día en que se
        registraron.
      </p>

      <div className="row row-cols-2 row-cols-xl-3 g-3 mb-4">
        <div className="col">
          <TarjetaResumen
            titulo="Solicitudes de cita"
            valor={citas.total}
            detalle={`${citas.pendientes} pendientes · ${citas.confirmadas} confirmadas · ${citas.reagendadas} con nuevo horario · ${citas.canceladas} canceladas`}
          />
        </div>
        <div className="col">
          <TarjetaResumen titulo="Urgencias" valor={citas.urgencias} />
        </div>
        <div className="col">
          <TarjetaResumen titulo="Ingresos confirmados" valor={formatearPrecio(citas.ingresosConfirmados)} />
        </div>
        <div className="col">
          <TarjetaResumen titulo="Atenciones clínicas" valor={atenciones.total} />
        </div>
        <div className="col">
          <TarjetaResumen titulo="Pacientes nuevos" valor={pacientesNuevos.total} />
        </div>
        <div className="col">
          <TarjetaResumen titulo="Vacunas aplicadas" valor={resumen.vacunasAplicadas} />
        </div>
      </div>

      <h2 className="h5">Por servicio</h2>
      <TablaReporteServicios filas={resumen.porServicio} />

      <div className="row">
        <div className="col-md-6">
          <TablaSimple
            titulo="Atenciones por veterinario"
            columnas={['Veterinario', 'Atenciones']}
            filas={atenciones.porVeterinario.map((v) => [v.veterinario, v.atenciones])}
            vacio="No hay atenciones en este período."
          />
        </div>
        <div className="col-md-6">
          <TablaSimple
            titulo="Pacientes nuevos por especie"
            columnas={['Especie', 'Pacientes']}
            filas={pacientesNuevos.porEspecie.map((e) => [e.especie, e.cantidad])}
            vacio="No hay pacientes nuevos en este período."
          />
        </div>
      </div>

      <TablaSimple
        titulo="Solicitudes por día"
        columnas={['Fecha', 'Solicitudes']}
        filas={resumen.citasPorDia.map((d) => [d.fecha, d.citas])}
        vacio="No hay solicitudes en este período."
      />
    </div>
  )
}

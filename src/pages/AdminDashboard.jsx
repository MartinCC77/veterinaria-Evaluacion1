// Página: AdminDashboard (ruta "/admin"). Resumen con datos reales de la API; cada rol ve lo que le corresponde.
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import TarjetaResumen from '../components/molecules/TarjetaResumen'
import { useServicios } from '../context/ServiciosContext'
import { useCitas } from '../context/CitasContext'
import { useUsuarios } from '../context/UsuariosContext'
import { useMascotas } from '../context/MascotasContext'
import { useClinico } from '../context/ClinicoContext'
import { useReportes } from '../context/ReportesContext'
import { useAuth } from '../context/AuthContext'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { contarCitasPorEstado } from '../utils/reportes'
import { obtenerOfertas, fechaHoy } from '../utils/filtros'
import { periodoAlrededor } from '../utils/periodos'
import { formatearPrecio } from '../utils/precios'
import { esAdministrador, esClinico, gestionaCitas } from '../utils/permisos'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { servicios } = useServicios()
  const { citas } = useCitas()
  const { usuarios } = useUsuarios()
  const { mascotas } = useMascotas()
  const { avisos } = useClinico()
  const { cargarResumen } = useReportes()
  const { usuario } = useAuth()
  const [resumen, setResumen] = useState(null)
  useTituloPagina('Dashboard')

  // Cifras de un mes hacia atrás y un mes hacia adelante, calculadas por la API
  useEffect(() => {
    async function cargar() {
      const periodo = periodoAlrededor(fechaHoy())
      const resultado = await cargarResumen(periodo.desde, periodo.hasta)
      setResumen(resultado.ok ? resultado.datos : null)
    }
    cargar()
  }, [])

  const porEstado = contarCitasPorEstado(citas)
  const vencidas = avisos.filter((a) => a.estado === 'vencida').length

  return (
    <PlantillaAdmin>
      <h1 className="h2 text-primary mb-3">Dashboard</h1>
      <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
        {gestionaCitas(usuario) && (
          <div className="col">
            <TarjetaResumen
              titulo="Solicitudes pendientes"
              valor={porEstado.pendiente}
              detalle={`${citas.length} solicitudes en total`}
              onVer={() => navigate('/admin/citas')}
              textoBoton="Gestionar solicitudes"
            />
          </div>
        )}
        <div className="col">
          <TarjetaResumen
            titulo="Pacientes registrados"
            valor={mascotas.length}
            detalle={resumen ? `${resumen.pacientesNuevos.total} nuevos en el período` : ''}
            onVer={() => navigate('/admin/pacientes')}
            textoBoton="Ver pacientes"
          />
        </div>
        <div className="col">
          <TarjetaResumen
            titulo="Vacunas por vencer"
            valor={avisos.length}
            detalle={`${vencidas} ya vencidas`}
            onVer={() => navigate('/admin/avisos')}
            textoBoton="Ver avisos"
          />
        </div>
        {esClinico(usuario) && (
          <div className="col">
            <TarjetaResumen
              titulo="Atenciones clínicas"
              valor={resumen ? resumen.atenciones.total : '-'}
              detalle={resumen ? `${resumen.vacunasAplicadas} vacunas aplicadas · del ${resumen.desde} al ${resumen.hasta}` : ''}
              onVer={() => navigate('/admin/pacientes')}
              textoBoton="Registrar atención"
            />
          </div>
        )}
        {gestionaCitas(usuario) && (
          <div className="col">
            <TarjetaResumen
              titulo="Ingresos confirmados"
              valor={resumen ? formatearPrecio(resumen.citas.ingresosConfirmados) : '-'}
              detalle={resumen ? `${resumen.citas.confirmadas} citas confirmadas · del ${resumen.desde} al ${resumen.hasta}` : ''}
              onVer={() => navigate('/admin/reportes')}
              textoBoton="Ver reportes"
            />
          </div>
        )}
        {esAdministrador(usuario) && (
          <div className="col">
            <TarjetaResumen
              titulo="Servicios del catálogo"
              valor={servicios.length}
              detalle={`${obtenerOfertas(servicios).length} en oferta`}
              onVer={() => navigate('/admin/servicios')}
              textoBoton="Gestionar servicios"
            />
          </div>
        )}
        {/* Solo el administrador puede ver la lista de usuarios */}
        {esAdministrador(usuario) && (
          <div className="col">
            <TarjetaResumen
              titulo="Usuarios registrados"
              valor={usuarios.length}
              detalle="Administradores, recepción, veterinarios y dueños"
              onVer={() => navigate('/admin/usuarios')}
              textoBoton="Gestionar usuarios"
            />
          </div>
        )}
      </div>
    </PlantillaAdmin>
  )
}

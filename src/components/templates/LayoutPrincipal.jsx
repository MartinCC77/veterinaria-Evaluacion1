import { useNavigate, useLocation } from 'react-router-dom'
import NavBar from '../organisms/NavBar'
import Footer from '../organisms/Footer'
import { useAuth } from '../../context/AuthContext'
import { esPersonal } from '../../utils/permisos'

const ENLACES = [
  { ruta: '/', texto: 'Inicio' },
  { ruta: '/servicios', texto: 'Servicios' },
  { ruta: '/categorias', texto: 'Categorías' },
  { ruta: '/ofertas', texto: 'Ofertas' },
  { ruta: '/blog', texto: 'Blog' },
  { ruta: '/nosotros', texto: 'Nosotros' },
  { ruta: '/contacto', texto: 'Contacto' },
  { ruta: '/solicitar-cita', texto: 'Solicitar cita' },
  { ruta: '/mis-mascotas', texto: 'Mis mascotas' },
  { ruta: '/mis-citas', texto: 'Mis citas' },
  { ruta: '/perfil', texto: 'Mi perfil' },
]

// Estos enlaces solo se muestran con la sesión iniciada
const SOLO_CON_SESION = ['/mis-mascotas', '/mis-citas', '/perfil']

export default function LayoutPrincipal({ children }) {
  const navigate = useNavigate()
  const ubicacion = useLocation()
  const { usuario, cerrarSesion } = useAuth()

  // "Mis mascotas" es solo para los dueños; el personal ve las mascotas desde el panel
  const visibles = ENLACES.filter((e) =>
    usuario ? e.ruta !== '/mis-mascotas' || usuario.rol === 'dueno' : !SOLO_CON_SESION.includes(e.ruta),
  )
  const enlaces = esPersonal(usuario) ? [...visibles, { ruta: '/admin', texto: 'Panel' }] : visibles

  function salir() {
    cerrarSesion()
    navigate('/')
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <NavBar
        enlaces={enlaces}
        rutaActual={ubicacion.pathname}
        onNavegar={navigate}
        usuario={usuario}
        onCerrarSesion={salir}
      />
      <main className="container my-4 flex-grow-1">{children}</main>
      <Footer onNavegar={navigate} />
    </div>
  )
}
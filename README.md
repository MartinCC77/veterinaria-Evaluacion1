# Veterinaria San Marcos – Frontend

Aplicación web de la **Veterinaria San Marcos** (Rancagua, Región de O'Higgins). Los dueños de mascotas consultan los servicios, registran a sus mascotas, piden su hora por internet y ven el historial clínico y los avisos de vacunas; la recepción gestiona la agenda y las fichas de pacientes; el veterinario registra las atenciones; y el administrador gestiona usuarios, catálogo, reportes e ítems críticos.

Proyecto del curso **DSY1104 – Desarrollo FullStack II** (Duoc UC), Examen Final Transversal (EFT), caso **Forma A · Veterinaria San Marcos**.
Integrantes: Martin Cortes, Christian Montecinos y Alejandro Naranjo.

## Enlaces

| Recurso | Enlace |
|---|---|
| Documentación del proyecto (carpeta de Google Drive) | https://drive.google.com/drive/folders/1JTDRrKpZsGDbp0e_zHFqb0JxMW-TXXFo?usp=sharing |
| Video de presentación EFT | https://drive.google.com/file/d/1HUJVCriVZvj5Wx6RHAjNqxiohGfNylzv/view?usp=sharing |
| Backend (repositorio) | https://github.com/MartinCC77/veterinaria-backend |
| Documentación de la API (Swagger) | http://52.45.85.64:8080/swagger-ui.html |
| Aplicación desplegada | http://52.45.85.64:5173 |

La carpeta de Drive contiene el ERS, el manual de usuario y el documento de cobertura del testing. El video está en la subcarpeta «Presentación EFT».

## Tecnologías

React 19, Vite, React Router 7, Bootstrap 5, Axios, Vitest y Testing Library.

## Cómo ejecutarlo

Requisitos: Node 20.19 o superior y la API del backend en ejecución (ver el README del repositorio backend).

```bash
npm install
cp .env.example .env     # y ajusta VITE_API_URL a la dirección de la API
npm run dev              # http://localhost:5173
```

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | Dirección base de la API, por ejemplo `http://52.45.85.64:8080/api/v1`. Debe apuntar al backend, nunca a `localhost` si la aplicación se usa desde otro computador. |

El archivo `.env` no se sube al repositorio; `.env.example` sí.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Compila para producción. |
| `npm run test:run` | Ejecuta las pruebas una vez. |
| `npm run test:cov` | Pruebas con reporte de cobertura. |

## Usuarios de demostración

Son cuentas ficticias que carga el backend al iniciar. Las contraseñas de demostración están en el README del repositorio backend.

| Rol | Correo |
|---|---|
| Administrador | admin@sanmarcos.cl |
| Recepcionista | recepcion@sanmarcos.cl |
| Veterinario | vet@sanmarcos.cl |
| Dueño de mascota | juan@correo.cl |

## Qué puede hacer cada rol

| Rol | Funciones |
|---|---|
| Visitante | Inicio con mapa de la clínica, nosotros, contacto, blog, catálogo de servicios con categorías y ofertas, registro e inicio de sesión. |
| Dueño de mascota | Mis mascotas, solicitar cita eligiendo una hora libre, comprobante con historial de estados, historial clínico y avisos de vacunas de sus mascotas, perfil. |
| Recepcionista | Agenda (confirmar, proponer otro horario, cancelar), fichas de pacientes, avisos de vacunas, ítems críticos y reportes. No ve la información clínica. |
| Veterinario | Pacientes, historial clínico, registro de atenciones y vacunas, avisos y reportes. |
| Administrador | Todo lo anterior más usuarios y roles, activar o desactivar cuentas, servicios, categorías e historial de solicitudes por usuario. |

## Rutas y permisos

| Tipo | Rutas | Quién entra |
|---|---|---|
| Públicas | `/`, `/servicios`, `/servicios/:id`, `/categorias`, `/ofertas`, `/blog`, `/blog/:id`, `/nosotros`, `/contacto`, `/login`, `/registro` | Todos |
| Con sesión | `/solicitar-cita`, `/cita-confirmada/:id`, `/mis-citas`, `/comprobante/:id`, `/perfil` | Cualquier usuario con sesión |
| Dueño | `/mis-mascotas`, `/mis-mascotas/:id/historial` | Dueño de mascota |
| Personal | `/admin`, `/admin/citas`, `/admin/pacientes`, `/admin/avisos`, `/admin/reportes`, `/admin/perfil` | Recepcionista, veterinario y administrador |
| Recepción y administración | `/admin/citas`, `/admin/criticos` | Recepcionista y administrador |
| Clínico | `/admin/pacientes/:id` (ficha y registro de atenciones) | Veterinario y administrador |
| Solo administrador | `/admin/servicios`, `/admin/categorias`, `/admin/usuarios` (y sus formularios e historial) | Administrador |

`RutaProtegida` lleva a `/login` si no hay sesión y muestra «Acceso restringido» si el rol no alcanza. Aun así, **los permisos se vuelven a verificar en el servidor**: ocultar una opción en pantalla no es seguridad por sí solo.

## Comunicación con el backend

Cada pantalla sigue el mismo recorrido:

```
Página → Contexto → DTO → Servicio → api.js (Axios) → API REST
```

| Capa | Responsabilidad |
|---|---|
| `pages/` | Pide la acción y muestra resultado, error y estado de carga. |
| `context/` | Estado compartido; devuelve `{ ok }` o `{ ok: false, error }`. |
| `dto/` | Arma el cuerpo exacto que exige la API. |
| `services/` | Una función por endpoint. |
| `services/api.js` | Instancia de Axios: agrega el token, lo renueva y reacciona a los 401. |

Todas las vistas consumen la API: no hay datos de negocio guardados en el navegador.

## Sesión y token

- Al iniciar sesión, la API entrega un token JWT que se guarda junto con los datos del usuario en **`sessionStorage`**.
- Al recargar la página se recupera la sesión si el token no ha vencido (dura 2 horas); si venció o está dañado, se descarta.
- Cuando al token le quedan menos de 10 minutos, `api.js` pide uno nuevo en silencio (`/auth/renovar`).
- Si la API responde 401 (fuera del inicio de sesión), se limpia la sesión y se lleva a iniciar sesión.
- **Por qué sessionStorage:** se borra al cerrar la pestaña y no queda guardado por mucho tiempo, a diferencia de localStorage. Una cookie `httpOnly` sería más segura frente a XSS, pero exige cambios en el backend (protección CSRF) y queda como mejora.
- El código no usa `innerHTML` ni `dangerouslySetInnerHTML`, y no se guardan contraseñas en el navegador.

## Arquitectura (Atomic Design)

```
src/
├── components/   atoms, molecules, organisms y templates (LayoutPrincipal, PlantillaAdmin, RutaProtegida)
├── pages/        una página por ruta
├── context/      Auth, Usuarios, Servicios, Categorías, Citas, Mascotas, Clínico y Reportes
├── services/     api.js y un servicio por recurso
├── dto/          conversión de los datos de formularios al formato de la API
├── utils/        validaciones, permisos, filtros, precios, períodos, vacunas, pacientes y errores
└── hooks/        useTituloPagina
```

La interfaz usa Bootstrap (cuadrícula y tablas responsivas) pensada para 360, 768 y 1280 px; la atención clínica está planteada para usarse en una tablet.

## Estado del trabajo

| Parte | Estado |
|---|---|
| Inicio de sesión, registro, renovación del token y sesión con JWT | Conectado a la API |
| Rutas protegidas por rol (dueño, recepción, veterinario y administrador) | Implementado y probado |
| Usuarios, roles y activar o desactivar cuentas | Conectado a la API |
| Catálogo de servicios y categorías | Conectado a la API |
| Mascotas y fichas de pacientes | Conectado a la API |
| Disponibilidad, solicitud y gestión de citas, comprobante con historial | Conectado a la API |
| Atención clínica, vacunas, historial y avisos de vencimiento | Conectado a la API |
| Reportes por período, ítems críticos e historial de solicitudes por usuario | Conectado a la API |
| Mapa de la clínica y blog | Implementado |
| Pruebas automáticas | 78 archivos y 381 pruebas aprobadas; cobertura de alrededor del 97 % |
| HTTPS y cookie `httpOnly` | Pendiente (mejora) |

## Pruebas

```bash
npm run test:run     # ejecuta las 381 pruebas
npm run test:cov     # además, la tabla de cobertura
```

Hay pruebas de átomos, moléculas, organismos, plantillas, contextos, servicios, DTO, hooks y utilidades. Incluyen la gestión de sesión (guardar, recuperar, token vencido o dañado, renovación y cierre), los interceptores de Axios, las rutas por rol, las validaciones de los formularios y los errores de la API, como el 409 de horario ocupado. Las pruebas de integración de la API (141) están en el repositorio del backend (`scripts/pruebas-integracion.sh`). El detalle de suites, casos y cobertura está en el documento de cobertura de la carpeta de Drive.

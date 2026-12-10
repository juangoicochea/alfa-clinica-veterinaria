import {
  Usuario, Cliente, Recepcionista, Veterinario, Administrador,
  Servicio, FabricaServicios, Mascota, RegistroClinico, Cita, OrdenAtencion,
  EstadoCita, EstadoAtencion, GeneradorId, ErrorDominio, texto,
} from '../modelo/index.js';

const CLASES_USUARIO = { Cliente, Recepcionista, Veterinario, Administrador };

/**
 * Clinica centraliza todos los objetos del sistema (lo que hoy está disperso
 * entre WhatsApp, teléfono y registros independientes) y ofrece las consultas
 * que necesitan las interfaces.
 */
export class Clinica {
  static HORARIO = Object.freeze({ apertura: 8, cierre: 18, intervaloMin: 30, diasLaborales: [1, 2, 3, 4, 5, 6] });

  #nombre;
  #usuarios = [];
  #servicios = [];
  #mascotas = [];
  #citas = [];
  #ordenes = [];

  constructor(nombre = 'Alfa Clínica Veterinaria') {
    this.#nombre = nombre;
  }

  get nombre() { return this.#nombre; }

  /* ---------------------------- Usuarios ---------------------------- */
  get usuarios() { return [...this.#usuarios]; }
  clientes() { return this.#usuarios.filter((u) => u instanceof Cliente); }
  veterinarios() { return this.#usuarios.filter((u) => u instanceof Veterinario); }
  buscarUsuario(id) { return this.#usuarios.find((u) => u.id === Number(id)) ?? null; }

  agregarUsuario(usuario) {
    if (!(usuario instanceof Usuario)) throw new ErrorDominio('Solo se pueden agregar usuarios.');
    if (this.#usuarios.some((u) => u.correo === usuario.correo)) {
      throw new ErrorDominio('Ya existe un usuario registrado con ese correo.');
    }
    this.#usuarios.push(usuario);
    return usuario;
  }

  retirarUsuario(usuario) {
    if (usuario instanceof Cliente && usuario.mascotas.length > 0) {
      throw new ErrorDominio('No se puede eliminar un cliente con mascotas registradas.');
    }
    if (usuario instanceof Veterinario && this.#tieneHistorial(usuario)) {
      throw new ErrorDominio('No se puede eliminar un veterinario con atenciones o registros clínicos.');
    }
    if (usuario instanceof Administrador && this.#usuarios.filter((u) => u instanceof Administrador).length === 1) {
      throw new ErrorDominio('Debe existir al menos un administrador.');
    }
    this.#usuarios = this.#usuarios.filter((u) => u !== usuario);
  }

  #tieneHistorial(veterinario) {
    return this.#ordenes.some((o) => o.veterinario === veterinario)
      || this.#mascotas.some((m) => m.historiaClinica.consultarRegistros().some((r) => r.veterinario === veterinario));
  }

  /** Caso de uso «Registrarse». */
  registrarCliente(datos) {
    return this.agregarUsuario(new Cliente(datos));
  }

  /** Polimorfismo: recorre Usuario sin importar la subclase concreta. */
  autenticar(correo, contrasena) {
    return this.#usuarios.find((u) => u.iniciarSesion(correo, contrasena)) ?? null;
  }

  /* ---------------------------- Servicios --------------------------- */
  get servicios() { return [...this.#servicios]; }
  buscarServicio(id) { return this.#servicios.find((s) => s.id === Number(id)) ?? null; }

  agregarServicio(servicio) {
    if (!(servicio instanceof Servicio)) throw new ErrorDominio('Solo se pueden agregar servicios.');
    const nombre = servicio.nombre.toLowerCase();
    if (this.#servicios.some((s) => s.nombre.toLowerCase() === nombre)) {
      throw new ErrorDominio(`Ya existe un servicio llamado «${servicio.nombre}».`);
    }
    this.#servicios.push(servicio);
    return servicio;
  }

  retirarServicio(servicio) {
    this.#servicios = this.#servicios.filter((s) => s !== servicio);
  }

  /* ---------------------------- Mascotas ---------------------------- */
  get mascotas() { return [...this.#mascotas]; }
  buscarMascota(id) { return this.#mascotas.find((m) => m.id === Number(id)) ?? null; }
  duenoDe(mascota) { return this.clientes().find((c) => c.esDuenoDe(mascota)) ?? null; }

  /** Caso de uso «Registrar mascota». */
  registrarMascota(cliente, datos) {
    const mascota = new Mascota(datos);
    cliente.registrarMascota(mascota);
    this.#mascotas.push(mascota);
    return mascota;
  }

  /* ----------------------------- Citas ------------------------------ */
  get citas() { return [...this.#citas].sort((a, b) => a.fechaHora - b.fechaHora); }
  buscarCita(id) { return this.#citas.find((c) => c.id === Number(id)) ?? null; }
  citasDe(cliente) { return this.citas.filter((c) => c.cliente === cliente); }

  /** Caso de uso «Solicitar cita». */
  solicitarCita(cliente, { mascotaId, fechaHora, motivo }) {
    const mascota = this.buscarMascota(mascotaId);
    if (!mascota || !cliente.esDuenoDe(mascota)) throw new ErrorDominio('Selecciona una de tus mascotas.');
    const fecha = this.#validarFranja(fechaHora);
    const cita = new Cita({ fechaHora: fecha, motivo, mascota, cliente });
    cliente.solicitarCita(cita);
    this.#citas.push(cita);
    return cita;
  }

  reprogramarCita(cita, fechaHora) {
    const fecha = this.#validarFranja(fechaHora, cita);
    cita.reprogramar(fecha);
  }

  #validarFranja(fechaHora, excluir = null) {
    const fecha = new Date(fechaHora);
    if (Number.isNaN(fecha.getTime())) throw new ErrorDominio('Selecciona una fecha y una hora válidas.');
    if (fecha <= new Date()) throw new ErrorDominio('La cita debe ser en una fecha y hora futuras.');
    if (!this.esHorarioLaboral(fecha)) {
      throw new ErrorDominio('La clínica atiende de lunes a sábado, de 8:00 a. m. a 6:00 p. m., en franjas de 30 minutos.');
    }
    if (!this.verificarDisponibilidad(fecha, excluir)) {
      throw new ErrorDominio('No hay cupos disponibles en esa franja. Elige otra hora.');
    }
    return fecha;
  }

  esHorarioLaboral(fecha) {
    const { apertura, cierre, intervaloMin, diasLaborales } = Clinica.HORARIO;
    const minutos = fecha.getHours() * 60 + fecha.getMinutes();
    return diasLaborales.includes(fecha.getDay())
      && minutos >= apertura * 60 && minutos < cierre * 60
      && fecha.getMinutes() % intervaloMin === 0;
  }

  /** Cupos de una franja: un cupo por veterinario, menos las citas activas o atendidas. */
  cuposEn(fecha, excluir = null) {
    const ocupadas = this.#citas.filter((c) => c !== excluir
      && c.estado !== EstadoCita.CANCELADA
      && c.fechaHora.getTime() === new Date(fecha).getTime()).length;
    return Math.max(0, this.veterinarios().length - ocupadas);
  }

  /** Caso de uso «Verificar disponibilidad». */
  verificarDisponibilidad(fecha, excluir = null) {
    return this.cuposEn(fecha, excluir) > 0;
  }

  /** Franjas de un día (AAAA-MM-DD) con sus cupos disponibles. */
  franjasDelDia(diaISO) {
    const [anio, mes, dia] = diaISO.split('-').map(Number);
    const base = new Date(anio, mes - 1, dia);
    if (!Clinica.HORARIO.diasLaborales.includes(base.getDay())) return [];
    const franjas = [];
    const { apertura, cierre, intervaloMin } = Clinica.HORARIO;
    for (let min = apertura * 60; min < cierre * 60; min += intervaloMin) {
      const fecha = new Date(anio, mes - 1, dia, Math.floor(min / 60), min % 60);
      franjas.push({ fecha, hora: `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`, cupos: this.cuposEn(fecha), pasada: fecha <= new Date() });
    }
    return franjas;
  }

  /** Caso de uso «Consultar agenda». */
  agenda(diaISO) {
    return this.citas.filter((c) => {
      const f = c.fechaHora;
      const iso = `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
      return iso === diaISO;
    });
  }

  /* ---------------------------- Órdenes ----------------------------- */
  get ordenes() { return [...this.#ordenes].sort((a, b) => b.fechaIngreso - a.fechaIngreso); }
  buscarOrden(id) { return this.#ordenes.find((o) => o.id === Number(id)) ?? null; }
  ordenesDe(veterinario) { return this.ordenes.filter((o) => o.veterinario === veterinario); }

  /**
   * Casos de uso «Crear orden de atención» y «Asignar veterinario».
   * Valida todo antes de crear la orden para no dejar datos a medias.
   */
  crearOrden(recepcionista, cita, { servicios = [], veterinarioId, observaciones = '' }) {
    if (servicios.length === 0) throw new ErrorDominio('Selecciona al menos un servicio.');
    const veterinario = this.buscarUsuario(veterinarioId);
    if (!(veterinario instanceof Veterinario)) throw new ErrorDominio('Selecciona el veterinario que atenderá.');
    const configurados = servicios.map(({ servicioId, parametros }) => {
      const base = this.buscarServicio(servicioId);
      if (!base) throw new ErrorDominio('Uno de los servicios ya no está en el catálogo.');
      return FabricaServicios.configurar(base, parametros);
    });
    const orden = recepcionista.crearOrdenAtencion(cita);
    configurados.forEach((s) => orden.agregarServicio(s));
    recepcionista.asignarVeterinario(orden, veterinario);
    orden.agregarObservacion(observaciones);
    this.#ordenes.push(orden);
    return orden;
  }

  /* --------------------------- Reportes ----------------------------- */
  estadisticas() {
    const contar = (lista, clave) => lista.reduce((acc, x) => ({ ...acc, [x[clave]]: (acc[x[clave]] ?? 0) + 1 }), {});
    const citasPorEstado = Object.fromEntries(Object.values(EstadoCita).map((e) => [e, 0]));
    Object.assign(citasPorEstado, contar(this.#citas, 'estado'));
    const ordenesPorEstado = Object.fromEntries(Object.values(EstadoAtencion).map((e) => [e, 0]));
    Object.assign(ordenesPorEstado, contar(this.#ordenes, 'estado'));
    const sumar = (ordenes) => ordenes.reduce((t, o) => t + o.calcularTotal(), 0);
    const usos = new Map();
    this.#ordenes.flatMap((o) => o.servicios).forEach((s) => usos.set(s.nombre, (usos.get(s.nombre) ?? 0) + 1));
    return {
      totalClientes: this.clientes().length,
      totalMascotas: this.#mascotas.length,
      totalCitas: this.#citas.length,
      totalOrdenes: this.#ordenes.length,
      citasPorEstado,
      ordenesPorEstado,
      ingresosFinalizados: sumar(this.#ordenes.filter((o) => o.estaFinalizada)),
      ingresosEnCurso: sumar(this.#ordenes.filter((o) => !o.estaFinalizada)),
      serviciosMasSolicitados: [...usos.entries()]
        .map(([nombre, cantidad]) => ({ nombre, cantidad }))
        .sort((a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre))
        .slice(0, 5),
    };
  }

  /* -------------------- Incorporación y persistencia ------------------- */

  /** Agrega objetos ya construidos (datos de demostración o restauración). */
  incorporar(...objetos) {
    for (const objeto of objetos) {
      if (objeto instanceof Usuario) this.agregarUsuario(objeto);
      else if (objeto instanceof Servicio) this.agregarServicio(objeto);
      else if (objeto instanceof Mascota) this.#mascotas.push(objeto);
      else if (objeto instanceof Cita) this.#citas.push(objeto);
      else if (objeto instanceof OrdenAtencion) this.#ordenes.push(objeto);
      else throw new ErrorDominio('Objeto no reconocido por la clínica.');
    }
  }

  serializar() {
    return JSON.parse(JSON.stringify({
      version: 1,
      nombre: this.#nombre,
      servicios: this.#servicios,
      usuarios: this.#usuarios,
      mascotas: this.#mascotas,
      citas: this.#citas,
      ordenes: this.#ordenes,
    }));
  }

  /** Reconstruye todos los objetos y sus relaciones a partir de datos planos. */
  static restaurar(datos) {
    if (datos?.version !== 1) throw new Error('Formato de datos no compatible.');
    GeneradorId.reiniciar();
    const clinica = new Clinica(texto(datos.nombre, 'nombre de la clínica'));

    datos.servicios.forEach((s) => clinica.incorporar(FabricaServicios.desdeJSON(s)));
    datos.usuarios.forEach((u) => {
      const Clase = CLASES_USUARIO[u.tipo];
      if (!Clase) throw new Error(`Tipo de usuario desconocido: ${u.tipo}`);
      clinica.incorporar(new Clase(u));
    });
    datos.mascotas.forEach((m) => {
      const mascota = new Mascota(m);
      m.historiaClinica.registros.forEach((r) => mascota.historiaClinica.agregarRegistro(
        new RegistroClinico({ ...r, veterinario: clinica.buscarUsuario(r.veterinarioId) }),
      ));
      clinica.incorporar(mascota);
    });
    datos.usuarios.filter((u) => u.tipo === 'Cliente').forEach((u) => {
      const cliente = clinica.buscarUsuario(u.id);
      u.mascotaIds.forEach((id) => cliente.registrarMascota(clinica.buscarMascota(id)));
    });
    datos.citas.forEach((c) => {
      const cliente = clinica.buscarUsuario(c.clienteId);
      const cita = new Cita({ ...c, cliente, mascota: clinica.buscarMascota(c.mascotaId) });
      cliente.solicitarCita(cita);
      clinica.incorporar(cita);
    });
    datos.ordenes.forEach((o) => clinica.incorporar(new OrdenAtencion({
      ...o,
      cita: clinica.buscarCita(o.citaId),
      veterinario: o.veterinarioId ? clinica.buscarUsuario(o.veterinarioId) : null,
      servicios: o.servicios.map((s) => FabricaServicios.desdeJSON(s)),
    })));
    return clinica;
  }
}

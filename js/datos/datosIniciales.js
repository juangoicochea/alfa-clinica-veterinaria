import { Clinica } from './Clinica.js';
import {
  Cliente, Recepcionista, Veterinario, Administrador,
  Consulta, Cirugia, Hospitalizacion, Estetica, FabricaServicios,
  Mascota, Cita, Especie, EstadoAtencion, GeneradorId,
} from '../modelo/index.js';

/** Credenciales de demostración que se muestran en la pantalla de acceso. */
export const CUENTAS_DEMO = Object.freeze([
  { rol: 'Cliente', correo: 'cliente@alfavet.co', contrasena: 'cliente123' },
  { rol: 'Recepcionista', correo: 'recepcion@alfavet.co', contrasena: 'recepcion123' },
  { rol: 'Veterinario', correo: 'veterinario@alfavet.co', contrasena: 'vet12345' },
  { rol: 'Administrador', correo: 'admin@alfavet.co', contrasena: 'admin123' },
]);

/** Fecha relativa a hoy, movida al siguiente día laboral si cae en domingo. */
function dia(desplazamiento, hora = 9, minuto = 0, hoy = new Date()) {
  const f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + desplazamiento, hora, minuto);
  if (f.getDay() === 0) f.setDate(f.getDate() + (desplazamiento >= 0 ? 1 : -1));
  return f;
}

const anios = (n, meses = 0) => {
  const hoy = new Date();
  return new Date(hoy.getFullYear() - n, hoy.getMonth() - meses, Math.min(hoy.getDate(), 28));
};

/** Construye la clínica con datos de ejemplo usando los mismos métodos del dominio. */
export function crearClinicaDemo() {
  GeneradorId.reiniciar();
  const clinica = new Clinica('Alfa Clínica Veterinaria');

  // Catálogo de servicios (cuatro subclases de Servicio)
  const consulta = new Consulta({ nombre: 'Consulta general', descripcion: 'Valoración médica completa, revisión de signos vitales y plan de manejo.', precioBase: 60000 });
  const urgencias = new Consulta({ nombre: 'Consulta de urgencias', descripcion: 'Atención prioritaria para casos que no dan espera.', precioBase: 60000, esUrgencia: true });
  const vacunacion = new Consulta({ nombre: 'Vacunación y desparasitación', descripcion: 'Aplicación del plan vacunal y desparasitación interna y externa.', precioBase: 45000 });
  const esterilizacion = new Cirugia({ nombre: 'Esterilización', descripcion: 'Ovariohisterectomía u orquiectomía con control posoperatorio.', precioBase: 250000, tipoAnestesia: 'General' });
  const tejidosBlandos = new Cirugia({ nombre: 'Cirugía de tejidos blandos', descripcion: 'Extracción de masas, suturas y procedimientos abdominales.', precioBase: 380000, tipoAnestesia: 'General' });
  const hospitalizacion = new Hospitalizacion({ nombre: 'Hospitalización', descripcion: 'Monitoreo permanente, fluidoterapia y medicación. Precio por día.', precioBase: 120000, dias: 1, modalidad: 'Estándar' });
  const uci = new Hospitalizacion({ nombre: 'Hospitalización en cuidados intensivos', descripcion: 'Soporte vital y vigilancia continua para pacientes críticos. Precio por día.', precioBase: 120000, dias: 1, modalidad: 'Cuidados intensivos' });
  const peluqueria = new Estetica({ nombre: 'Baño y peluquería', descripcion: 'Baño, secado, corte de uñas, limpieza de oídos y corte a elección.', precioBase: 45000, tipoCorte: 'Corte de raza' });
  const banoMedicado = new Estetica({ nombre: 'Baño medicado', descripcion: 'Baño con champú terapéutico formulado por el veterinario.', precioBase: 40000, tipoCorte: 'Solo baño' });
  clinica.incorporar(consulta, urgencias, vacunacion, esterilizacion, tejidosBlandos, hospitalizacion, uci, peluqueria, banoMedicado);

  // Usuarios (cuatro subclases de Usuario)
  const admin = new Administrador({ nombre: 'Laura Méndez', correo: 'admin@alfavet.co', telefono: '3157001122', contrasena: 'admin123' });
  const recepcion = new Recepcionista({ nombre: 'Lucía Castillo', correo: 'recepcion@alfavet.co', telefono: '3157003344', contrasena: 'recepcion123' });
  const felipe = new Veterinario({ nombre: 'Felipe Ocampo', correo: 'veterinario@alfavet.co', telefono: '3157005566', contrasena: 'vet12345', tarjetaProfesional: 'MV-76012', especialidad: 'Medicina interna' });
  const mariana = new Veterinario({ nombre: 'Mariana Lozano', correo: 'mariana.lozano@alfavet.co', telefono: '3157007788', contrasena: 'vet12345', tarjetaProfesional: 'MV-76458', especialidad: 'Cirugía' });
  const juliana = new Cliente({ nombre: 'Juliana Torres', correo: 'cliente@alfavet.co', telefono: '3104567890', contrasena: 'cliente123', direccion: 'Cra. 66 # 9-35, El Limonar, Cali' });
  const santiago = new Cliente({ nombre: 'Santiago Herrera', correo: 'santiago.herrera@correo.com', telefono: '3209876543', contrasena: 'cliente123', direccion: 'Calle 5 # 38-20, San Fernando, Cali' });
  clinica.incorporar(admin, recepcion, felipe, mariana, juliana, santiago);

  // Mascotas
  const nala = clinica.registrarMascota(juliana, { nombre: 'Nala', especie: Especie.GATO, raza: 'Criolla', fechaNacimiento: anios(3), pesoKg: 4.1 });
  const toby = clinica.registrarMascota(juliana, { nombre: 'Toby', especie: Especie.PERRO, raza: 'Golden retriever', fechaNacimiento: anios(5, 2), pesoKg: 31 });
  const lola = clinica.registrarMascota(santiago, { nombre: 'Lola', especie: Especie.PERRO, raza: 'French poodle', fechaNacimiento: anios(8, 4), pesoKg: 6.4 });
  const simon = clinica.registrarMascota(santiago, { nombre: 'Simón', especie: Especie.GATO, raza: 'Siamés', fechaNacimiento: anios(1, 3), pesoKg: 3.6 });

  /** Flujo completo de una cita (los mismos mensajes del diagrama de secuencia). */
  const flujo = ({ cliente, mascota, fecha, motivo, servicios = [], veterinario, diagnosticos = [], estadoFinal, confirmar = true, orden = true }) => {
    const cita = new Cita({ fechaHora: fecha, motivo, mascota, cliente });
    cliente.solicitarCita(cita);
    clinica.incorporar(cita);
    if (confirmar) recepcion.confirmarCita(cita);
    if (!orden) return cita;
    const o = recepcion.crearOrdenAtencion(cita, fecha);
    servicios.forEach(([s, p]) => o.agregarServicio(FabricaServicios.configurar(s, p)));
    recepcion.asignarVeterinario(o, veterinario);
    clinica.incorporar(o);
    diagnosticos.forEach((d) => veterinario.registrarDiagnostico(o, d));
    (estadoFinal ?? []).forEach((e) => veterinario.actualizarEstado(o, e));
    return o;
  };

  // Historial: atenciones ya finalizadas
  flujo({
    cliente: juliana, mascota: nala, fecha: dia(-62, 8, 30), veterinario: mariana,
    motivo: 'Esterilización programada', servicios: [[esterilizacion, {}], [hospitalizacion, { dias: 1 }]],
    diagnosticos: [{ fecha: dia(-62, 12, 0), diagnostico: 'Paciente sana, apta para cirugía. Ovariohisterectomía sin complicaciones.', tratamiento: 'Meloxicam 0,1 mg/kg cada 24 h por 3 días, collar isabelino y control en 10 días.', pesoKg: 3.9 }],
    estadoFinal: [EstadoAtencion.HOSPITALIZADO, EstadoAtencion.FINALIZADA],
  });
  flujo({
    cliente: juliana, mascota: toby, fecha: dia(-21, 10, 0), veterinario: felipe,
    motivo: 'Se rasca mucho la oreja derecha', servicios: [[consulta, {}], [vacunacion, {}]],
    diagnosticos: [{ fecha: dia(-21, 10, 40), diagnostico: 'Otitis externa leve en oído derecho. Plan vacunal al día.', tratamiento: 'Limpieza ótica diaria y gotas óticas con antibiótico por 7 días. Refuerzo de vacuna múltiple aplicado.', pesoKg: 31.2 }],
    estadoFinal: [EstadoAtencion.FINALIZADA],
  });
  flujo({
    cliente: santiago, mascota: lola, fecha: dia(-35, 15, 0), veterinario: felipe,
    motivo: 'Control anual y vacunas', servicios: [[vacunacion, {}]],
    diagnosticos: [{ fecha: dia(-35, 15, 30), diagnostico: 'Paciente geriátrica en buen estado general. Leve sarro dental.', tratamiento: 'Vacunas aplicadas. Se recomienda profilaxis dental en los próximos meses.', pesoKg: 6.6 }],
    estadoFinal: [EstadoAtencion.FINALIZADA],
  });

  // En curso: Lola hospitalizada desde ayer
  flujo({
    cliente: santiago, mascota: lola, fecha: dia(-1, 16, 0), veterinario: felipe,
    motivo: 'Vómito y decaimiento desde anoche', servicios: [[urgencias, {}], [hospitalizacion, { dias: 3 }]],
    diagnosticos: [{ fecha: dia(-1, 16, 45), diagnostico: 'Gastroenteritis aguda con deshidratación moderada (6 %).', tratamiento: 'Fluidoterapia IV, antiemético y protector gástrico. Ayuno de 12 h y dieta blanda.', pesoKg: 6.1 }],
    estadoFinal: [EstadoAtencion.HOSPITALIZADO],
  });

  // Próximas citas para probar la agenda
  flujo({ cliente: juliana, mascota: nala, fecha: dia(1, 9, 0), motivo: 'Control general y revisión de peso', confirmar: true, orden: false });
  flujo({ cliente: juliana, mascota: toby, fecha: dia(2, 11, 0), motivo: 'Baño y peluquería: Corte de raza', confirmar: false, orden: false });
  flujo({ cliente: santiago, mascota: simon, fecha: dia(3, 15, 30), motivo: 'Valoración para esterilización', confirmar: false, orden: false });
  const cancelada = flujo({ cliente: santiago, mascota: simon, fecha: dia(5, 10, 0), motivo: 'Vacunación anual', confirmar: false, orden: false });
  cancelada.cancelar();

  return clinica;
}

import { addDays, subDays, startOfDay } from "date-fns";
import type { Activity, AppData, Commitment, Contact, TeamMember } from "./types";

const iso = (date: Date) => date.toISOString();

export function createDemoData(): AppData {
  const today = startOfDay(new Date());
  const contacts: Contact[] = [
    { id: "c1", name: "Marta Ruiz", company: "Hotel Miramar", email: "marta@hotelmiramar.es", phone: "952 410 212", notes: "Cliente prioritario. Renovación anual en septiembre." },
    { id: "c2", name: "Javier Molina", company: "Restaurante Laurel", email: "javier@laurel.es", phone: "951 775 402", notes: "Prefiere contacto por teléfono antes de las 12:00." },
    { id: "c3", name: "Elena Torres", company: "Clínica Alameda", email: "elena@clinicaalameda.es", phone: "952 638 700", notes: "Mantenimiento trimestral de climatización." },
    { id: "c4", name: "Pablo Núñez", company: "Coworking Norte", email: "pablo@coworkingnorte.es", phone: "951 221 108", notes: "Potencial ampliación a segunda planta." },
    { id: "c5", name: "Lucía Campos", company: "Óptica Centro", email: "lucia@opticacentro.es", phone: "952 304 065", notes: "Factura por domiciliación bancaria." },
    { id: "c6", name: "Álvaro Medina", company: "Academia Horizonte", email: "alvaro@horizonteformacion.es", phone: "951 998 141", notes: "Horario de acceso: tardes a partir de las 16:00." },
    { id: "c7", name: "Sonia Gil", company: "Panadería La Espiga", email: "sonia@laespiga.es", phone: "952 710 321", notes: "Equipo instalado en obrador; evitar horario de producción." },
    { id: "c8", name: "Diego Romero", company: "Gimnasio Atlas", email: "diego@atlasgym.es", phone: "951 402 806", notes: "Interesado en mejora de eficiencia energética." },
    { id: "c9", name: "Nuria Santos", company: "Farmacia Santos", email: "nuria@farmaciasantos.es", phone: "952 443 902", notes: "Incidencias urgentes por conservación de producto." },
    { id: "c10", name: "Carlos Vega", company: "Estudio Vega Arquitectos", email: "carlos@vegaarquitectos.es", phone: "951 337 223", notes: "Solicita documentación técnica con cada oferta." },
  ];

  const members: TeamMember[] = [
    { id: "u1", name: "Ana López", role: "Dirección", initials: "AL" },
    { id: "u2", name: "Miguel Ramos", role: "Comercial", initials: "MR" },
    { id: "u3", name: "Sara Martín", role: "Operaciones", initials: "SM" },
    { id: "u4", name: "David León", role: "Técnico", initials: "DL" },
  ];

  const seed: Omit<Commitment, "createdAt" | "updatedAt">[] = [
    { id: "k1", title: "Confirmar presupuesto de renovación", description: "Revisar el alcance de 14 habitaciones y confirmar condiciones.", contactId: "c1", assignedUserId: "u2", status: "pending", priority: "high", amount: 4850, dueDate: iso(subDays(today, 2)), nextActionDate: iso(today) },
    { id: "k2", title: "Resolver avería en cámara fría", description: "El equipo pierde rendimiento desde el fin de semana.", contactId: "c9", assignedUserId: "u4", status: "in_progress", priority: "high", amount: 780, dueDate: iso(subDays(today, 1)), nextActionDate: iso(today) },
    { id: "k3", title: "Reclamar factura 2026-041", description: "Factura vencida. Confirmar fecha de transferencia.", contactId: "c5", assignedUserId: "u1", status: "waiting", priority: "high", amount: 1260, dueDate: iso(subDays(today, 5)), nextActionDate: iso(today), waitingSince: iso(subDays(today, 6)) },
    { id: "k4", title: "Llamar por ampliación de la segunda planta", description: "Concretar número de puestos y franjas de uso.", contactId: "c4", assignedUserId: "u2", status: "pending", priority: "medium", amount: 3200, dueDate: iso(today), nextActionDate: iso(today) },
    { id: "k5", title: "Enviar informe de mantenimiento", description: "Adjuntar mediciones y recomendaciones del trimestre.", contactId: "c3", assignedUserId: "u3", status: "in_progress", priority: "medium", amount: 420, dueDate: iso(today), nextActionDate: iso(today) },
    { id: "k6", title: "Confirmar fecha de instalación", description: "Proponer martes o jueves fuera del horario de clases.", contactId: "c6", assignedUserId: "u3", status: "waiting", priority: "medium", amount: 2150, dueDate: iso(today), nextActionDate: iso(addDays(today, 1)), waitingSince: iso(subDays(today, 3)) },
    { id: "k7", title: "Preparar oferta de eficiencia energética", description: "Comparar consumo actual y retorno estimado.", contactId: "c8", assignedUserId: "u2", status: "in_progress", priority: "high", amount: 6900, dueDate: iso(addDays(today, 2)), nextActionDate: iso(addDays(today, 1)) },
    { id: "k8", title: "Pedir autorización de acceso", description: "Confirmar responsable que abrirá el obrador.", contactId: "c7", assignedUserId: "u3", status: "waiting", priority: "medium", amount: 360, dueDate: iso(addDays(today, 3)), nextActionDate: iso(addDays(today, 1)), waitingSince: iso(subDays(today, 2)) },
    { id: "k9", title: "Revisar documentación técnica", description: "Incluir fichas de equipos y plano de implantación.", contactId: "c10", assignedUserId: "u2", status: "pending", priority: "medium", amount: 5400, dueDate: iso(addDays(today, 4)), nextActionDate: iso(addDays(today, 2)) },
    { id: "k10", title: "Programar limpieza de filtros", description: "Coordinar visita antes de apertura al público.", contactId: "c2", assignedUserId: "u4", status: "pending", priority: "low", amount: 190, dueDate: iso(addDays(today, 5)), nextActionDate: iso(addDays(today, 3)) },
    { id: "k11", title: "Validar pedido de repuestos", description: "Confirmar disponibilidad y plazo del compresor.", contactId: "c1", assignedUserId: "u3", status: "in_progress", priority: "medium", amount: 980, dueDate: iso(addDays(today, 6)), nextActionDate: iso(addDays(today, 2)) },
    { id: "k12", title: "Renovar contrato de mantenimiento", description: "Enviar propuesta de servicio anual 2026-2027.", contactId: "c3", assignedUserId: "u1", status: "pending", priority: "high", amount: 3600, dueDate: iso(addDays(today, 7)), nextActionDate: iso(addDays(today, 4)) },
    { id: "k13", title: "Confirmar recepción de factura", description: "Cliente pidió reenvío con referencia de pedido.", contactId: "c2", assignedUserId: "u1", status: "waiting", priority: "low", amount: 640, dueDate: iso(addDays(today, 8)), nextActionDate: iso(addDays(today, 3)), waitingSince: iso(subDays(today, 1)) },
    { id: "k14", title: "Visita técnica para nueva consulta", description: "Medir local y revisar potencia disponible.", contactId: "c10", assignedUserId: "u4", status: "pending", priority: "medium", amount: 0, dueDate: iso(addDays(today, 9)), nextActionDate: iso(addDays(today, 6)) },
    { id: "k15", title: "Cerrar incidencia de condensación", description: "Verificar con el cliente que no ha reaparecido.", contactId: "c4", assignedUserId: "u4", status: "waiting", priority: "medium", amount: 250, dueDate: iso(addDays(today, 1)), nextActionDate: iso(today), waitingSince: iso(subDays(today, 4)) },
    { id: "k16", title: "Enviar propuesta de renovación", description: "Oferta con dos alternativas de equipo.", contactId: "c7", assignedUserId: "u2", status: "completed", priority: "medium", amount: 2750, dueDate: iso(subDays(today, 4)), nextActionDate: iso(subDays(today, 5)), completedAt: iso(subDays(today, 5)) },
    { id: "k17", title: "Sustituir termostato de recepción", description: "Trabajo finalizado y validado por cliente.", contactId: "c1", assignedUserId: "u4", status: "completed", priority: "high", amount: 310, dueDate: iso(subDays(today, 3)), nextActionDate: iso(subDays(today, 3)), completedAt: iso(subDays(today, 3)) },
    { id: "k18", title: "Cobro de mantenimiento mensual", description: "Transferencia recibida y conciliada.", contactId: "c6", assignedUserId: "u1", status: "completed", priority: "medium", amount: 480, dueDate: iso(subDays(today, 2)), nextActionDate: iso(subDays(today, 2)), completedAt: iso(subDays(today, 2)) },
    { id: "k19", title: "Reparar fuga de drenaje", description: "Intervención completada sin sustitución de equipo.", contactId: "c2", assignedUserId: "u4", status: "completed", priority: "high", amount: 390, dueDate: iso(subDays(today, 7)), nextActionDate: iso(subDays(today, 7)), completedAt: iso(subDays(today, 7)) },
    { id: "k20", title: "Enviar certificado de instalación", description: "Documentación entregada por correo.", contactId: "c5", assignedUserId: "u3", status: "completed", priority: "low", amount: 0, dueDate: iso(subDays(today, 8)), nextActionDate: iso(subDays(today, 9)), completedAt: iso(subDays(today, 9)) },
    { id: "k21", title: "Llamada de seguimiento postventa", description: "Cliente satisfecho; posible ampliación en otoño.", contactId: "c8", assignedUserId: "u2", status: "completed", priority: "low", amount: 0, dueDate: iso(subDays(today, 1)), nextActionDate: iso(subDays(today, 1)), completedAt: iso(subDays(today, 1)) },
    { id: "k22", title: "Actualizar inventario de unidades", description: "Contabilizar equipos disponibles para julio.", contactId: "c3", assignedUserId: "u3", status: "pending", priority: "low", amount: 0, dueDate: iso(addDays(today, 12)), nextActionDate: iso(addDays(today, 7)) },
    { id: "k23", title: "Revisar propuesta de financiación", description: "Confirmar cuota y documentación necesaria.", contactId: "c9", assignedUserId: "u1", status: "waiting", priority: "medium", amount: 4200, dueDate: iso(addDays(today, 5)), nextActionDate: iso(addDays(today, 2)), waitingSince: iso(subDays(today, 2)) },
    { id: "k24", title: "Preparar campaña de mantenimiento de verano", description: "Seleccionar clientes y fechas prioritarias.", contactId: "c5", assignedUserId: "u2", status: "in_progress", priority: "medium", amount: 1800, dueDate: iso(addDays(today, 10)), nextActionDate: iso(addDays(today, 5)) },
  ];

  const commitments = seed.map((item, index) => ({
    ...item,
    createdAt: iso(subDays(today, 14 - (index % 9))),
    updatedAt: item.completedAt ?? iso(subDays(today, index % 4)),
  }));

  const activities: Activity[] = [
    { id: "a1", commitmentId: "k2", text: "David inició la intervención técnica", createdAt: iso(subDays(today, 0)) },
    { id: "a2", commitmentId: "k5", text: "Sara adjuntó las mediciones del trimestre", createdAt: iso(subDays(today, 0)) },
    { id: "a3", commitmentId: "k3", text: "Ana solicitó confirmación de pago", createdAt: iso(subDays(today, 1)) },
    { id: "a4", commitmentId: "k21", text: "Miguel completó el seguimiento postventa", createdAt: iso(subDays(today, 1)) },
    { id: "a5", commitmentId: "k17", text: "David completó la sustitución del termostato", createdAt: iso(subDays(today, 3)) },
    { id: "a6", commitmentId: "k1", text: "Miguel actualizó el importe del presupuesto", createdAt: iso(subDays(today, 2)) },
  ];

  return { contacts, members, commitments, activities };
}

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  CalendarClock,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  GripVertical,
  LayoutDashboard,
  ListTodo,
  Mail,
  Menu,
  MoreHorizontal,
  Phone,
  Plus,
  RefreshCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  differenceInCalendarDays,
  format,
  isBefore,
  isSameDay,
  parseISO,
  startOfDay,
  subDays,
} from "date-fns";
import { es } from "date-fns/locale";
import { useForm } from "react-hook-form";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { z } from "zod";
import { createDemoData } from "@/lib/demo";
import type {
  Activity,
  AppData,
  Commitment,
  CommitmentStatus,
  Contact,
  Priority,
  TeamMember,
} from "@/lib/types";

const STORAGE_KEY = "nexo-demo-v1";
const TOUR_KEY = "nexo-tour-done";

const statusMeta: Record<CommitmentStatus, { label: string; tone: string }> = {
  pending: { label: "Pendiente", tone: "neutral" },
  in_progress: { label: "En curso", tone: "blue" },
  waiting: { label: "Esperando respuesta", tone: "amber" },
  completed: { label: "Completado", tone: "green" },
  cancelled: { label: "Cancelado", tone: "muted" },
};

const priorityMeta: Record<Priority, { label: string; className: string }> = {
  low: { label: "Baja", className: "priority-low" },
  medium: { label: "Media", className: "priority-medium" },
  high: { label: "Alta", className: "priority-high" },
};

const navItems = [
  { id: "today", label: "Hoy", icon: LayoutDashboard },
  { id: "board", label: "Tablero", icon: ListTodo },
  { id: "contacts", label: "Contactos", icon: Users },
  { id: "metrics", label: "Métricas", icon: BarChart3 },
] as const;

type ViewId = (typeof navItems)[number]["id"];

const commitmentSchema = z.object({
  title: z.string().min(3, "Escribe un título más concreto"),
  description: z.string().max(300).optional(),
  contactId: z.string().min(1, "Selecciona un contacto"),
  assignedUserId: z.string().min(1, "Selecciona un responsable"),
  priority: z.enum(["low", "medium", "high"]),
  amount: z.number().min(0),
  dueDate: z.string().min(1, "Indica una fecha límite"),
  nextActionDate: z.string().min(1, "Indica la siguiente acción"),
});

type CommitmentForm = z.infer<typeof commitmentSchema>;

function currency(value: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function shortDate(date: string) {
  return format(parseISO(date), "d MMM", { locale: es });
}

function getRiskReason(commitment: Commitment) {
  if (["completed", "cancelled"].includes(commitment.status)) return null;
  const today = startOfDay(new Date());
  const due = startOfDay(parseISO(commitment.dueDate));
  if (isBefore(due, today)) return `Vencido hace ${Math.abs(differenceInCalendarDays(due, today))} días`;
  if (!commitment.nextActionDate) return "No tiene siguiente acción";
  if (
    commitment.status === "waiting" &&
    commitment.waitingSince &&
    differenceInCalendarDays(today, parseISO(commitment.waitingSince)) >= 4
  ) {
    return "Esperando respuesta demasiado tiempo";
  }
  if (
    commitment.priority === "high" &&
    differenceInCalendarDays(due, today) <= 2
  ) {
    return "Prioridad alta y vencimiento próximo";
  }
  if (isBefore(parseISO(commitment.updatedAt), subDays(today, 5))) {
    return "Sin actividad reciente";
  }
  return null;
}

function Avatar({ member }: { member?: TeamMember }) {
  return <span className="avatar" title={member?.name}>{member?.initials ?? "—"}</span>;
}

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  danger,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: typeof AlertTriangle;
  danger?: boolean;
}) {
  return (
    <article className={`stat-card ${danger ? "stat-danger" : ""}`}>
      <div className="stat-icon"><Icon size={19} /></div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{detail}</span>
      </div>
    </article>
  );
}

function CommitmentRow({
  commitment,
  contact,
  member,
  onComplete,
  onEdit,
}: {
  commitment: Commitment;
  contact?: Contact;
  member?: TeamMember;
  onComplete: () => void;
  onEdit: () => void;
}) {
  const risk = getRiskReason(commitment);
  return (
    <div className="commitment-row">
      <button className="complete-button" onClick={onComplete} aria-label="Completar compromiso">
        <Check size={16} />
      </button>
      <button className="row-main" onClick={onEdit}>
        <span className="row-title-line">
          <strong>{commitment.title}</strong>
          <span className={`priority-dot ${priorityMeta[commitment.priority].className}`} />
        </span>
        <span className="row-secondary">{contact?.company} · {shortDate(commitment.dueDate)}</span>
        {risk && <span className="risk-label"><AlertTriangle size={13} />{risk}</span>}
      </button>
      <div className="row-tail">
        {commitment.amount > 0 && <strong>{currency(commitment.amount)}</strong>}
        <Avatar member={member} />
        <ChevronRight size={17} />
      </div>
    </div>
  );
}

function SortableCard({
  commitment,
  contact,
  member,
  onEdit,
}: {
  commitment: Commitment;
  contact?: Contact;
  member?: TeamMember;
  onEdit: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: commitment.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const risk = getRiskReason(commitment);

  return (
    <article ref={setNodeRef} style={style} className={`kanban-card ${isDragging ? "dragging" : ""}`}>
      <div className="kanban-card-head">
        <span className={`priority-tag ${priorityMeta[commitment.priority].className}`}>{priorityMeta[commitment.priority].label}</span>
        <button className="drag-handle" {...attributes} {...listeners} aria-label="Mover tarjeta"><GripVertical size={17} /></button>
      </div>
      <button className="kanban-content" onClick={onEdit}>
        <strong>{commitment.title}</strong>
        <span>{contact?.company}</span>
      </button>
      {risk && <div className="kanban-risk"><AlertTriangle size={13} />{risk}</div>}
      <div className="kanban-footer">
        <span><CalendarClock size={14} />{shortDate(commitment.dueDate)}</span>
        <div>
          {commitment.amount > 0 && <b>{currency(commitment.amount)}</b>}
          <Avatar member={member} />
        </div>
      </div>
    </article>
  );
}

function KanbanColumn({
  status,
  commitments,
  contacts,
  members,
  onEdit,
}: {
  status: CommitmentStatus;
  commitments: Commitment[];
  contacts: Contact[];
  members: TeamMember[];
  onEdit: (commitment: Commitment) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section ref={setNodeRef} className={`kanban-column ${isOver ? "column-over" : ""}`}>
      <header>
        <div><span className={`column-dot status-${statusMeta[status].tone}`} /> <strong>{statusMeta[status].label}</strong></div>
        <span>{commitments.length}</span>
      </header>
      <SortableContext items={commitments.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        <div className="kanban-stack">
          {commitments.map((commitment) => (
            <SortableCard
              key={commitment.id}
              commitment={commitment}
              contact={contacts.find((c) => c.id === commitment.contactId)}
              member={members.find((m) => m.id === commitment.assignedUserId)}
              onEdit={() => onEdit(commitment)}
            />
          ))}
          {commitments.length === 0 && <div className="empty-column">Suelta aquí una tarjeta</div>}
        </div>
      </SortableContext>
    </section>
  );
}

function Modal({
  data,
  editing,
  onClose,
  onSave,
  onDelete,
}: {
  data: AppData;
  editing: Commitment | null;
  onClose: () => void;
  onSave: (values: CommitmentForm) => void;
  onDelete?: () => void;
}) {
  const today = format(new Date(), "yyyy-MM-dd");
  const { register, handleSubmit, formState: { errors } } = useForm<CommitmentForm>({
    resolver: zodResolver(commitmentSchema),
    defaultValues: editing
      ? {
          title: editing.title,
          description: editing.description,
          contactId: editing.contactId,
          assignedUserId: editing.assignedUserId,
          priority: editing.priority,
          amount: editing.amount,
          dueDate: format(parseISO(editing.dueDate), "yyyy-MM-dd"),
          nextActionDate: format(parseISO(editing.nextActionDate), "yyyy-MM-dd"),
        }
      : {
          title: "",
          description: "",
          contactId: data.contacts[0]?.id ?? "",
          assignedUserId: data.members[0]?.id ?? "",
          priority: "medium",
          amount: 0,
          dueDate: today,
          nextActionDate: today,
        },
  });

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
        <header>
          <div>
            <span className="eyebrow">Compromiso</span>
            <h2>{editing ? "Editar seguimiento" : "Nuevo seguimiento"}</h2>
          </div>
          <button className="icon-button" onClick={onClose}><X size={20} /></button>
        </header>
        <form onSubmit={handleSubmit(onSave)}>
          <label className="field full">
            <span>Título</span>
            <input {...register("title")} placeholder="Ej. Confirmar presupuesto con el cliente" autoFocus />
            {errors.title && <em>{errors.title.message}</em>}
          </label>
          <label className="field full">
            <span>Notas</span>
            <textarea {...register("description")} placeholder="Contexto necesario para ejecutar la siguiente acción" rows={3} />
          </label>
          <label className="field">
            <span>Cliente</span>
            <select {...register("contactId")}>
              {data.contacts.map((contact) => <option key={contact.id} value={contact.id}>{contact.company}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Responsable</span>
            <select {...register("assignedUserId")}>
              {data.members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Prioridad</span>
            <select {...register("priority")}>
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
            </select>
          </label>
          <label className="field">
            <span>Importe asociado</span>
            <div className="money-input"><input {...register("amount", { valueAsNumber: true })} type="number" min="0" step="10" /><span>€</span></div>
          </label>
          <label className="field">
            <span>Fecha límite</span>
            <input {...register("dueDate")} type="date" />
            {errors.dueDate && <em>{errors.dueDate.message}</em>}
          </label>
          <label className="field">
            <span>Siguiente acción</span>
            <input {...register("nextActionDate")} type="date" />
          </label>
          <footer>
            {editing && onDelete ? <button type="button" className="button danger-button" onClick={onDelete}>Eliminar</button> : <span />}
            <div>
              <button type="button" className="button secondary-button" onClick={onClose}>Cancelar</button>
              <button className="button primary-button" type="submit">{editing ? "Guardar cambios" : "Crear compromiso"}</button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}

function Tour({ onClose }: { onClose: () => void }) {
  return (
    <div className="tour-card">
      <div className="tour-icon"><Sparkles size={20} /></div>
      <div>
        <span className="eyebrow">Bienvenido a la demo</span>
        <h3>Tres pasos para recuperar el control</h3>
        <ol>
          <li><b>1</b><span><strong>Revisa lo urgente</strong>Empieza por los compromisos en riesgo.</span></li>
          <li><b>2</b><span><strong>Registra el siguiente paso</strong>Nada queda dependiendo de la memoria.</span></li>
          <li><b>3</b><span><strong>Controla el dinero</strong>Detecta valor bloqueado antes de perderlo.</span></li>
        </ol>
        <button className="button primary-button" onClick={onClose}>Entendido, entrar en NEXO <ArrowRight size={16} /></button>
      </div>
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState<AppData | null>(null);
  const [view, setView] = useState<ViewId>("today");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Commitment | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [tourOpen, setTourOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try { setData(JSON.parse(stored) as AppData); }
        catch { setData(createDemoData()); }
      } else {
        setData(createDemoData());
      }
      setTourOpen(window.localStorage.getItem(TOUR_KEY) !== "true");
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (data) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const metrics = useMemo(() => {
    if (!data) return null;
    const today = startOfDay(new Date());
    const active = data.commitments.filter((c) => !["completed", "cancelled"].includes(c.status));
    const overdue = active.filter((c) => isBefore(startOfDay(parseISO(c.dueDate)), today));
    const dueToday = active.filter((c) => isSameDay(parseISO(c.dueDate), today));
    const waiting = active.filter((c) => c.status === "waiting");
    const atRisk = active.filter((c) => getRiskReason(c));
    const completed = data.commitments.filter((c) => c.status === "completed");
    const completedOnTime = completed.filter((c) => c.completedAt && !isBefore(parseISO(c.dueDate), parseISO(c.completedAt))).length;
    return {
      active,
      overdue,
      dueToday,
      waiting,
      atRisk,
      riskAmount: atRisk.reduce((sum, c) => sum + c.amount, 0),
      completed,
      completedAmount: completed.reduce((sum, c) => sum + c.amount, 0),
      onTimeRate: completed.length ? Math.round((completedOnTime / completed.length) * 100) : 0,
    };
  }, [data]);

  if (!data || !metrics) {
    return <div className="loading-screen"><div className="loading-mark">N</div><span>Cargando el centro de control…</span></div>;
  }

  const contactFor = (id: string) => data.contacts.find((c) => c.id === id);
  const memberFor = (id: string) => data.members.find((m) => m.id === id);

  const updateCommitment = (id: string, patch: Partial<Commitment>, activityText: string) => {
    const now = new Date().toISOString();
    setData((current) => current ? {
      ...current,
      commitments: current.commitments.map((item) => item.id === id ? { ...item, ...patch, updatedAt: now } : item),
      activities: [{ id: crypto.randomUUID(), commitmentId: id, text: activityText, createdAt: now }, ...current.activities].slice(0, 30),
    } : current);
  };

  const completeCommitment = (commitment: Commitment) => {
    updateCommitment(commitment.id, { status: "completed", completedAt: new Date().toISOString() }, `${memberFor(commitment.assignedUserId)?.name ?? "El equipo"} completó “${commitment.title}”`);
    setToast("Compromiso completado. Las métricas ya están actualizadas.");
  };

  const saveCommitment = (values: CommitmentForm) => {
    const now = new Date().toISOString();
    if (editing) {
      updateCommitment(editing.id, {
        ...values,
        description: values.description ?? "",
        dueDate: new Date(`${values.dueDate}T12:00:00`).toISOString(),
        nextActionDate: new Date(`${values.nextActionDate}T12:00:00`).toISOString(),
      }, `Se actualizó “${values.title}”`);
      setToast("Cambios guardados correctamente.");
    } else {
      const commitment: Commitment = {
        id: crypto.randomUUID(),
        ...values,
        description: values.description ?? "",
        status: "pending",
        dueDate: new Date(`${values.dueDate}T12:00:00`).toISOString(),
        nextActionDate: new Date(`${values.nextActionDate}T12:00:00`).toISOString(),
        createdAt: now,
        updatedAt: now,
      };
      const activity: Activity = { id: crypto.randomUUID(), commitmentId: commitment.id, text: `Se creó “${commitment.title}”`, createdAt: now };
      setData((current) => current ? { ...current, commitments: [commitment, ...current.commitments], activities: [activity, ...current.activities] } : current);
      setToast("Compromiso creado. Ya aparece en el centro de control.");
    }
    setModalOpen(false);
    setEditing(null);
  };

  const deleteEditing = () => {
    if (!editing || !window.confirm("¿Eliminar este compromiso? Esta acción no se puede deshacer.")) return;
    setData((current) => current ? {
      ...current,
      commitments: current.commitments.filter((c) => c.id !== editing.id),
      activities: current.activities.filter((a) => a.commitmentId !== editing.id),
    } : current);
    setEditing(null);
    setModalOpen(false);
    setToast("Compromiso eliminado.");
  };

  const restoreDemo = () => {
    if (!window.confirm("Se borrarán los cambios de esta demo y volverán los datos iniciales. ¿Continuar?")) return;
    setData(createDemoData());
    setToast("Datos de demostración restaurados.");
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over) return;
    const commitment = data.commitments.find((c) => c.id === active.id);
    if (!commitment) return;
    const overCommitment = data.commitments.find((c) => c.id === over.id);
    const destination = (Object.keys(statusMeta).includes(String(over.id)) ? over.id : overCommitment?.status) as CommitmentStatus | undefined;
    if (!destination || destination === commitment.status) return;
    updateCommitment(commitment.id, {
      status: destination,
      waitingSince: destination === "waiting" ? new Date().toISOString() : commitment.waitingSince,
      completedAt: destination === "completed" ? new Date().toISOString() : undefined,
    }, `“${commitment.title}” pasó a ${statusMeta[destination].label.toLowerCase()}`);
    setToast(`Movido a ${statusMeta[destination].label}.`);
  };

  const filtered = data.commitments.filter((commitment) => {
    const contact = contactFor(commitment.contactId);
    const haystack = `${commitment.title} ${contact?.name} ${contact?.company}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  const openNew = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (commitment: Commitment) => { setEditing(commitment); setModalOpen(true); };
  const currentLabel = navItems.find((item) => item.id === view)?.label;

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "mobile-open" : ""}`}>
        <div className="brand"><span>N</span><div><strong>NEXO</strong><small>ClimaSur Servicios</small></div></div>
        <button className="mobile-close icon-button" onClick={() => setMobileMenu(false)}><X size={19} /></button>
        <nav>
          <span className="nav-caption">CENTRO DE CONTROL</span>
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} className={view === id ? "active" : ""} onClick={() => { setView(id); setMobileMenu(false); }}>
              <Icon size={18} />{label}
              {id === "today" && metrics.atRisk.length > 0 && <b>{metrics.atRisk.length}</b>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="demo-badge"><ShieldCheck size={16} /><div><strong>Modo demostración</strong><span>Datos guardados en este navegador</span></div></div>
          <button onClick={restoreDemo}><RefreshCcw size={16} />Restaurar datos</button>
          <div className="profile"><Avatar member={data.members[0]} /><div><strong>{data.members[0].name}</strong><span>{data.members[0].role}</span></div><MoreHorizontal size={17} /></div>
        </div>
      </aside>

      {mobileMenu && <button className="mobile-overlay" onClick={() => setMobileMenu(false)} aria-label="Cerrar menú" />}

      <section className="workspace">
        <header className="topbar">
          <div className="title-area">
            <button className="mobile-menu icon-button" onClick={() => setMobileMenu(true)}><Menu size={20} /></button>
            <div><span className="eyebrow">Miércoles · Operaciones</span><h1>{currentLabel}</h1></div>
          </div>
          <div className="topbar-actions">
            <label className="search-box"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar cliente o compromiso" /></label>
            <button className="button primary-button" onClick={openNew}><Plus size={17} />Nuevo compromiso</button>
          </div>
        </header>

        <div className="content-area">
          {view === "today" && (
            <>
              <section className="hero-strip">
                <div>
                  <span className="eyebrow">SITUACIÓN DE HOY</span>
                  <h2>{metrics.overdue.length} compromisos vencidos y {currency(metrics.riskAmount)} en riesgo</h2>
                  <p>Prioriza las acciones que pueden bloquear ingresos o deteriorar la relación con el cliente.</p>
                </div>
                <button className="button secondary-button" onClick={() => setView("board")}>Abrir tablero <ArrowRight size={16} /></button>
              </section>

              <section className="stats-grid">
                <StatCard label="Vencidos" value={metrics.overdue.length} detail="Requieren una decisión" icon={AlertTriangle} danger />
                <StatCard label="Para hoy" value={metrics.dueToday.length} detail="Siguientes acciones" icon={Clock3} />
                <StatCard label="Esperando" value={metrics.waiting.length} detail="Respuestas de terceros" icon={Mail} />
                <StatCard label="Dinero en riesgo" value={currency(metrics.riskAmount)} detail="Importe activo comprometido" icon={CircleDollarSign} danger />
              </section>

              <div className="dashboard-grid">
                <section className="panel urgent-panel">
                  <header className="panel-header"><div><span className="eyebrow">PRIORIDAD</span><h3>Requiere atención</h3></div><button onClick={() => setView("board")}>Ver todo <ChevronRight size={16} /></button></header>
                  <div className="rows-list">
                    {metrics.atRisk.slice(0, 6).map((commitment) => (
                      <CommitmentRow key={commitment.id} commitment={commitment} contact={contactFor(commitment.contactId)} member={memberFor(commitment.assignedUserId)} onComplete={() => completeCommitment(commitment)} onEdit={() => openEdit(commitment)} />
                    ))}
                  </div>
                </section>

                <section className="panel activity-panel">
                  <header className="panel-header"><div><span className="eyebrow">EQUIPO</span><h3>Actividad reciente</h3></div></header>
                  <div className="activity-list">
                    {data.activities.slice(0, 6).map((activity) => {
                      const commitment = data.commitments.find((c) => c.id === activity.commitmentId);
                      const member = commitment ? memberFor(commitment.assignedUserId) : undefined;
                      return <div key={activity.id} className="activity-item"><Avatar member={member} /><div><p>{activity.text}</p><span>{format(parseISO(activity.createdAt), "d MMM · HH:mm", { locale: es })}</span></div></div>;
                    })}
                  </div>
                </section>
              </div>

              <section className="panel next-panel">
                <header className="panel-header"><div><span className="eyebrow">PRÓXIMOS 7 DÍAS</span><h3>Lo que viene después</h3></div></header>
                <div className="next-grid">
                  {metrics.active.filter((c) => {
                    const distance = differenceInCalendarDays(parseISO(c.dueDate), new Date());
                    return distance >= 0 && distance <= 7;
                  }).slice(0, 4).map((commitment) => (
                    <button key={commitment.id} className="next-card" onClick={() => openEdit(commitment)}>
                      <span className="next-date"><b>{format(parseISO(commitment.dueDate), "d")}</b>{format(parseISO(commitment.dueDate), "MMM", { locale: es })}</span>
                      <span><strong>{commitment.title}</strong><small>{contactFor(commitment.contactId)?.company}</small></span>
                      <Avatar member={memberFor(commitment.assignedUserId)} />
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {view === "board" && (
            <section className="board-view">
              <div className="view-heading"><div><span className="eyebrow">FLUJO OPERATIVO</span><h2>Tablero de compromisos</h2><p>Arrastra una tarjeta para cambiar su estado y actualizar toda la aplicación.</p></div><div className="board-summary"><b>{metrics.active.length}</b><span>abiertos</span><b>{currency(metrics.riskAmount)}</b><span>en riesgo</span></div></div>
              <DndContext sensors={sensors} onDragEnd={onDragEnd}>
                <div className="kanban-board">
                  {(["pending", "in_progress", "waiting", "completed"] as CommitmentStatus[]).map((status) => (
                    <KanbanColumn key={status} status={status} commitments={filtered.filter((c) => c.status === status)} contacts={data.contacts} members={data.members} onEdit={openEdit} />
                  ))}
                </div>
              </DndContext>
            </section>
          )}

          {view === "contacts" && (
            <section>
              <div className="view-heading"><div><span className="eyebrow">CARTERA</span><h2>Clientes y contactos</h2><p>Una vista útil de la relación, no una agenda de teléfonos.</p></div><div className="board-summary"><b>{data.contacts.length}</b><span>clientes activos</span></div></div>
              <div className="contacts-grid">
                {data.contacts.filter((contact) => `${contact.name} ${contact.company}`.toLowerCase().includes(query.toLowerCase())).map((contact) => {
                  const related = data.commitments.filter((c) => c.contactId === contact.id);
                  const open = related.filter((c) => !["completed", "cancelled"].includes(c.status));
                  const amount = open.reduce((sum, c) => sum + c.amount, 0);
                  return (
                    <article className="contact-card" key={contact.id}>
                      <header><div className="company-mark">{contact.company.slice(0, 2).toUpperCase()}</div><button className="icon-button"><MoreHorizontal size={18} /></button></header>
                      <h3>{contact.company}</h3><p className="contact-person">{contact.name}</p>
                      <div className="contact-lines"><span><Mail size={15} />{contact.email}</span><span><Phone size={15} />{contact.phone}</span></div>
                      <p className="contact-notes">{contact.notes}</p>
                      <footer><span><b>{open.length}</b> abiertos</span><span><b>{currency(amount)}</b> relacionados</span></footer>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {view === "metrics" && (
            <section>
              <div className="view-heading"><div><span className="eyebrow">RENDIMIENTO</span><h2>Métricas que sirven para decidir</h2><p>Solo indicadores accionables, calculados con los datos reales de la demo.</p></div></div>
              <section className="stats-grid metrics-stats">
                <StatCard label="Completados" value={metrics.completed.length} detail="Durante el periodo" icon={Check} />
                <StatCard label="A tiempo" value={`${metrics.onTimeRate}%`} detail="Compromisos finalizados" icon={ShieldCheck} />
                <StatCard label="Valor completado" value={currency(metrics.completedAmount)} detail="Importe cerrado" icon={CircleDollarSign} />
                <StatCard label="Valor en riesgo" value={currency(metrics.riskAmount)} detail="Necesita seguimiento" icon={AlertTriangle} danger />
              </section>
              <div className="metrics-grid">
                <section className="panel chart-panel">
                  <header className="panel-header"><div><span className="eyebrow">DISTRIBUCIÓN</span><h3>Compromisos por estado</h3></div></header>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height={270}>
                      <PieChart>
                        <Pie data={(["pending", "in_progress", "waiting", "completed"] as CommitmentStatus[]).map((status) => ({ name: statusMeta[status].label, value: data.commitments.filter((c) => c.status === status).length }))} dataKey="value" nameKey="name" innerRadius={70} outerRadius={100} paddingAngle={3}>
                          {["#5c6f69", "#2563eb", "#d97706", "#178653"].map((fill) => <Cell key={fill} fill={fill} />)}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value} compromisos`, "Total"]} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="chart-center"><b>{data.commitments.length}</b><span>totales</span></div>
                  </div>
                  <div className="chart-legend">
                    {(["pending", "in_progress", "waiting", "completed"] as CommitmentStatus[]).map((status, index) => <span key={status}><i style={{ background: ["#5c6f69", "#2563eb", "#d97706", "#178653"][index] }} />{statusMeta[status].label}<b>{data.commitments.filter((c) => c.status === status).length}</b></span>)}
                  </div>
                </section>
                <section className="panel health-panel">
                  <header className="panel-header"><div><span className="eyebrow">SALUD OPERATIVA</span><h3>Lectura ejecutiva</h3></div></header>
                  <div className="health-score"><div><strong>{Math.max(35, 100 - metrics.atRisk.length * 7)}</strong><span>/100</span></div><p>La operación está bajo control, pero hay compromisos que requieren intervención inmediata.</p></div>
                  <div className="health-lines">
                    <div><span><AlertTriangle size={16} />Vencidos</span><b>{metrics.overdue.length}</b></div>
                    <div><span><Clock3 size={16} />Esperando respuesta</span><b>{metrics.waiting.length}</b></div>
                    <div><span><Check size={16} />Completados a tiempo</span><b>{metrics.onTimeRate}%</b></div>
                    <div><span><BriefcaseBusiness size={16} />Cartera activa</span><b>{currency(metrics.active.reduce((sum, c) => sum + c.amount, 0))}</b></div>
                  </div>
                </section>
              </div>
            </section>
          )}
        </div>
      </section>

      {modalOpen && <Modal data={data} editing={editing} onClose={() => { setModalOpen(false); setEditing(null); }} onSave={saveCommitment} onDelete={editing ? deleteEditing : undefined} />}
      {tourOpen && <Tour onClose={() => { window.localStorage.setItem(TOUR_KEY, "true"); setTourOpen(false); }} />}
      {toast && <div className="toast"><Check size={17} />{toast}</div>}
    </main>
  );
}

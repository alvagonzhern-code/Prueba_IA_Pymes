# NEXO · Centro de control para pymes

NEXO es una demostración funcional de un centro de control de compromisos para pequeñas empresas. Está pensada para mostrar, en pocos minutos, cómo una pyme puede controlar presupuestos, cobros, incidencias, entregas y seguimientos sin depender de hojas de cálculo dispersas.

## Funcionalidades

- Panel “Hoy” con compromisos vencidos, acciones del día, esperas y dinero en riesgo.
- Tablero Kanban con cambio de estado mediante arrastrar y soltar.
- Alta, edición, finalización y eliminación de compromisos.
- Fichas de clientes con actividad e importe asociado.
- Métricas calculadas a partir de los datos reales de la aplicación.
- Reglas de riesgo explicables, sin puntuaciones opacas.
- Persistencia local en el navegador.
- Restauración de los datos de demostración.
- Diseño responsive para escritorio y móvil.

## Empresa de demostración

La aplicación incluye datos relativos al día actual para **ClimaSur Servicios**, una pyme de instalaciones y mantenimiento. Las fechas se regeneran al restaurar la demo para que nunca quede obsoleta.

## Desarrollo local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

## Comprobaciones

```bash
npm run lint
npm run typecheck
npm run build
```

## Despliegue en Vercel

1. Importa este repositorio desde Vercel.
2. Mantén la configuración detectada para Next.js.
3. No es necesario configurar variables de entorno.
4. Pulsa **Deploy**.

## Persistencia

Esta primera versión utiliza `localStorage` para eliminar dependencias externas durante una presentación en directo. Los datos se almacenan bajo la clave `nexo-demo-v1`.

La lógica de datos está concentrada en los tipos y las operaciones de estado de la aplicación. Una evolución posterior puede sustituir el almacenamiento local por Supabase y añadir autenticación por espacio de trabajo.

## Stack

- Next.js App Router
- React y TypeScript
- Tailwind CSS
- dnd-kit
- Recharts
- React Hook Form y Zod
- date-fns
- Lucide Icons

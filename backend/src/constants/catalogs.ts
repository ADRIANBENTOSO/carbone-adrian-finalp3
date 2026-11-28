/**
 * Catálogos y valores fijos del sistema.
 * Se usan para validar (enums de Mongoose y Zod) y se exponen al frontend en GET /api/catalogs
 * para cargar los selects. Para agregar un rubro o interés nuevo: sumalo a la lista y listo.
 */

/**
 * Roles del sistema:
 *  - admin: tiene todos los permisos de organizador y además es el ÚNICO que asigna roles.
 *  - organizer: crea y gestiona eventos (solo lo puede designar el admin).
 *  - participant: el único rol con el que una persona puede registrarse.
 */
export const USER_ROLES = ['admin', 'organizer', 'participant'] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Roles que el admin puede asignar desde el módulo de roles (nunca se asigna "admin"). */
export const ASSIGNABLE_ROLES = ['organizer', 'participant'] as const;
export type AssignableRole = (typeof ASSIGNABLE_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  organizer: 'Organizador',
  participant: 'Participante',
};

export const ROLE_LABELS_PLURAL: Record<UserRole, string> = {
  admin: 'administradores',
  organizer: 'organizadores',
  participant: 'participantes',
};

export const EVENT_TYPES = ['talk', 'fair', 'business_round'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  talk: 'Charla',
  fair: 'Feria',
  business_round: 'Ronda de negocios',
};

export const EVENT_STATUSES = ['draft', 'published', 'cancelled', 'finished'] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  draft: 'Borrador',
  published: 'Publicado',
  cancelled: 'Cancelado',
  finished: 'Finalizado',
};

export const REGISTRATION_STATUSES = ['confirmed', 'cancelled'] as const;
export type RegistrationStatus = (typeof REGISTRATION_STATUSES)[number];

export const CONNECTION_STATUSES = ['pending', 'accepted', 'rejected'] as const;
export type ConnectionStatus = (typeof CONNECTION_STATUSES)[number];

/** Rubros (industria) de las empresas. */
export const INDUSTRIES = [
  'Tecnología',
  'Finanzas',
  'Salud',
  'Educación',
  'Retail',
  'Manufactura',
  'Agro',
  'Logística',
  'Marketing',
  'Legal',
  'Turismo',
  'Energía',
  'Construcción',
  'Consultoría',
  'Gastronomía',
  'Medios y Comunicación',
] as const;
export type Industry = (typeof INDUSTRIES)[number];

/** Intereses profesionales (se usan para las sugerencias de networking). */
export const INTERESTS = [
  'IA',
  'Ventas B2B',
  'Inversión',
  'Exportación',
  'Startups',
  'Marketing digital',
  'Sustentabilidad',
  'RRHH',
  'E-commerce',
  'Ciberseguridad',
  'Fintech',
  'Innovación',
  'Liderazgo',
  'Transformación digital',
  'Logística y supply chain',
  'Emprendimiento',
] as const;
export type Interest = (typeof INTERESTS)[number];

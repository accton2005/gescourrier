export interface Role {
  id: number;
  nom: string;
}

export interface User {
  id: number;
  username: string;
  nom_complet: string;
  role_id: number;
  role_nom?: string;
  department_id: number;
  department_nom?: string;
}

export interface Department {
  id: number;
  nom: string;
  code: string;
  chef_id?: number;
  chef_nom?: string;
  description?: string;
}

export interface CourrierType {
  id: number;
  nom: string;
}

export interface CourrierStatut {
  id: number;
  nom: string;
  couleur: string;
  is_default: boolean;
}

export interface Priorite {
  id: number;
  nom: string;
  couleur: string;
  delai_traitement: number;
}

export interface CourrierEntrant {
  id: number;
  numero_enregistrement: string;
  date_reception: string;
  expediteur: string;
  objet: string;
  reference: string;
  priorite: string;
  department_id: number;
  department_nom?: string;
  assigned_to: number;
  assigned_nom?: string;
  statut: string;
  emplacement_physique: string;
  document_path: string;
  notes: string;
  created_at: string;
}

export interface CourrierSortant {
  id: number;
  numero_courrier: string;
  date_emission: string;
  destinataire: string;
  objet: string;
  reference: string;
  department_id: number;
  department_nom?: string;
  courrier_entrant_id?: number;
  statut: string;
  document_path: string;
  created_at: string;
}

export interface AppSettings {
  id?: number;
  nom_administration: string;
  logo_path: string | null;
  favicon_path: string | null;
  adresse: string;
  telephone: string;
  email_contact: string;
  website: string;
  langue: string;
  timezone: string;
  date_format: string;
  welcome_message: string;
  couleur_primaire: string;
  couleur_secondaire: string;
  mode_sombre: boolean;
  footer_text: string;
  show_logo_login: boolean;
  show_logo_dashboard: boolean;
  show_logo_pdf: boolean;
  ce_prefix: string;
  cs_prefix: string;
  ce_initial: number;
  cs_initial: number;
  ce_reset_annual: boolean;
  cs_reset_annual: boolean;
  ce_auto_counter: boolean;
  cs_auto_counter: boolean;
  archive_path: string;
  archive_auto: boolean;
  archive_delay: number;
  archive_external: string;
  archive_compression: boolean;
  scan_enabled: boolean;
  scan_source: string;
  scan_dpi: number;
  scan_format: string;
  scan_compression: boolean;
  scan_multipage: boolean;
  session_timeout: number;
  password_policy: string;
  max_login_attempts: number;
  tfa_enabled: boolean;
  notify_email: boolean;
  notify_internal: boolean;
  notify_urgent: boolean;
  notify_delay: boolean;
  backup_db_auto: boolean;
  backup_doc_auto: boolean;
  backup_frequency: string;
}

export interface DashboardStats {
  incoming: number;
  outgoing: number;
  processing: number;
  archived: number;
}

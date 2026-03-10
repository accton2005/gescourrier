export interface User {
  id: number;
  username: string;
  nom_complet: string;
  role_id: number;
  department_id: number;
}

export interface Department {
  id: number;
  nom: string;
  code: string;
}

export interface CourrierEntrant {
  id: number;
  numero_enregistrement: string;
  date_reception: string;
  expediteur: string;
  objet: string;
  reference: string;
  priorite: 'Basse' | 'Moyenne' | 'Haute' | 'Urgente';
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

export interface AppSettings {
  nom_administration: string;
  logo_path: string;
  couleur_primaire: string;
  couleur_secondaire: string;
}

export interface DashboardStats {
  incoming: number;
  outgoing: number;
  processing: number;
  archived: number;
}

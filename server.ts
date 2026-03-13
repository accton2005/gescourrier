import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db = new Database("gesco.db");
const upload = multer({ dest: "uploads/" });

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL UNIQUE,
    code TEXT UNIQUE,
    chef_id INTEGER,
    description TEXT,
    FOREIGN KEY (chef_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS courrier_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS courrier_statuts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL UNIQUE,
    couleur TEXT DEFAULT '#64748b',
    is_default INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS priorites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL UNIQUE,
    couleur TEXT DEFAULT '#64748b',
    delai_traitement INTEGER DEFAULT 48 -- in hours
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    nom_complet TEXT NOT NULL,
    role_id INTEGER,
    department_id INTEGER,
    FOREIGN KEY (role_id) REFERENCES roles(id),
    FOREIGN KEY (department_id) REFERENCES departments(id)
  );

  CREATE TABLE IF NOT EXISTS courrier_entrant (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero_enregistrement TEXT UNIQUE,
    date_reception DATE DEFAULT CURRENT_DATE,
    expediteur TEXT,
    objet TEXT,
    reference TEXT,
    priorite TEXT CHECK(priorite IN ('Basse', 'Moyenne', 'Haute', 'Urgente')),
    department_id INTEGER,
    assigned_to INTEGER,
    statut TEXT DEFAULT 'Enregistré',
    emplacement_physique TEXT,
    document_path TEXT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id),
    FOREIGN KEY (assigned_to) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS courrier_sortant (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero_courrier TEXT UNIQUE,
    date_emission DATE DEFAULT CURRENT_DATE,
    destinataire TEXT,
    objet TEXT,
    reference TEXT,
    department_id INTEGER,
    courrier_entrant_id INTEGER,
    statut TEXT DEFAULT 'Brouillon',
    document_path TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id),
    FOREIGN KEY (courrier_entrant_id) REFERENCES courrier_entrant(id)
  );

  CREATE TABLE IF NOT EXISTS parametres_application (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    nom_administration TEXT DEFAULT 'Administration Publique',
    logo_path TEXT,
    favicon_path TEXT,
    adresse TEXT,
    telephone TEXT,
    email_contact TEXT,
    website TEXT,
    langue TEXT DEFAULT 'fr',
    timezone TEXT DEFAULT 'UTC',
    date_format TEXT DEFAULT 'DD/MM/YYYY',
    welcome_message TEXT DEFAULT 'Bienvenue sur votre tableau de bord GESCO',
    couleur_primaire TEXT DEFAULT '#0f172a',
    couleur_secondaire TEXT DEFAULT '#3b82f6',
    mode_sombre INTEGER DEFAULT 0,
    footer_text TEXT,
    show_logo_login INTEGER DEFAULT 1,
    show_logo_dashboard INTEGER DEFAULT 1,
    show_logo_pdf INTEGER DEFAULT 1,
    ce_prefix TEXT DEFAULT 'CE',
    cs_prefix TEXT DEFAULT 'CS',
    ce_initial INTEGER DEFAULT 1,
    cs_initial INTEGER DEFAULT 1,
    ce_reset_annual INTEGER DEFAULT 1,
    cs_reset_annual INTEGER DEFAULT 1,
    ce_auto_counter INTEGER DEFAULT 1,
    cs_auto_counter INTEGER DEFAULT 1,
    archive_path TEXT DEFAULT 'Archives/',
    archive_auto INTEGER DEFAULT 0,
    archive_delay INTEGER DEFAULT 365,
    archive_external TEXT,
    archive_compression INTEGER DEFAULT 1,
    scan_enabled INTEGER DEFAULT 1,
    scan_source TEXT,
    scan_dpi INTEGER DEFAULT 300,
    scan_format TEXT DEFAULT 'PDF',
    scan_compression INTEGER DEFAULT 1,
    scan_multipage INTEGER DEFAULT 1,
    session_timeout INTEGER DEFAULT 30,
    password_policy TEXT DEFAULT 'medium',
    max_login_attempts INTEGER DEFAULT 5,
    tfa_enabled INTEGER DEFAULT 0,
    notify_email INTEGER DEFAULT 1,
    notify_internal INTEGER DEFAULT 1,
    notify_urgent INTEGER DEFAULT 1,
    notify_delay INTEGER DEFAULT 1,
    backup_db_auto INTEGER DEFAULT 1,
    backup_doc_auto INTEGER DEFAULT 1,
    backup_frequency TEXT DEFAULT 'daily'
  );

  CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT NOT NULL,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  -- Seed initial data
  INSERT OR IGNORE INTO roles (nom) VALUES ('Administrateur'), ('Secrétariat'), ('Chef de service'), ('Agent'), ('Consultation');
  INSERT OR IGNORE INTO departments (nom, code) VALUES ('Direction Générale', 'DG'), ('Ressources Humaines', 'RH'), ('Finances', 'FIN'), ('Informatique', 'IT');
  INSERT OR IGNORE INTO users (username, password, nom_complet, role_id, department_id) 
  VALUES ('admin', 'admin123', 'Administrateur Système', 1, 1);
  INSERT OR IGNORE INTO parametres_application (id, nom_administration) VALUES (1, 'Gesco Administration');
  
  INSERT OR IGNORE INTO courrier_types (nom) VALUES ('Lettre officielle'), ('Note interne'), ('Circulaire'), ('Demande'), ('Réclamation');
  INSERT OR IGNORE INTO courrier_statuts (nom, couleur, is_default) VALUES 
    ('Enregistré', '#64748b', 1), 
    ('Assigné', '#3b82f6', 1), 
    ('En traitement', '#f59e0b', 1), 
    ('En attente', '#ef4444', 1), 
    ('Traité', '#10b981', 1), 
    ('Archivé', '#0f172a', 1);
  INSERT OR IGNORE INTO priorites (nom, couleur, delai_traitement) VALUES 
    ('Normal', '#10b981', 72), 
    ('Urgent', '#f59e0b', 24), 
    ('Très urgent', '#ef4444', 4);
`);

// Migration for missing columns
const addColumn = (table: string, column: string, type: string) => {
  try {
    db.prepare(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`).run();
  } catch (e) {
    // Column likely already exists
  }
};

addColumn('departments', 'chef_id', 'INTEGER');
addColumn('departments', 'description', 'TEXT');

addColumn('parametres_application', 'adresse', 'TEXT');
addColumn('parametres_application', 'telephone', 'TEXT');
addColumn('parametres_application', 'email_contact', 'TEXT');
addColumn('parametres_application', 'website', 'TEXT');
addColumn('parametres_application', 'langue', 'TEXT DEFAULT \'fr\'');
addColumn('parametres_application', 'timezone', 'TEXT DEFAULT \'UTC\'');
addColumn('parametres_application', 'date_format', 'TEXT DEFAULT \'DD/MM/YYYY\'');
addColumn('parametres_application', 'welcome_message', 'TEXT DEFAULT \'Bienvenue sur votre tableau de bord GESCO\'');
addColumn('parametres_application', 'mode_sombre', 'INTEGER DEFAULT 0');
addColumn('parametres_application', 'footer_text', 'TEXT');
addColumn('parametres_application', 'show_logo_login', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'show_logo_dashboard', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'show_logo_pdf', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'ce_prefix', 'TEXT DEFAULT \'CE\'');
addColumn('parametres_application', 'cs_prefix', 'TEXT DEFAULT \'CS\'');
addColumn('parametres_application', 'ce_initial', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'cs_initial', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'ce_reset_annual', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'cs_reset_annual', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'ce_auto_counter', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'cs_auto_counter', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'archive_path', 'TEXT DEFAULT \'Archives/\'');
addColumn('parametres_application', 'archive_auto', 'INTEGER DEFAULT 0');
addColumn('parametres_application', 'archive_delay', 'INTEGER DEFAULT 365');
addColumn('parametres_application', 'archive_external', 'TEXT');
addColumn('parametres_application', 'archive_compression', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'scan_enabled', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'scan_source', 'TEXT');
addColumn('parametres_application', 'scan_dpi', 'INTEGER DEFAULT 300');
addColumn('parametres_application', 'scan_format', 'TEXT DEFAULT \'PDF\'');
addColumn('parametres_application', 'scan_compression', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'scan_multipage', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'session_timeout', 'INTEGER DEFAULT 30');
addColumn('parametres_application', 'password_policy', 'TEXT DEFAULT \'medium\'');
addColumn('parametres_application', 'max_login_attempts', 'INTEGER DEFAULT 5');
addColumn('parametres_application', 'tfa_enabled', 'INTEGER DEFAULT 0');
addColumn('parametres_application', 'notify_email', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'notify_internal', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'notify_urgent', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'notify_delay', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'backup_db_auto', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'backup_doc_auto', 'INTEGER DEFAULT 1');
addColumn('parametres_application', 'backup_frequency', 'TEXT DEFAULT \'daily\'');

const app = express();
app.use(express.json({ limit: '50mb' }));

// API Routes
app.get("/api/stats", (req, res) => {
  const incoming = db.prepare("SELECT COUNT(*) as count FROM courrier_entrant").get() as { count: number };
  const outgoing = db.prepare("SELECT COUNT(*) as count FROM courrier_sortant").get() as { count: number };
  const processing = db.prepare("SELECT COUNT(*) as count FROM courrier_entrant WHERE statut != 'Archivé'").get() as { count: number };
  const archivedIncoming = db.prepare("SELECT COUNT(*) as count FROM courrier_entrant WHERE statut = 'Archivé'").get() as { count: number };
  const archivedOutgoing = db.prepare("SELECT COUNT(*) as count FROM courrier_sortant WHERE statut = 'Archivé'").get() as { count: number };
  
  res.json({
    incoming: incoming.count,
    outgoing: outgoing.count,
    processing: processing.count,
    archived: archivedIncoming.count + archivedOutgoing.count
  });
});

app.get("/api/courrier-entrant", (req, res) => {
  const { expediteur, objet, date, statut, year } = req.query;
  let query = `
    SELECT c.*, d.nom as department_nom, u.nom_complet as assigned_nom 
    FROM courrier_entrant c
    LEFT JOIN departments d ON c.department_id = d.id
    LEFT JOIN users u ON c.assigned_to = u.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (expediteur) {
    query += ` AND c.expediteur LIKE ?`;
    params.push(`%${expediteur}%`);
  }
  if (objet) {
    query += ` AND c.objet LIKE ?`;
    params.push(`%${objet}%`);
  }
  if (date) {
    query += ` AND c.date_reception = ?`;
    params.push(date);
  }
  if (statut) {
    query += ` AND c.statut = ?`;
    params.push(statut);
  }
  if (year) {
    query += ` AND strftime('%Y', c.date_reception) = ?`;
    params.push(year);
  }

  query += ` ORDER BY c.created_at DESC`;

  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

app.post("/api/courrier-entrant", (req, res) => {
  const { expediteur, objet, reference, priorite, department_id, assigned_to, notes, document_base64 } = req.body;
  const count = db.prepare("SELECT COUNT(*) as count FROM courrier_entrant").get() as { count: number };
  const numero = `CE-${new Date().getFullYear()}-${(count.count + 1).toString().padStart(4, '0')}`;
  
  let document_path = null;
  if (document_base64) {
    const matches = document_base64.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
    if (matches && matches.length === 3) {
      const mimeType = matches[1];
      const base64Data = matches[2];
      const extension = mimeType.split('/')[1] || 'bin';
      const filename = `doc_${Date.now()}.${extension}`;
      const uploadDir = path.join(__dirname, 'public', 'uploads');
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      fs.writeFileSync(path.join(uploadDir, filename), base64Data, 'base64');
      document_path = `/uploads/${filename}`;
    }
  }

  const stmt = db.prepare(`
    INSERT INTO courrier_entrant (numero_enregistrement, expediteur, objet, reference, priorite, department_id, assigned_to, notes, document_path)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(numero, expediteur, objet, reference, priorite, department_id, assigned_to, notes, document_path);
  res.json({ success: true, numero });
});

app.get("/api/courrier-sortant", (req, res) => {
  const { destinataire, objet, date, statut, year } = req.query;
  let query = `
    SELECT c.*, d.nom as department_nom
    FROM courrier_sortant c
    LEFT JOIN departments d ON c.department_id = d.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (destinataire) {
    query += ` AND c.destinataire LIKE ?`;
    params.push(`%${destinataire}%`);
  }
  if (objet) {
    query += ` AND c.objet LIKE ?`;
    params.push(`%${objet}%`);
  }
  if (date) {
    query += ` AND c.date_emission = ?`;
    params.push(date);
  }
  if (statut) {
    query += ` AND c.statut = ?`;
    params.push(statut);
  }
  if (year) {
    query += ` AND strftime('%Y', c.date_emission) = ?`;
    params.push(year);
  }

  query += ` ORDER BY c.created_at DESC`;

  const rows = db.prepare(query).all(...params);
  res.json(rows);
});

app.post("/api/courrier-sortant", (req, res) => {
  const { destinataire, objet, reference, department_id, notes, document_base64 } = req.body;
  const count = db.prepare("SELECT COUNT(*) as count FROM courrier_sortant").get() as { count: number };
  const numero = `CS-${new Date().getFullYear()}-${(count.count + 1).toString().padStart(4, '0')}`;
  
  let document_path = null;
  if (document_base64) {
    const matches = document_base64.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
    if (matches && matches.length === 3) {
      const mimeType = matches[1];
      const base64Data = matches[2];
      const extension = mimeType.split('/')[1] || 'bin';
      const filename = `doc_out_${Date.now()}.${extension}`;
      const uploadDir = path.join(__dirname, 'public', 'uploads');
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      fs.writeFileSync(path.join(uploadDir, filename), base64Data, 'base64');
      document_path = `/uploads/${filename}`;
    }
  }

  const stmt = db.prepare(`
    INSERT INTO courrier_sortant (numero_courrier, destinataire, objet, reference, department_id, document_path)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  stmt.run(numero, destinataire, objet, reference, department_id, document_path);
  res.json({ success: true, numero });
});

app.get("/api/departments", (req, res) => {
  res.json(db.prepare(`
    SELECT d.*, u.nom_complet as chef_nom 
    FROM departments d 
    LEFT JOIN users u ON d.chef_id = u.id
  `).all());
});

app.post("/api/departments", (req, res) => {
  const { nom, code, chef_id, description } = req.body;
  try {
    db.prepare("INSERT INTO departments (nom, code, chef_id, description) VALUES (?, ?, ?, ?)")
      .run(nom, code, chef_id, description);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/departments/:id", (req, res) => {
  const { nom, code, chef_id, description } = req.body;
  try {
    db.prepare("UPDATE departments SET nom = ?, code = ?, chef_id = ?, description = ? WHERE id = ?")
      .run(nom, code, chef_id, description, req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/departments/:id", (req, res) => {
  try {
    db.prepare("DELETE FROM departments WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Courrier Types
app.get("/api/courrier-types", (req, res) => {
  res.json(db.prepare("SELECT * FROM courrier_types").all());
});

app.post("/api/courrier-types", (req, res) => {
  const { nom } = req.body;
  try {
    db.prepare("INSERT INTO courrier_types (nom) VALUES (?)").run(nom);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/courrier-types/:id", (req, res) => {
  const { nom } = req.body;
  try {
    db.prepare("UPDATE courrier_types SET nom = ? WHERE id = ?").run(nom, req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/courrier-types/:id", (req, res) => {
  try {
    db.prepare("DELETE FROM courrier_types WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Courrier Statuts
app.get("/api/courrier-statuts", (req, res) => {
  res.json(db.prepare("SELECT * FROM courrier_statuts").all());
});

app.post("/api/courrier-statuts", (req, res) => {
  const { nom, couleur } = req.body;
  try {
    db.prepare("INSERT INTO courrier_statuts (nom, couleur) VALUES (?, ?)")
      .run(nom, couleur);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/courrier-statuts/:id", (req, res) => {
  const { nom, couleur } = req.body;
  try {
    db.prepare("UPDATE courrier_statuts SET nom = ?, couleur = ? WHERE id = ?")
      .run(nom, couleur, req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/courrier-statuts/:id", (req, res) => {
  try {
    db.prepare("DELETE FROM courrier_statuts WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Priorites
app.get("/api/priorites", (req, res) => {
  res.json(db.prepare("SELECT * FROM priorites").all());
});

app.post("/api/priorites", (req, res) => {
  const { nom, couleur, delai_traitement } = req.body;
  try {
    db.prepare("INSERT INTO priorites (nom, couleur, delai_traitement) VALUES (?, ?, ?)")
      .run(nom, couleur, delai_traitement);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/priorites/:id", (req, res) => {
  const { nom, couleur, delai_traitement } = req.body;
  try {
    db.prepare("UPDATE priorites SET nom = ?, couleur = ?, delai_traitement = ? WHERE id = ?")
      .run(nom, couleur, delai_traitement, req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/priorites/:id", (req, res) => {
  try {
    db.prepare("DELETE FROM priorites WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/api/users", (req, res) => {
  const rows = db.prepare(`
    SELECT u.id, u.nom_complet, u.username, u.role_id, u.department_id, r.nom as role_nom, d.nom as department_nom
    FROM users u
    LEFT JOIN roles r ON u.role_id = r.id
    LEFT JOIN departments d ON u.department_id = d.id
  `).all();
  res.json(rows);
});

app.post("/api/users", (req, res) => {
  const { username, password, nom_complet, role_id, department_id } = req.body;
  try {
    const stmt = db.prepare(`
      INSERT INTO users (username, password, nom_complet, role_id, department_id)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(username, password, nom_complet, role_id, department_id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/users/:id", (req, res) => {
  const { username, password, nom_complet, role_id, department_id } = req.body;
  try {
    if (password) {
      const stmt = db.prepare(`
        UPDATE users 
        SET username = ?, password = ?, nom_complet = ?, role_id = ?, department_id = ?
        WHERE id = ?
      `);
      stmt.run(username, password, nom_complet, role_id, department_id, req.params.id);
    } else {
      const stmt = db.prepare(`
        UPDATE users 
        SET username = ?, nom_complet = ?, role_id = ?, department_id = ?
        WHERE id = ?
      `);
      stmt.run(username, nom_complet, role_id, department_id, req.params.id);
    }
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/users/:id", (req, res) => {
  db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.get("/api/roles", (req, res) => {
  res.json(db.prepare("SELECT * FROM roles").all());
});

app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare(`
    SELECT u.id, u.username, u.nom_complet, u.role_id, r.nom as role_nom, u.department_id, d.nom as department_nom
    FROM users u
    LEFT JOIN roles r ON u.role_id = r.id
    LEFT JOIN departments d ON u.department_id = d.id
    WHERE u.username = ? AND u.password = ?
  `).get(username, password) as any;

  if (user) {
    res.json(user);
  } else {
    res.status(401).json({ error: "Identifiants invalides" });
  }
});

app.get("/api/settings", (req, res) => {
  const settings = db.prepare("SELECT * FROM parametres_application WHERE id = 1").get() as any;
  if (!settings) {
    res.json({
      nom_administration: 'Gesco Administration',
      langue: 'fr',
      timezone: 'UTC',
      date_format: 'DD/MM/YYYY',
      couleur_primaire: '#0f172a',
      couleur_secondaire: '#3b82f6'
    });
  } else {
    res.json({
      ...settings,
      mode_sombre: !!settings.mode_sombre,
      show_logo_login: !!settings.show_logo_login,
      show_logo_dashboard: !!settings.show_logo_dashboard,
      show_logo_pdf: !!settings.show_logo_pdf,
      ce_reset_annual: !!settings.ce_reset_annual,
      cs_reset_annual: !!settings.cs_reset_annual,
      ce_auto_counter: !!settings.ce_auto_counter,
      cs_auto_counter: !!settings.cs_auto_counter,
      archive_auto: !!settings.archive_auto,
      archive_compression: !!settings.archive_compression,
      scan_enabled: !!settings.scan_enabled,
      scan_compression: !!settings.scan_compression,
      scan_multipage: !!settings.scan_multipage,
      tfa_enabled: !!settings.tfa_enabled,
      notify_email: !!settings.notify_email,
      notify_internal: !!settings.notify_internal,
      notify_urgent: !!settings.notify_urgent,
      notify_delay: !!settings.notify_delay,
      backup_db_auto: !!settings.backup_db_auto,
      backup_doc_auto: !!settings.backup_doc_auto
    });
  }
});

app.post("/api/settings", (req, res) => {
  const fields = Object.keys(req.body);
  const values = Object.values(req.body).map(v => typeof v === 'boolean' ? (v ? 1 : 0) : v);
  
  if (fields.length === 0) return res.status(400).json({ error: "No fields to update" });

  const setClause = fields.map(f => `${f} = ?`).join(', ');
  const query = `UPDATE parametres_application SET ${setClause} WHERE id = 1`;
  
  try {
    db.prepare(query).run(...values);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/api/logs", (req, res) => {
  const rows = db.prepare(`
    SELECT l.*, u.nom_complet as user_nom
    FROM logs l
    LEFT JOIN users u ON l.user_id = u.id
    ORDER BY l.created_at DESC
    LIMIT 100
  `).all();
  res.json(rows);
});

app.get("/api/backup", (req, res) => {
  res.download(path.join(__dirname, "gesco.db"));
});

app.post("/api/restore", upload.single('backup'), (req: any, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  try {
    db.close();
    fs.copyFileSync(req.file.path, "gesco.db");
    db = new Database("gesco.db");
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.patch("/api/courrier-entrant/:id/statut", (req, res) => {
  const { statut } = req.body;
  try {
    db.prepare("UPDATE courrier_entrant SET statut = ? WHERE id = ?").run(statut, req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

app.patch("/api/courrier-sortant/:id/statut", (req, res) => {
  const { statut } = req.body;
  try {
    db.prepare("UPDATE courrier_sortant SET statut = ? WHERE id = ?").run(statut, req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Vite middleware for development
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(__dirname, "dist")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "dist", "index.html"));
  });
}

const PORT = 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

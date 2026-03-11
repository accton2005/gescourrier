import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("gesco.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL UNIQUE
  );

  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL UNIQUE,
    code TEXT UNIQUE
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
    couleur_primaire TEXT DEFAULT '#0f172a',
    couleur_secondaire TEXT DEFAULT '#3b82f6'
  );

  -- Seed initial data
  INSERT OR IGNORE INTO roles (nom) VALUES ('Administrateur'), ('Secrétariat'), ('Chef de service'), ('Agent'), ('Consultation');
  INSERT OR IGNORE INTO departments (nom, code) VALUES ('Direction Générale', 'DG'), ('Ressources Humaines', 'RH'), ('Finances', 'FIN'), ('Informatique', 'IT');
  INSERT OR IGNORE INTO users (username, password, nom_complet, role_id, department_id) 
  VALUES ('admin', 'admin123', 'Administrateur Système', 1, 1);
  INSERT OR IGNORE INTO parametres_application (id, nom_administration) VALUES (1, 'Gesco Administration');
`);

const app = express();
app.use(express.json({ limit: '50mb' }));

// API Routes
app.get("/api/stats", (req, res) => {
  const incoming = db.prepare("SELECT COUNT(*) as count FROM courrier_entrant").get() as { count: number };
  const outgoing = db.prepare("SELECT COUNT(*) as count FROM courrier_sortant").get() as { count: number };
  const processing = db.prepare("SELECT COUNT(*) as count FROM courrier_entrant WHERE statut != 'Archivé'").get() as { count: number };
  const archived = db.prepare("SELECT COUNT(*) as count FROM courrier_entrant WHERE statut = 'Archivé'").get() as { count: number };
  
  res.json({
    incoming: incoming.count,
    outgoing: outgoing.count,
    processing: processing.count,
    archived: archived.count
  });
});

app.get("/api/courrier-entrant", (req, res) => {
  const { expediteur, objet, date, statut } = req.query;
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
  const { destinataire, objet, date, statut } = req.query;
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
  res.json(db.prepare("SELECT * FROM departments").all());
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

app.get("/api/settings", (req, res) => {
  const settings = db.prepare("SELECT * FROM parametres_application WHERE id = 1").get();
  res.json(settings || {
    nom_administration: 'Gesco Administration',
    couleur_primaire: '#0f172a',
    couleur_secondaire: '#3b82f6'
  });
});

app.post("/api/settings", (req, res) => {
  const { nom_administration, couleur_primaire, couleur_secondaire } = req.body;
  db.prepare("UPDATE parametres_application SET nom_administration = ?, couleur_primaire = ?, couleur_secondaire = ? WHERE id = 1")
    .run(nom_administration, couleur_primaire, couleur_secondaire);
  res.json({ success: true });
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

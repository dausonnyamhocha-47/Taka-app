import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("taka.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    username TEXT PRIMARY KEY,
    password TEXT NOT NULL,
    role TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    user TEXT NOT NULL,
    timestamp INTEGER NOT NULL,
    location TEXT NOT NULL,
    lat REAL,
    lng REAL,
    wasteType TEXT NOT NULL,
    description TEXT NOT NULL,
    severity TEXT NOT NULL,
    photo TEXT,
    status TEXT NOT NULL,
    FOREIGN KEY(user) REFERENCES users(username)
  );
`);

// Insert default admin if not exists
const adminExists = db.prepare("SELECT * FROM users WHERE role = 'admin'").get();
if (!adminExists) {
  db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run("admin", "admin123", "admin");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // Auth Endpoints
  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password);
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  app.post("/api/auth/register", (req, res) => {
    const { username, password, role } = req.body;

    // Server-side validation
    const usernameRegex = /^[a-zA-Z]{3,10}$/;
    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{4,}$/;

    if (!usernameRegex.test(username)) {
      return res.status(400).json({ error: "Username must be 3-10 letters only" });
    }

    if (!passwordRegex.test(password)) {
      return res.status(400).json({ error: "Password must contain letters, numbers, and symbols (min 4)" });
    }

    try {
      db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run(username, password, role || 'user');
      res.json({ username, role: role || 'user' });
    } catch (e) {
      res.status(400).json({ error: "Username already exists" });
    }
  });

  // Report Endpoints
  app.get("/api/reports", (req, res) => {
    const reports = db.prepare("SELECT * FROM reports ORDER BY timestamp DESC").all();
    res.json(reports);
  });

  app.post("/api/reports", (req, res) => {
    const report = req.body;
    try {
      db.prepare(`
        INSERT INTO reports (id, user, timestamp, location, lat, lng, wasteType, description, severity, photo, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        report.id,
        report.user,
        report.timestamp,
        report.location,
        report.lat,
        report.lng,
        report.wasteType,
        report.description,
        report.severity,
        report.photo,
        report.status
      );
      res.json({ success: true });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to save report" });
    }
  });

  app.patch("/api/reports/:id", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
      db.prepare("UPDATE reports SET status = ? WHERE id = ?").run(status, id);
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to update report" });
    }
  });

  app.delete("/api/reports/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM reports WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (e) {
      res.status(500).json({ error: "Failed to delete report" });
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

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

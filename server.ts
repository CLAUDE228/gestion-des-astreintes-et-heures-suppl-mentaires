import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

interface Astreinte {
  id: string;
  employee: string;
  startDate: string;
  endDate: string;
  status: "active" | "incoming" | "completed";
  notes?: string;
}

interface Overtime {
  id: string;
  employee: string;
  date: string;
  hours: number;
  type: "day" | "night" | "weekend" | "holiday";
  reason: string;
  status: "pending" | "approved" | "rejected";
  validationDate?: string;
  managerComment?: string;
}

interface SlideshowImage {
  id: string;
  url: string;
  title: string;
}

const DATABASE_FILE = path.join(process.cwd(), "db.json");

// Default background images for the slideshow
const DEFAULT_IMAGES: SlideshowImage[] = [
  {
    id: "img-1",
    url: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&q=80",
    title: "On-Call Control Room & Dashboards"
  },
  {
    id: "img-2",
    url: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80",
    title: "Corporate Operations & High Tech Offices"
  },
  {
    id: "img-3",
    url: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1600&q=80",
    title: "Interconnected Teams & Collaboration"
  },
  {
    id: "img-4",
    url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=80",
    title: "Overtime Professional Time Management"
  }
];

// Helper to load/save mock DB
function getDatabase() {
  if (!fs.existsSync(DATABASE_FILE)) {
    const initialData = {
      astreintes: [
        {
          id: "ast-1",
          employee: "Jean-Paul Gautier",
          startDate: "2026-06-15T08:00:00",
          endDate: "2026-06-22T08:00:00",
          status: "active",
          notes: "Astreinte réseau niveau 2. Disponibilité requise 24/7."
        },
        {
          id: "ast-2",
          employee: "Marie Dupont",
          startDate: "2026-06-22T08:00:00",
          endDate: "2026-06-29T08:00:00",
          status: "incoming",
          notes: "Astreinte applicative critique. Escalade vers developpeurs si besoin."
        },
        {
          id: "ast-3",
          employee: "Ahmed Ben Ali",
          startDate: "2026-06-08T08:00:00",
          endDate: "2026-06-15T08:00:00",
          status: "completed",
          notes: "Rien à signaler. Uniquement des redémarrages de routine le mercredi soir."
        }
      ] as Astreinte[],
      overtime: [
        {
          id: "ovt-1",
          employee: "Lucie Bernard",
          date: "2026-06-12",
          hours: 3.5,
          type: "night",
          reason: "Migration base de données Oracle de production",
          status: "approved",
          validationDate: "2026-06-13",
          managerComment: "Excellent travail, migration effectuée sans aucune interruption de service."
        },
        {
          id: "ovt-2",
          employee: "Jean-Paul Gautier",
          date: "2026-06-14",
          hours: 5,
          type: "weekend",
          reason: "Intervention urgence panne serveur de stockage",
          status: "pending"
        },
        {
          id: "ovt-3",
          employee: "Marc Vignaud",
          date: "2026-06-10",
          hours: 2,
          type: "day",
          reason: "Surcharge de travail sur la clôture comptable trimestrielle",
          status: "approved",
          validationDate: "2026-06-11",
          managerComment: "Validé."
        }
      ] as Overtime[],
      slideshowImages: DEFAULT_IMAGES as SlideshowImage[]
    };
    fs.writeFileSync(DATABASE_FILE, JSON.stringify(initialData, null, 2), "utf-8");
    return initialData;
  }
  try {
    const data = fs.readFileSync(DATABASE_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database file, returning default", err);
    return { astreintes: [], overtime: [], slideshowImages: DEFAULT_IMAGES };
  }
}

function saveDatabase(data: any) {
  try {
    fs.writeFileSync(DATABASE_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error saving database file", err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware to support massive Base64 uploads (necessary for images!)
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // --- API ENDPOINTS ---

  // Get initial state
  app.get("/api/state", (req, res) => {
    const db = getDatabase();
    res.json(db);
  });

  // --- ASTREINTES ---
  app.post("/api/astreintes", (req, res) => {
    const db = getDatabase();
    const newAstreinte: Astreinte = {
      id: "ast-" + Date.now(),
      employee: req.body.employee || "Collaborateur Anonyme",
      startDate: req.body.startDate || new Date().toISOString(),
      endDate: req.body.endDate || new Date().toISOString(),
      status: req.body.status || "incoming",
      notes: req.body.notes || ""
    };
    db.astreintes.push(newAstreinte);
    saveDatabase(db);
    res.status(201).json(newAstreinte);
  });

  app.put("/api/astreintes/:id", (req, res) => {
    const db = getDatabase();
    const index = db.astreintes.findIndex((a: Astreinte) => a.id === req.params.id);
    if (index !== -1) {
      db.astreintes[index] = { ...db.astreintes[index], ...req.body };
      saveDatabase(db);
      res.json(db.astreintes[index]);
    } else {
      res.status(404).json({ error: "Astreinte not found" });
    }
  });

  app.delete("/api/astreintes/:id", (req, res) => {
    const db = getDatabase();
    db.astreintes = db.astreintes.filter((a: Astreinte) => a.id !== req.params.id);
    saveDatabase(db);
    res.json({ success: true });
  });

  // --- OVERTIME (Heures Supplémentaires) ---
  app.post("/api/overtime", (req, res) => {
    const db = getDatabase();
    const newOvertime: Overtime = {
      id: "ovt-" + Date.now(),
      employee: req.body.employee || "Collaborateur Anonyme",
      date: req.body.date || new Date().toISOString().split("T")[0],
      hours: parseFloat(req.body.hours) || 0,
      type: req.body.type || "day",
      reason: req.body.reason || "",
      status: "pending"
    };
    db.overtime.push(newOvertime);
    saveDatabase(db);
    res.status(201).json(newOvertime);
  });

  app.put("/api/overtime/:id", (req, res) => {
    const db = getDatabase();
    const index = db.overtime.findIndex((o: Overtime) => o.id === req.params.id);
    if (index !== -1) {
      db.overtime[index] = { ...db.overtime[index], ...req.body };
      saveDatabase(db);
      res.json(db.overtime[index]);
    } else {
      res.status(404).json({ error: "Overtime not found" });
    }
  });

  app.delete("/api/overtime/:id", (req, res) => {
    const db = getDatabase();
    db.overtime = db.overtime.filter((o: Overtime) => o.id !== req.params.id);
    saveDatabase(db);
    res.json({ success: true });
  });

  // --- IMAGE UPLOADS ---
  app.post("/api/images/upload", (req, res) => {
    const db = getDatabase();
    const { base64, title } = req.body;
    
    if (!base64) {
      return res.status(400).json({ error: "Missing image base64 data" });
    }

    const newImage: SlideshowImage = {
      id: "img-" + Date.now(),
      url: base64, // We save base64 directly to db.json for easiest portability & absolute zero filesystem relative path bugs
      title: title || "Image personnalisée uploadée"
    };

    db.slideshowImages.push(newImage);
    saveDatabase(db);
    res.status(201).json(newImage);
  });

  // Reset images
  app.post("/api/images/reset", (req, res) => {
    const db = getDatabase();
    db.slideshowImages = [...DEFAULT_IMAGES];
    saveDatabase(db);
    res.json({ success: true, slideshowImages: db.slideshowImages });
  });

  // Delete image
  app.delete("/api/images/:id", (req, res) => {
    const db = getDatabase();
    db.slideshowImages = db.slideshowImages.filter((img: SlideshowImage) => img.id !== req.params.id);
    saveDatabase(db);
    res.json({ success: true, slideshowImages: db.slideshowImages });
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

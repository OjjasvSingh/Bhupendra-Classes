require("dotenv").config();

const path = require("path");
const fs = require("fs/promises");
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data", "enrollments.json");
const ADMIN_KEY = process.env.ADMIN_KEY || "";

const VALID_COURSES = [
  "Foundation Program (Class 1–10)",
  "Non-Medical (Class 11–12)",
  "Medical (Class 11–12)",
  "Commerce (Class 11–12)",
  "Humanities (Class 11–12)",
  "Information Technology (Elective)",
  "Artificial Intelligence (Elective)",
  "Physical Education (Elective)"
];

// ---------- View engine & static assets ----------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));

app.use(cors()); // for local/dev use; restrict with { origin: "https://yourdomain.com" } in production
app.use(express.json());

// ---------- Page routes (real, separate URLs) ----------
const pages = [
  {
    path: "/",
    view: "home",
    active: "home",
    title: "Bhupendra Classes — School Coaching & IIT Foundation",
    description: "Bhupendra Classes: coaching for Class 1–10 across all core subjects, plus Class 11–12 Non-Medical (IIT foundation), Medical, Commerce and Humanities streams, with IT, AI and Physical Education electives."
  },
  {
    path: "/about",
    view: "about",
    active: "about",
    title: "About — Bhupendra Classes",
    description: "About Bhupendra Classes: small batches, concept-first teaching, and board and entrance-exam guidance in Greater Noida."
  },
  {
    path: "/courses",
    view: "courses",
    active: "courses",
    title: "Subjects & Streams — Bhupendra Classes",
    description: "Explore the Class 1–10 foundation program and the Non-Medical, Medical, Commerce and Humanities streams offered at Bhupendra Classes."
  },
  {
    path: "/schedule",
    view: "schedule",
    active: "schedule",
    title: "Batch Schedule — Bhupendra Classes",
    description: "Current batch timings for every subject and stream at Bhupendra Classes, Greater Noida."
  },
  {
    path: "/testimonials",
    view: "testimonials",
    active: "testimonials",
    title: "Student Reviews — Bhupendra Classes",
    description: "What students say about studying at Bhupendra Classes."
  },
  {
    path: "/contact",
    view: "contact",
    active: "contact",
    title: "Contact & Enroll — Bhupendra Classes",
    description: "Contact Bhupendra Classes or book a free demo class in Sector-27, Greater Noida."
  }
];

pages.forEach(({ path: routePath, view, active, title, description }) => {
  app.get(routePath, (req, res) => {
    res.render(view, { active, title, description });
  });
});

// ---------- Enrollment API ----------

async function readEnrollments() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === "ENOENT") return []; // file doesn't exist yet
    throw err;
  }
}

async function saveEnrollment(entry) {
  const enrollments = await readEnrollments();
  enrollments.push(entry);
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(enrollments, null, 2), "utf-8");
}

function isValidPhone(phone) {
  return /^[6-9]\d{9}$/.test(phone.replace(/\s+/g, ""));
}

let transporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 465,
    secure: Number(process.env.SMTP_PORT) !== 587,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

async function notifyByEmail(entry) {
  if (!transporter || !process.env.NOTIFY_TO) return;
  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: process.env.NOTIFY_TO,
      subject: `New demo class request: ${entry.name}`,
      text:
        `New enrollment request\n\n` +
        `Name: ${entry.name}\n` +
        `Phone: ${entry.phone}\n` +
        `Subject/Stream: ${entry.course}\n` +
        `Submitted: ${entry.submittedAt}`
    });
  } catch (err) {
    // Don't fail the request just because email delivery failed — the submission is already saved.
    console.error("Email notification failed:", err.message);
  }
}

app.post("/api/enroll", async (req, res) => {
  try {
    const { name, phone, course } = req.body || {};

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({ error: "Please enter a valid name." });
    }
    if (!phone || !isValidPhone(String(phone))) {
      return res.status(400).json({ error: "Please enter a valid 10-digit Indian mobile number." });
    }
    if (!course || !VALID_COURSES.includes(course)) {
      return res.status(400).json({ error: "Please select a valid subject or stream." });
    }

    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name: name.trim(),
      phone: phone.trim(),
      course,
      submittedAt: new Date().toISOString()
    };

    await saveEnrollment(entry);
    notifyByEmail(entry); // fire-and-forget, doesn't block the response

    res.status(201).json({ message: "Enrollment request received.", id: entry.id });
  } catch (err) {
    console.error("POST /api/enroll failed:", err);
    res.status(500).json({ error: "Something went wrong on our end. Please try again shortly." });
  }
});

// Simple protected endpoint to view submissions: GET /api/enrollments with header "x-admin-key"
app.get("/api/enrollments", async (req, res) => {
  if (!ADMIN_KEY || req.headers["x-admin-key"] !== ADMIN_KEY) {
    return res.status(401).json({ error: "Unauthorized." });
  }
  try {
    const enrollments = await readEnrollments();
    res.json(enrollments);
  } catch (err) {
    console.error("GET /api/enrollments failed:", err);
    res.status(500).json({ error: "Could not read enrollments." });
  }
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// ---------- 404 ----------
app.use((req, res) => {
  res.status(404).send("Page not found. Try /, /about, /courses, /schedule, /testimonials or /contact.");
});

app.listen(PORT, () => {
  console.log(`Bhupendra Classes site running on http://localhost:${PORT}`);
  console.log(`Pages: /  /about  /courses  /schedule  /testimonials  /contact`);
  if (!transporter) {
    console.log("Email notifications are OFF — set SMTP_* and NOTIFY_TO in .env to enable them.");
  }
});

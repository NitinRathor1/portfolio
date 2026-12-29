import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDatabase, pool } from "./config/db.js";
import { getTable, preparePortfolio, prepareRecord } from "./models/index.js";

const projects = [
  {
    title: "Weather App",
    category: "Frontend",
    description: "A React application for searching a city and viewing current weather from a live Weather API.",
    technologies: ["React.js", "JavaScript", "Weather API", "CSS"],
    highlights: ["Search for current weather by city.", "View temperature, humidity, and weather conditions.", "Responsive interface with invalid-city and request-error handling."],
    image: "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=1100&q=85",
    featured: true
  },
  {
    title: "Bank Management System",
    category: "Full Stack",
    description: "A Java Swing desktop banking application with JDBC and MySQL persistence.",
    technologies: ["Java", "Swing", "JDBC", "MySQL"],
    highlights: ["Create accounts and perform deposits, withdrawals, and balance inquiries.", "Applied object-oriented programming and JDBC/MySQL data persistence.", "Added input validation and exception handling to support reliable transactions."],
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1100&q=85",
    featured: true
  },
  {
    title: "Safe Safar",
    category: "Full Stack",
    description: "A carpooling and ride-sharing platform connecting drivers and passengers travelling towards similar destinations.",
    technologies: ["React.js", "Node.js", "Express.js", "MongoDB", "REST APIs", "Cashfree Secure ID"],
    highlights: [
      "Driver and passenger registration, profiles, and verification.",
      "Create, search, book, and manage rides, including bike pooling, car pooling, and short-distance trips.",
      "Safety-focused experience with Cashfree Secure ID integration for KYC verification."
    ],
    image: "/images/safe-safar-concept.svg",
    featured: true
  },
  {
    title: "E-commerce Mobile App",
    category: "Full Stack",
    description: "A mobile e-commerce app built with React Native and Expo, backed by an Express.js API.",
    technologies: ["React Native", "Expo", "Express.js"],
    highlights: [],
    featured: true
  },
  {
    title: "To-do List",
    category: "Frontend",
    description: "A to-do list application for creating and tracking tasks.",
    technologies: [],
    highlights: [],
    featured: true
  },
  {
    title: "Tic-Tac-Toe Game",
    category: "Frontend",
    description: "A digital version of the classic Tic-Tac-Toe game.",
    technologies: [],
    highlights: [],
    featured: true
  }
];

const skills = [
  ...["React.js", "JavaScript", "HTML", "CSS", "Responsive Web Design", "Tailwind CSS"].map((name) => ({ name, category: "Frontend" })),
  ...["Node.js", "Express.js", "REST APIs", "Java", "JDBC", "OOP"].map((name) => ({ name, category: "Backend" })),
  ...["MongoDB", "MySQL", "SQL", "Prisma", "PostgreSQL"].map((name) => ({ name, category: "Database" })),
  ...["Git", "GitHub", "VS Code", "IntelliJ IDEA"].map((name) => ({ name, category: "Tools" }))
];

const experiences = [{
  title: "Software Development Intern",
  company: "Company not specified",
  period: "4 months · dates not provided",
  description: "Contributed to web application development during a four-month internship.",
  achievements: [
    "Worked with MongoDB, Express.js, React.js, and Node.js.",
    "Built interface components and integrated REST APIs.",
    "Used Git and GitHub, tested features, and fixed bugs."
  ],
  employmentType: "Internship"
}];

const education = {
  title: "B.Tech in Computer Science and Engineering",
  institution: "Dev Bhoomi Group of Institutions, Saharanpur · Dr. A.P.J. Abdul Kalam Technical University, Lucknow (AKTU)",
  period: "Dates not specified",
  description: "Bachelor of Technology in Computer Science and Engineering.",
  certifications: []
};

const services = [
  { title: "Full-stack web development", description: "Web application development spanning responsive React interfaces and Node.js services.", icon: "Layers" },
  { title: "Frontend development", description: "Responsive, user-focused interfaces built with React.js, JavaScript, HTML, and CSS.", icon: "PanelsTopLeft" },
  { title: "Backend & REST APIs", description: "Node.js and Express.js API development and integration.", icon: "Code2" },
  { title: "Database development", description: "Application data persistence with MongoDB or MySQL.", icon: "Database" }
];

try {
  await connectDatabase();
  await pool.execute("UPDATE skills SET category = 'Backend' WHERE category = 'Programming'");
  await pool.execute("UPDATE skills SET category = 'Frontend' WHERE category = 'Tools' AND name = 'Responsive Web Design'");
  await pool.execute("DELETE FROM skills WHERE name = 'Swing' AND category = 'Backend'");
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password && password.length >= 12) {
    const passwordHash = await bcrypt.hash(password, 12);
    const [admins] = await pool.execute("SELECT id FROM admins WHERE email = ? LIMIT 1", [email.toLowerCase()]);
    if (admins[0]) {
      await pool.execute("UPDATE admins SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?", [passwordHash, admins[0].id]);
    } else {
      await pool.execute("INSERT INTO admins (email, password) VALUES (?, ?)", [email.toLowerCase(), passwordHash]);
    }
  } else {
    console.warn("Admin account setup skipped. Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters to enable dashboard login.");
  }

  const profile = preparePortfolio({
    name: "Nitin Rathor",
    role: "Software Developer | MERN Stack Developer | Entrepreneur",
    bio: "I am a B.Tech Computer Science graduate and Software Developer with 4 months of internship experience. I specialize in MERN Stack development, Java, backend development, REST APIs and database management. I am passionate about building scalable applications and developing real-world technology solutions.",
    email: "nitinsainirathor1@gmail.com",
    phone: "6396255579",
    location: "Saharanpur, Uttar Pradesh, India",
    yearsExperience: 0.3,
    resumeUrl: "/resume",
    githubUrl: "",
    linkedinUrl: "https://linkedin.com/in/nitin-saini-rathor-122906380",
    twitterUrl: "",
    profileImage: "/images/nitin-rathor.jpg"
  });
  const [currentProfile] = await pool.execute("SELECT id FROM portfolio WHERE id = 1 LIMIT 1");
  if (currentProfile[0]) {
    const fields = Object.keys(profile);
    await pool.execute(`UPDATE portfolio SET ${fields.map((field) => `\`${field}\` = ?`).join(", ")}, updatedAt = CURRENT_TIMESTAMP WHERE id = 1`, Object.values(profile));
  } else {
    const fields = Object.keys(profile);
    await pool.execute(`INSERT INTO portfolio (id, ${fields.map((field) => `\`${field}\``).join(", ")}) VALUES (1, ${fields.map(() => "?").join(", ")})`, Object.values(profile));
  }

  await pool.execute(
    "UPDATE education SET institution = ? WHERE title = ? AND institution = ?",
    [education.institution, education.title, "Dev Bhoomi Group of Institutions, Saharanpur"]
  );
  const content = [
    ["projects", projects],
    ["skills", skills],
    ["experience", experiences],
    ["education", [education]],
    ["services", services],
    ["testimonials", []]
  ];
  for (const [resource, documents] of content) {
    const { table } = getTable(resource);
    if (resource === "skills" || resource === "projects") {
      for (const document of documents) {
        const record = prepareRecord(resource, document);
        const [existing] = resource === "skills"
          ? await pool.execute("SELECT id FROM skills WHERE name = ? AND category = ? LIMIT 1", [record.name, record.category])
          : await pool.execute("SELECT id FROM projects WHERE title = ? LIMIT 1", [record.title]);
        if (existing.length) continue;
        const fields = Object.keys(record);
        await pool.execute(
          `INSERT INTO \`${table}\` (${fields.map((field) => `\`${field}\``).join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
          fields.map((field) => Array.isArray(record[field]) ? JSON.stringify(record[field]) : record[field])
        );
      }
      continue;
    }
    const [counts] = await pool.execute(`SELECT COUNT(*) AS count FROM \`${table}\``);
    if (Number(counts[0].count) === 0) {
      for (const document of documents) {
        const record = prepareRecord(resource, document);
        const fields = Object.keys(record);
        const values = fields.map((field) => Array.isArray(record[field]) ? JSON.stringify(record[field]) : record[field]);
        await pool.execute(`INSERT INTO \`${table}\` (${fields.map((field) => `\`${field}\``).join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`, values);
      }
    }
  }
  console.log("Nitin Rathor portfolio profile and available resume details are seeded in MySQL.");
} catch (error) {
  console.error("Seed failed:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}

import { isAssetUrl, isWebUrl } from "./validators.js";

const tables = {
  projects: {
    table: "projects",
    fields: {
      title: { type: "string", required: true, max: 120 },
      category: { type: "enum", values: ["Full Stack", "Frontend", "Backend"], required: true },
      description: { type: "string", required: true, max: 1200 },
      technologies: { type: "json", default: [] },
      highlights: { type: "json", default: [] },
      image: { type: "asset", default: "" },
      githubUrl: { type: "url", default: "" },
      liveUrl: { type: "url", default: "" },
      featured: { type: "boolean", default: false }
    }
  },
  skills: {
    table: "skills",
    fields: {
      name: { type: "string", required: true, max: 60 },
      category: { type: "enum", values: ["Frontend", "Backend", "Database", "Programming", "Tools", "Other", "Cloud"], required: true },
      level: { type: "integer", default: null, min: 0, max: 100 }
    }
  },
  experience: {
    table: "experience",
    fields: {
      title: { type: "string", required: true, max: 120 },
      company: { type: "string", required: true, max: 120 },
      period: { type: "string", required: true, max: 80 },
      description: { type: "string", default: "", max: 1500 },
      achievements: { type: "json", default: [] },
      employmentType: { type: "string", default: "Full-time", max: 40 }
    }
  },
  education: {
    table: "education",
    fields: {
      title: { type: "string", required: true, max: 120 },
      institution: { type: "string", required: true, max: 160 },
      period: { type: "string", required: true, max: 80 },
      description: { type: "string", default: "", max: 1200 },
      certifications: { type: "json", default: [] },
      credentialUrl: { type: "url", default: "" }
    }
  },
  services: {
    table: "services",
    fields: {
      title: { type: "string", required: true, max: 120 },
      description: { type: "string", required: true, max: 700 },
      icon: { type: "string", default: "Code2", max: 40 }
    }
  },
  testimonials: {
    table: "testimonials",
    fields: {
      name: { type: "string", required: true, max: 100 },
      designation: { type: "string", default: "", max: 120 },
      quote: { type: "string", required: true, max: 1200 },
      rating: { type: "integer", default: 5, min: 1, max: 5 },
      image: { type: "asset", default: "" }
    }
  }
};
const portfolioFields = {
  name: { type: "string", required: true, max: 100 },
  role: { type: "string", required: true, max: 120 },
  bio: { type: "string", default: "", max: 1600 },
  email: { type: "email", required: true, max: 254 },
  phone: { type: "string", default: "", max: 40 },
  location: { type: "string", default: "", max: 120 },
  yearsExperience: { type: "number", default: 0, min: 0, max: 100 },
  resumeUrl: { type: "asset", default: "/resume" },
  githubUrl: { type: "url", default: "https://github.com" },
  linkedinUrl: { type: "url", default: "https://linkedin.com" },
  twitterUrl: { type: "url", default: "https://x.com" },
  profileImage: { type: "asset", default: "" }
};

const ddl = [
  `CREATE TABLE IF NOT EXISTS admins (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS portfolio (
    id INT UNSIGNED NOT NULL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(120) NOT NULL,
    bio TEXT NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(40) NOT NULL DEFAULT '',
    location VARCHAR(120) NOT NULL DEFAULT '',
    yearsExperience DECIMAL(4,1) UNSIGNED NOT NULL DEFAULT 0,
    resumeUrl TEXT NOT NULL,
    githubUrl TEXT NOT NULL,
    linkedinUrl TEXT NOT NULL,
    twitterUrl TEXT NOT NULL,
    profileImage TEXT NOT NULL,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS projects (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    category ENUM('Full Stack','Frontend','Backend') NOT NULL,
    description TEXT NOT NULL,
    technologies JSON NOT NULL,
    highlights JSON NOT NULL,
    image TEXT NOT NULL,
    githubUrl TEXT NOT NULL,
    liveUrl TEXT NOT NULL,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS skills (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    category ENUM('Frontend','Backend','Database','Programming','Tools','Other','Cloud') NOT NULL,
    level TINYINT UNSIGNED NULL DEFAULT NULL,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CHECK (level <= 100)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS experience (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    company VARCHAR(120) NOT NULL,
    period VARCHAR(80) NOT NULL,
    description TEXT NOT NULL,
    achievements JSON NOT NULL,
    employmentType VARCHAR(40) NOT NULL DEFAULT 'Full-time',
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS education (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    institution VARCHAR(160) NOT NULL,
    period VARCHAR(80) NOT NULL,
    description TEXT NOT NULL,
    certifications JSON NOT NULL,
    credentialUrl TEXT NOT NULL,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS services (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(120) NOT NULL,
    description VARCHAR(700) NOT NULL,
    icon VARCHAR(40) NOT NULL DEFAULT 'Code2',
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS testimonials (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    designation VARCHAR(120) NOT NULL DEFAULT '',
    quote VARCHAR(1200) NOT NULL,
    rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
    image TEXT NOT NULL,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CHECK (rating BETWEEN 1 AND 5)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    subject VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    \`read\` BOOLEAN NOT NULL DEFAULT FALSE,
    createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
];

export async function createTables(connection) {
  for (const statement of ddl) await connection.query(statement);
  await ensureColumn(connection, "portfolio", "phone", "VARCHAR(40) NOT NULL DEFAULT '' AFTER email");
  await ensureColumn(connection, "projects", "highlights", "JSON NULL AFTER technologies");
  await ensureDecimalColumn(connection, "portfolio", "yearsExperience", "DECIMAL(4,1) UNSIGNED NOT NULL DEFAULT 0");
  await ensureNullableColumn(connection, "skills", "level", "TINYINT UNSIGNED NULL DEFAULT NULL");
}

async function ensureColumn(connection, table, column, definition) {
  const [rows] = await connection.execute(
    "SELECT COUNT(*) AS count FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?",
    [table, column]
  );
  if (Number(rows[0].count) === 0) {
    await connection.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
  }
}

async function ensureDecimalColumn(connection, table, column, definition) {
  const [rows] = await connection.execute(
    "SELECT DATA_TYPE AS dataType FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?",
    [table, column]
  );
  if (rows[0] && rows[0].dataType !== "decimal") {
    await connection.query(`ALTER TABLE \`${table}\` MODIFY COLUMN \`${column}\` ${definition}`);
  }
}

async function ensureNullableColumn(connection, table, column, definition) {
  const [rows] = await connection.execute(
    "SELECT IS_NULLABLE AS nullable FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?",
    [table, column]
  );
  if (rows[0]?.nullable === "NO") {
    await connection.query(`ALTER TABLE \`${table}\` MODIFY COLUMN \`${column}\` ${definition}`);
  }
}

export function getTable(resource) {
  const definition = tables[resource];
  if (!definition) throw new Error(`Unknown content resource: ${resource}`);
  return definition;
}

export function preparePortfolio(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw badRequest("A JSON object is required.");
  const record = {};
  for (const [name, field] of Object.entries(portfolioFields)) {
    if (Object.hasOwn(body, name)) {
      validateValue(name, body[name], field);
      record[name] = body[name];
    } else if (!partial && field.required) {
      validateValue(name, undefined, field);
    } else if (!partial && Object.hasOwn(field, "default")) {
      record[name] = field.default;
    }
  }
  return record;
}

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function validateValue(name, value, field) {
  if (value === undefined || value === null) {
    if (field.required) throw badRequest(`${name} is required.`);
    return;
  }
  if (field.type === "string" && (typeof value !== "string" || value.length > field.max || (field.required && !value.trim()))) {
    throw badRequest(`${name} must be a non-empty string with no more than ${field.max} characters.`);
  }
  if (field.type === "integer" && (!Number.isInteger(value) || value < field.min || value > field.max)) {
    throw badRequest(`${name} must be an integer between ${field.min} and ${field.max}.`);
  }
  if (field.type === "number" && (typeof value !== "number" || !Number.isFinite(value) || value < field.min || value > field.max || Math.round(value * 10) !== value * 10)) {
    throw badRequest(`${name} must be a number from ${field.min} to ${field.max} with at most one decimal place.`);
  }
  if (field.type === "boolean" && typeof value !== "boolean") {
    throw badRequest(`${name} must be a boolean.`);
  }
  if (field.type === "json" && (!Array.isArray(value) || value.some((item) => typeof item !== "string"))) {
    throw badRequest(`${name} must be an array of strings.`);
  }
  if (field.type === "enum" && !field.values.includes(value)) {
    throw badRequest(`${name} must be one of: ${field.values.join(", ")}.`);
  }
  if (field.type === "email" && (typeof value !== "string" || value.length > field.max || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
    throw badRequest(`${name} must be a valid email address.`);
  }
  if (field.type === "url" && (typeof value !== "string" || !isWebUrl(value))) throw badRequest(`${name} must be an HTTP(S) URL.`);
  if (field.type === "asset" && (typeof value !== "string" || !isAssetUrl(value))) throw badRequest(`${name} must be an HTTP(S) URL or uploaded image path.`);
}

export function prepareRecord(resource, body, { partial = false } = {}) {
  const definition = getTable(resource);
  if (!body || typeof body !== "object" || Array.isArray(body)) throw badRequest("A JSON object is required.");
  const record = {};
  for (const [name, field] of Object.entries(definition.fields)) {
    if (Object.hasOwn(body, name)) {
      validateValue(name, body[name], field);
      record[name] = body[name];
    } else if (!partial && field.required) {
      validateValue(name, undefined, field);
    } else if (!partial && Object.hasOwn(field, "default")) {
      record[name] = field.default;
    }
  }
  return record;
}

export function serialize(row) {
  if (!row) return null;
  const value = typeof row.toJSON === "function" ? row.toJSON() : { ...row };
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === "string" && ["technologies", "highlights", "achievements", "certifications"].includes(key)) {
      try { value[key] = JSON.parse(item); } catch { value[key] = []; }
    }
  }
  if (value.id !== undefined) value._id = String(value.id);
  return value;
}

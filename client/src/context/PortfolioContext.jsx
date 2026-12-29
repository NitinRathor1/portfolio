import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const PortfolioContext = createContext(null);
const samples = {
  portfolio: {
    name: "Nitin Rathor",
    role: "Software Developer | MERN Stack Developer | Entrepreneur",
    email: "nitinsainirathor1@gmail.com",
    phone: "6396255579",
    location: "Saharanpur, Uttar Pradesh, India",
    bio: "I am a B.Tech Computer Science graduate and Software Developer with 4 months of internship experience. I specialize in MERN Stack development, Java, backend development, REST APIs and database management. I am passionate about building scalable applications and developing real-world technology solutions.",
    yearsExperience: 0.3,
    resumeUrl: "/resume",
    githubUrl: "",
    linkedinUrl: "https://linkedin.com/in/nitin-saini-rathor-122906380",
    twitterUrl: "",
    profileImage: "/images/nitin-rathor.jpg"
  },
  projects: [
    {
      _id: "p1",
      title: "Weather App",
      category: "Frontend",
      description: "A React application for searching a city and viewing current weather from a live Weather API.",
      technologies: ["React.js", "JavaScript", "Weather API", "CSS"],
      highlights: ["Search for current weather by city.", "View temperature, humidity, and weather conditions.", "Responsive interface with invalid-city and request-error handling."],
      image: "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?auto=format&fit=crop&w=1100&q=85",
      featured: true
    },
    {
      _id: "p2",
      title: "Bank Management System",
      category: "Full Stack",
      description: "A Java Swing desktop banking application with JDBC and MySQL persistence.",
      technologies: ["Java", "Swing", "JDBC", "MySQL"],
      highlights: ["Create accounts and perform deposits, withdrawals, and balance inquiries.", "Applied object-oriented programming and JDBC/MySQL data persistence.", "Added input validation and exception handling to support reliable transactions."],
      image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1100&q=85",
      featured: true
    },
    {
      _id: "p6",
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
      _id: "p3",
      title: "E-commerce Mobile App",
      category: "Full Stack",
      description: "A mobile e-commerce app built with React Native and Expo, backed by an Express.js API.",
      technologies: ["React Native", "Expo", "Express.js"],
      highlights: [],
      image: "",
      featured: true
    },
    {
      _id: "p4",
      title: "To-do List",
      category: "Frontend",
      description: "A to-do list application for creating and tracking tasks.",
      technologies: [],
      highlights: [],
      image: "",
      featured: true
    },
    {
      _id: "p5",
      title: "Tic-Tac-Toe Game",
      category: "Frontend",
      description: "A digital version of the classic Tic-Tac-Toe game.",
      technologies: [],
      highlights: [],
      image: "",
      featured: true
    }
  ],
  skills: [
    ...["React.js", "JavaScript", "HTML", "CSS", "Responsive Web Design", "Tailwind CSS"].map((name) => ({ name, category: "Frontend", level: null })),
    ...["Node.js", "Express.js", "REST APIs", "Java", "JDBC", "OOP"].map((name) => ({ name, category: "Backend", level: null })),
    ...["MongoDB", "MySQL", "SQL", "Prisma", "PostgreSQL"].map((name) => ({ name, category: "Database", level: null })),
    ...["Git", "GitHub", "VS Code", "IntelliJ IDEA"].map((name) => ({ name, category: "Tools", level: null }))
  ],
  experience: [{
    _id: "e1",
    title: "Software Development Intern",
    company: "Company not specified",
    period: "4 months · dates not provided",
    description: "Contributed to web application development during a four-month internship.",
    achievements: ["Worked with MongoDB, Express.js, React.js, and Node.js.", "Built interface components and integrated REST APIs.", "Used Git and GitHub, tested features, and fixed bugs."]
  }],
  education: [{
    _id: "ed1",
    title: "B.Tech in Computer Science and Engineering",
    institution: "Dev Bhoomi Group of Institutions, Saharanpur · Dr. A.P.J. Abdul Kalam Technical University, Lucknow (AKTU)",
    period: "Dates not specified",
    description: "Bachelor of Technology in Computer Science and Engineering.",
    certifications: []
  }],
  services: [
    { _id: "sv1", title: "Full-stack web development", description: "Web application development spanning responsive React interfaces and Node.js services.", icon: "Layers" },
    { _id: "sv2", title: "Frontend development", description: "Responsive, user-focused interfaces built with React.js, JavaScript, HTML, and CSS.", icon: "PanelsTopLeft" },
    { _id: "sv3", title: "Backend & REST APIs", description: "Node.js and Express.js API development and integration.", icon: "Code2" },
    { _id: "sv4", title: "Database development", description: "Application data persistence with MongoDB or MySQL.", icon: "Database" }
  ],
  testimonials: []
};

export function PortfolioProvider({ children }) {
  const [content, setContent] = useState(samples);
  const [apiReady, setApiReady] = useState(false);
  const refresh = useCallback(async () => {
    const resources = ["portfolio", "projects", "skills", "experience", "education", "services", "testimonials"];
    const results = await Promise.allSettled(resources.map((resource) => api.get(`/${resource}`)));
    const next = {};
    results.forEach((result, index) => {
      if (result.status === "fulfilled") {
        const key = resources[index];
        const value = result.value.data;
        next[key] = Array.isArray(value) ? value : value.data || value;
      }
    });
    if (Object.keys(next).length) {
      setContent((current) => ({ ...current, ...next }));
      setApiReady(true);
    }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  const value = useMemo(() => ({ ...content, apiReady, refresh }), [content, apiReady, refresh]);
  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) throw new Error("usePortfolio must be used within PortfolioProvider");
  return context;
}

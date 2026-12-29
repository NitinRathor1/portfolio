import { lazy, Suspense, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { usePortfolio } from "./context/PortfolioContext";

const Home = lazy(() => import("./pages/Home.jsx"));
const Admin = lazy(() => import("./pages/Admin.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));
const Resume = lazy(() => import("./pages/Resume.jsx"));

export default function App() {
  const { portfolio } = usePortfolio();
  const [theme, setTheme] = useState(() => localStorage.getItem("portfolio-theme") || "dark");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("portfolio-theme", theme);
    document.title = `${portfolio.name || "Developer"} — ${portfolio.role || "Portfolio"}`;
  }, [theme, portfolio.name, portfolio.role]);
  return <Suspense fallback={<div className="page-loading">Loading portfolio<span>.</span></div>}>
    <Routes>
      <Route path="/" element={<Home theme={theme} setTheme={setTheme} />} />
      <Route path="/resume" element={<Resume />} />
      <Route path="/admin/*" element={<Admin />} />
      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  </Suspense>;
}

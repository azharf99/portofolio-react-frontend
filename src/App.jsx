import React, { useEffect, useState } from "react";
import { Download, ExternalLink, Search, Grid } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_HOST || "HOST_NAME"; // <-- change to your real host or use env

function formatTechList(arr = []) {
  if (!Array.isArray(arr)) return arr.split(" ").map((t) => t.trim()).join(" • ") ;
  return arr.join(" • ");
}

function ProjectCard({ project, onOpen }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 shadow-md hover:shadow-xl transition-shadow cursor-pointer"
      onClick={() => onOpen(project)}
    >
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center text-2xl font-semibold">
          <img src={project.image} className="w-full h-full object-cover object-center" alt="" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-semibold">{project.title}</h3>
            <div className="text-sm text-muted-foreground">{project.year || project.created_at || "—"}</div>
          </div>
          <p className="mt-1 text-sm text-slate-600 line-clamp-2">{project.description}</p>
          <div className="mt-3 text-xs text-slate-500">{formatTechList(project.technology || [])}</div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <a
            href={project.url || "#"}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 hover:underline"
          >
            <ExternalLink size={14} />
            View
          </a>
          <a
            href={project.repo_url || "#"}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 hover:underline"
          >
            Repo
          </a>
        </div>
        <div className="text-xs">{project.role || "Full Stack"}</div>
      </div>
    </motion.article>
  );
}

export default function App() {
  const [projects, setProjects] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [showOnlyFeatured, setShowOnlyFeatured] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchProjects = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/projects/`);
        if (!res.ok) throw new Error(`API returned ${res.status}`);
        const data = await res.json();
        if (!mounted) return;
        // Expect data to be array of projects. If DRF wraps results, adapt accordingly.
        const list = Array.isArray(data) ? data : data.results || [];
        setProjects(list);
        setFiltered(list);
      } catch (err) {
        setError(err.message || String(err));
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
    return () => (mounted = false);
  }, []);

  useEffect(() => {
    const ql = q.trim().toLowerCase();
    let list = projects.slice();
    if (showOnlyFeatured) list = list.filter((p) => p.image);
    if (ql) {
      list = list.filter((p) => {
        const hay = `${p.title} ${p.description} ${p.technology}`.toLowerCase();
        return hay.includes(ql);
      });
    }
    setFiltered(list);
  }, [q, projects, showOnlyFeatured]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 p-6 text-black">
      <div className="mx-auto">
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold">Azhar Faturohman Ahidin — Senior Full-Stack Web Developer</h1>
            <p className="mt-1 text-slate-600">Django + DRF • React (Vite) • TypeScript optional • Cloud-native</p>
            <div className="mt-3 flex items-center gap-3">
              <a
                href="/resume.pdf"
                className="inline-flex items-center gap-2 px-3 py-2 bg-slate-900 text-white rounded-2xl shadow-sm hover:brightness-95"
              >
                <Download size={16} />
                Download Resume
              </a>
              <a
                href="mailto:you@domain.com"
                className="inline-flex items-center gap-2 px-3 py-2 border rounded-2xl"
              >
                Contact
              </a>
            </div>
          </div>

          <div className="w-full md:w-80">
            <label className="relative block">
              <span className="sr-only">Search projects</span>
              <input
                className="w-full border rounded-full py-2 pl-10 pr-4 shadow-sm"
                placeholder="Search projects, tech, role..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <span className="absolute left-3 top-2.5 text-slate-400"><Search size={16} /></span>
            </label>
            <div className="mt-2 flex items-center gap-3 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={showOnlyFeatured} onChange={(e) => setShowOnlyFeatured(e.target.checked)} />
                Only featured
              </label>
              <div className="ml-auto text-xs text-slate-500">{projects.length} projects</div>
            </div>
          </div>
        </header>

        <main>
          {loading && (
            <div className="py-20 text-center text-slate-500">Loading projects...</div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-lg">Error loading projects: {error}. Ensure CORS is enabled on the backend and API path matches <code>{API_BASE}/projects</code>.</div>
          )}

          {!loading && !error && (
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {filtered.map((p) => (
                  <ProjectCard key={p.id || p.slug || p.title} project={p} onOpen={setSelected} />
                ))}
              </AnimatePresence>
            </section>
          )}
        </main>

        <AnimatePresence>
          {selected && (
            <motion.div
              className="fixed inset-0 z-50 flex items-center justify-center p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
            >
              <motion.dialog
                className="w-full max-w-3xl bg-white rounded-2xl p-6 shadow-2xl"
                initial={{ scale: 0.98, y: 12 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.98, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-xl bg-gray-100 flex items-center justify-center text-3xl font-bold">
                    <img src={selected.image} className="w-full h-full object-cover object-center" alt="" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h2 className="text-2xl font-bold">{selected.title}</h2>
                      <div className="text-sm text-slate-500">{selected.created_at}</div>
                    </div>
                    <p className="mt-3 text-slate-700">{selected.description}</p>
                    <div className="mt-4 text-sm text-slate-600">Tech: {formatTechList(selected.technology || [])}</div>
                    <div className="mt-4 flex gap-3">
                      <a href={selected.url || "#"} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-2 border rounded-2xl">
                        <ExternalLink size={14} /> Live
                      </a>
                      {selected.url && (
                        <a href={selected.repo_url || "#"} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-2 border rounded-2xl">
                          Repo
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6 text-right">
                  <button onClick={() => setSelected(null)} className="px-4 py-2 rounded-lg border">Close</button>
                </div>
              </motion.dialog>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="mt-12 text-center text-sm text-slate-500">Built with React + Vite • Data from <code>{API_BASE}/projects</code></footer>
      </div>
    </div>
  );
}

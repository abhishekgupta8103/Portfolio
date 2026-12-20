import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Check, LogOut, Plus, ArrowLeft } from 'lucide-react';
import { portfolioConfig } from '../config/portfolioConfig';

export default function AdminDashboard() {
  const [token, setToken] = useState(localStorage.getItem('ag_admin_token') || '');
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [messages, setMessages] = useState([]);
  const [projects, setProjects] = useState([]);
  const [newProject, setNewProject] = useState({
    title: '',
    status: 'Completed',
    summary: '',
    overview: '',
    problemStatement: '',
    solution: '',
    architecture: '',
    techDecisions: '',
    challenges: '',
    githubUrl: '',
    liveDemoUrl: '',
    technologies: 'Java, Spring Boot, React',
    visible: true
  });

  const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchAdminData = async (activeToken) => {
    try {
      const headers = { Authorization: `Bearer ${activeToken}` };
      const [dashRes, msgRes, projRes] = await Promise.all([
        fetch(`${portfolioConfig.apiBaseUrl}/admin/dashboard`, { headers }),
        fetch(`${portfolioConfig.apiBaseUrl}/admin/messages`, { headers }),
        fetch(`${portfolioConfig.apiBaseUrl}/projects`)
      ]);
      if (!dashRes.ok) { handleLogout(); return; }
      setDashboard(await dashRes.json());
      if (msgRes.ok) setMessages(await msgRes.json());
      if (projRes.ok) setProjects(await projRes.json());
    } catch {
      setError('Unable to reach backend server.');
    }
  };

  useEffect(() => { if (token) fetchAdminData(token); }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${portfolioConfig.apiBaseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Invalid credentials');
      localStorage.setItem('ag_admin_token', data.token);
      setToken(data.token);
    } catch (err) { setError(err.message); }
  };

  const handleLogout = () => {
    localStorage.removeItem('ag_admin_token');
    setToken('');
    setDashboard(null);
  };

  const markRead = async (id) => {
    await fetch(`${portfolioConfig.apiBaseUrl}/admin/messages/${id}/read`, { method: 'PUT', headers: authHeaders });
    fetchAdminData(token);
  };

  const deleteMessage = async (id) => {
    await fetch(`${portfolioConfig.apiBaseUrl}/admin/messages/${id}`, { method: 'DELETE', headers: authHeaders });
    fetchAdminData(token);
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    const payload = {
      ...newProject,
      technologies: newProject.technologies.split(',').map((t) => t.trim()).filter(Boolean),
      features: ['REST API Integration', 'Responsive UI']
    };
    const res = await fetch(`${portfolioConfig.apiBaseUrl}/admin/projects`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      setNewProject({ ...newProject, title: '', summary: '', overview: '' });
      fetchAdminData(token);
    }
  };

  const deleteProject = async (id) => {
    await fetch(`${portfolioConfig.apiBaseUrl}/admin/projects/${id}`, { method: 'DELETE', headers: authHeaders });
    fetchAdminData(token);
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#0A0A0C] text-[#F4F4F6] flex items-center justify-center p-6">
        <form onSubmit={handleLogin} className="w-full max-w-md p-8 border border-white/[0.1] bg-[#0D0D10] space-y-5">
          <Link to="/" className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A1A1AA] hover:text-[#F4F4F6]">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Portfolio
          </Link>
          <h1 className="font-serif text-3xl">Admin Console</h1>
          {error && <p className="font-mono text-xs text-red-400">{error}</p>}
          <div>
            <label className="block font-mono text-xs uppercase text-[#A1A1AA] mb-1.5">Username</label>
            <input type="text" required value={credentials.username} onChange={(e) => setCredentials({ ...credentials, username: e.target.value })} className="w-full px-3 py-2.5 bg-[#0A0A0C] border border-white/[0.1] text-sm" />
          </div>
          <div>
            <label className="block font-mono text-xs uppercase text-[#A1A1AA] mb-1.5">Password</label>
            <input type="password" required value={credentials.password} onChange={(e) => setCredentials({ ...credentials, password: e.target.value })} className="w-full px-3 py-2.5 bg-[#0A0A0C] border border-white/[0.1] text-sm" />
          </div>
          <button type="submit" className="w-full py-2.5 bg-[#D4AF37] text-[#0A0A0C] font-mono text-xs uppercase font-medium">Authenticate</button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F4F4F6] p-6 sm:p-12">
      <div className="max-w-6xl mx-auto space-y-10">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-6">
          <div>
            <span className="font-mono text-xs text-[#D4AF37]">PROTECTED // JWT SESSION</span>
            <h1 className="font-serif text-3xl sm:text-4xl mt-1">Portfolio Control Center</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/" className="font-mono text-xs text-[#A1A1AA] hover:text-[#F4F4F6]">View Site</Link>
            <button onClick={handleLogout} className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/[0.1] font-mono text-xs">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>

        {dashboard && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 border border-white/[0.08] bg-[#0D0D10]">
              <span className="font-mono text-xs text-[#A1A1AA]">TOTAL VISITS</span>
              <p className="font-serif text-3xl mt-2">{dashboard.totalVisits}</p>
            </div>
            <div className="p-5 border border-white/[0.08] bg-[#0D0D10]">
              <span className="font-mono text-xs text-[#A1A1AA]">TODAY'S VISITS</span>
              <p className="font-serif text-3xl mt-2">{dashboard.todayVisits}</p>
            </div>
            <div className="p-5 border border-white/[0.08] bg-[#0D0D10]">
              <span className="font-mono text-xs text-[#A1A1AA]">MESSAGES</span>
              <p className="font-serif text-3xl mt-2">{dashboard.totalMessages}</p>
            </div>
            <div className="p-5 border border-white/[0.08] bg-[#0D0D10]">
              <span className="font-mono text-xs text-[#A1A1AA]">ACTIVE PROJECTS</span>
              <p className="font-serif text-3xl mt-2">{dashboard.totalProjects}</p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[#D4AF37]">Contact Inquiries</h2>
          {messages.length === 0 ? (
            <p className="text-sm text-[#A1A1AA]">No contact messages recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => (
                <div key={msg.id} className="p-5 border border-white/[0.08] bg-[#0D0D10] flex flex-col sm:flex-row justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-[#F4F4F6]">{msg.fullName}</span>
                      <span className="font-mono text-xs text-[#A1A1AA]">&lt;{msg.email}&gt;</span>
                      {!msg.read && <span className="px-2 py-0.5 bg-[#D4AF37]/20 text-[#D4AF37] font-mono text-[10px]">NEW</span>}
                    </div>
                    <p className="text-xs font-mono text-[#D4AF37]">{msg.subject}</p>
                    <p className="text-sm text-[#A1A1AA] pt-1">{msg.message}</p>
                  </div>
                  <div className="flex items-start gap-2 shrink-0">
                    {!msg.read && (
                      <button onClick={() => markRead(msg.id)} className="p-2 border border-white/[0.1] hover:border-[#D4AF37]" title="Mark Read">
                        <Check className="w-4 h-4 text-emerald-400" />
                      </button>
                    )}
                    <button onClick={() => deleteMessage(msg.id)} className="p-2 border border-white/[0.1] hover:border-red-400" title="Delete">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-8 pt-4 border-t border-white/[0.08]">
          <form onSubmit={handleCreateProject} className="p-6 border border-white/[0.08] bg-[#0D0D10] space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Project Case Study
            </h2>
            <input type="text" required placeholder="Project Title" value={newProject.title} onChange={(e) => setNewProject({ ...newProject, title: e.target.value })} className="w-full px-3 py-2 bg-[#0A0A0C] border border-white/[0.1] text-sm" />
            <input type="text" required placeholder="Status (e.g. Completed)" value={newProject.status} onChange={(e) => setNewProject({ ...newProject, status: e.target.value })} className="w-full px-3 py-2 bg-[#0A0A0C] border border-white/[0.1] text-sm" />
            <textarea required rows={2} placeholder="Short Summary" value={newProject.summary} onChange={(e) => setNewProject({ ...newProject, summary: e.target.value })} className="w-full px-3 py-2 bg-[#0A0A0C] border border-white/[0.1] text-sm" />
            <textarea required rows={2} placeholder="Detailed Overview" value={newProject.overview} onChange={(e) => setNewProject({ ...newProject, overview: e.target.value })} className="w-full px-3 py-2 bg-[#0A0A0C] border border-white/[0.1] text-sm" />
            <input type="text" placeholder="Technologies (comma-separated)" value={newProject.technologies} onChange={(e) => setNewProject({ ...newProject, technologies: e.target.value })} className="w-full px-3 py-2 bg-[#0A0A0C] border border-white/[0.1] text-sm" />
            <button type="submit" className="px-4 py-2 bg-[#D4AF37] text-[#0A0A0C] font-mono text-xs uppercase font-medium">Publish Project</button>
          </form>

          <div className="space-y-3">
            <h2 className="font-mono text-xs uppercase tracking-widest text-[#D4AF37]">Managed Projects</h2>
            {projects.map((p) => (
              <div key={p.id} className="p-4 border border-white/[0.08] bg-[#0D0D10] flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-sm">{p.title}</h3>
                  <p className="font-mono text-xs text-[#A1A1AA]">{p.status}</p>
                </div>
                {p.id && !p.id.startsWith('proj-') && (
                  <button onClick={() => deleteProject(p.id)} className="p-2 border border-white/[0.1] text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

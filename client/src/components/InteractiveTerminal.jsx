import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';
import { portfolioConfig } from '../config/portfolioConfig';

const BANNER = [
  'Abhishek Gupta — Interactive Engineering CLI [v1.0.0]',
  'Location: Bhopal, Madhya Pradesh, India | Stack: Java, Spring Boot, React, MySQL, MongoDB',
  'Type "help" to list available commands.'
];

export default function InteractiveTerminal({ projects = [], onSelectProject }) {
  const [history, setHistory] = useState(BANNER.map((line) => ({ type: 'system', text: line })));
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const commands = ['help', 'whoami', 'skills', 'projects', 'experience', 'education', 'contact', 'resume', 'github', 'clear'];
  const suggestions = input.trim()
    ? commands.filter((command) => command.startsWith(input.trim().toLowerCase()))
    : [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const executeCommand = (rawCmd) => {
    const trimmed = rawCmd.trim();
    const cmd = trimmed.toLowerCase();
    if (!trimmed) return;

    setCmdHistory((prev) => [trimmed, ...prev]);
    setHistoryIndex(-1);
    const newEntries = [{ type: 'input', text: `abhishek@portfolio:~$ ${trimmed}` }];

    switch (cmd) {
      case 'help':
        newEntries.push({
          type: 'output',
          text: [
            'Available commands:',
            '  whoami      — Professional introduction & current role',
            '  skills      — Categorized technical stack',
            '  projects    — Engineering case studies & quick navigation',
            '  experience  — Internship experience details',
            '  education   — Academic qualifications (MCA & BCA)',
            '  contact     — Direct contact & social handles',
            '  resume      — Navigate to Live Resume viewer',
            '  github      — Open GitHub profile (github.com/abhishekgupta8103)',
            '  clear       — Clear terminal session output'
          ].join('\n')
        });
        break;
      case 'whoami':
        newEntries.push({
          type: 'output',
          text: `${portfolioConfig.profile.name} — ${portfolioConfig.profile.title}\n${portfolioConfig.profile.intro}`
        });
        break;
      case 'skills':
        newEntries.push({
          type: 'output',
          text: Object.entries(portfolioConfig.skills)
            .map(([cat, list]) => `[${cat}]: ${list.join(', ')}`)
            .join('\n')
        });
        break;
      case 'projects':
        if (projects.length === 0) {
          newEntries.push({
            type: 'output',
            text: '1. Employee Management System (Laravel / PHP / MySQL & Java Spring Boot track)\n2. Vehicle Showroom Management System (React / Node.js / Bootstrap / MongoDB)\n3. E-Commerce-Website (React / JavaScript / REST API)\n4. Java & Spring Boot User Management (Spring Boot 3 / JWT / MySQL)'
          });
        } else {
          newEntries.push({ type: 'projects', items: projects });
        }
        break;
      case 'experience':
        newEntries.push({
          type: 'output',
          text: portfolioConfig.experience
            .map((exp) => `${exp.role} @ ${exp.company} | ${exp.period}\n` + exp.highlights.map((h) => `  • ${h}`).join('\n'))
            .join('\n\n')
        });
        break;
      case 'education':
        newEntries.push({
          type: 'output',
          text: portfolioConfig.education.map((edu) => `• ${edu.degree} — ${edu.institution} (${edu.period})`).join('\n')
        });
        break;
      case 'contact':
        newEntries.push({
          type: 'output',
          text: [
            `Location : ${portfolioConfig.profile.location}`,
            `GitHub   : ${portfolioConfig.socials.github}`,
            `LinkedIn : ${portfolioConfig.socials.linkedin || 'Configure VITE_LINKEDIN_URL in .env'}`,
            'Use the Contact section below to send a message stored directly in MongoDB.'
          ].join('\n')
        });
        break;
      case 'resume':
        document.getElementById('resume')?.scrollIntoView({ behavior: 'smooth' });
        newEntries.push({ type: 'output', text: 'Navigating to #resume section...' });
        break;
      case 'github':
        window.open(portfolioConfig.socials.github, '_blank', 'noopener,noreferrer');
        newEntries.push({ type: 'output', text: `Opening ${portfolioConfig.socials.github} in a new tab...` });
        break;
      case 'clear':
        setHistory([]);
        return;
      default:
        newEntries.push({ type: 'error', text: `Command not found: "${trimmed}". Type "help" to see valid commands.` });
    }
    setHistory((prev) => [...prev, ...newEntries]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      if (suggestions.length === 1) setInput(suggestions[0]);
    } else if (e.key === 'Enter') {
      executeCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length > 0 && historyIndex + 1 < cmdHistory.length) {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIdx = historyIndex - 1;
        setHistoryIndex(nextIdx);
        setInput(cmdHistory[nextIdx]);
      } else {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  return (
    <div onClick={() => inputRef.current?.focus()} className="w-full border border-white/[0.1] bg-[#0D0D10] font-mono text-xs sm:text-sm shadow-2xl">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-[#121216]">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
          <span className="w-2.5 h-2.5 rounded-full bg-white/20" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]/70" />
          <span className="ml-2 text-xs text-[#A1A1AA] flex items-center gap-1.5">
            <TerminalIcon className="w-3.5 h-3.5 text-[#D4AF37]" />
            abhishek@bhopal-dev: ~/portfolio
          </span>
        </div>
        <div className="hidden sm:flex gap-2">
          {['whoami', 'skills', 'projects', 'experience'].map((quickCmd) => (
            <button
              key={quickCmd}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                executeCommand(quickCmd);
              }}
              className="px-2 py-0.5 text-[11px] border border-white/[0.08] text-[#A1A1AA] hover:text-[#F4F4F6] hover:border-[#D4AF37]/50 transition-colors"
            >
              {quickCmd}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 sm:p-6 h-80 overflow-y-auto space-y-3 leading-relaxed">
        {history.map((entry, idx) => {
          if (entry.type === 'projects') {
            return (
              <div key={idx} className="space-y-2 pl-2 border-l border-[#D4AF37]/40">
                <p className="text-[#A1A1AA]">Click a project below to open its full architectural case study:</p>
                {entry.items.map((proj, pIdx) => (
                  <button
                    key={proj.id || pIdx}
                    type="button"
                    onClick={() => onSelectProject && onSelectProject(proj)}
                    className="block text-left text-[#D4AF37] hover:underline"
                  >
                    0{pIdx + 1}. {proj.title} [{proj.status}]
                  </button>
                ))}
              </div>
            );
          }
          return (
            <pre
              key={idx}
              className={`whitespace-pre-wrap font-mono ${
                entry.type === 'input'
                  ? 'text-[#F4F4F6]'
                  : entry.type === 'error'
                  ? 'text-red-400'
                  : entry.type === 'system'
                  ? 'text-[#D4AF37]'
                  : 'text-[#A1A1AA]'
              }`}
            >
              {entry.text}
            </pre>
          );
        })}

        <div className="flex items-center gap-2 pt-1">
          <span className="text-[#D4AF37] shrink-0">abhishek@portfolio:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Terminal command input"
            placeholder="Type a command (e.g., whoami, skills, projects)..."
            className="w-full bg-transparent text-[#F4F4F6] focus:outline-none placeholder:text-white/25"
          />
          {suggestions.length > 0 && (
            <span className="hidden sm:inline text-[10px] text-[#71717A] shrink-0">
              {suggestions.join('  ')}
            </span>
          )}
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, ListOrdered, Wand2,
  CheckCircle2, Package, Tag, Users, Camera
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/commandes', label: 'Commandes', icon: ShoppingBag },
  { to: '/production', label: 'File de production', icon: ListOrdered },
  { to: '/ia/correction', label: 'Correction IA', icon: Wand2 },
  { to: '/ia/qualite', label: 'Contrôle Qualité IA', icon: CheckCircle2 },
  { to: '/stocks', label: 'Stocks', icon: Package },
  { to: '/tarifs', label: 'Tarifs', icon: Tag },
  { to: '/clients', label: 'Clients', icon: Users },
];

export default function Sidebar() {
  return (
    <aside className="flex flex-col w-64 min-h-screen shrink-0"
      style={{ background: 'linear-gradient(180deg, #1e2a4a 0%, #16203a 100%)' }}>

      {/* Logo */}
      <div className="px-6 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}>
            <Camera size={18} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">PhotoLab</p>
            <p className="text-blue-300 text-xs">Manager</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all duration-200 group ${
                isActive
                  ? 'bg-blue-600 text-white font-bold shadow-lg shadow-blue-950/45'
                  : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'} />
                <span>{label}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-white/10">
        <p className="text-slate-500 text-xs">PFE 2024 — PhotoLab Maroc</p>
      </div>
    </aside>
  );
}

import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { Package, AlertTriangle, CheckCircle2, Loader2, Plus, X, RefreshCw } from 'lucide-react';

const NIVEAU_CONFIG = {
  ok: { label: 'OK', bg: 'bg-green-50 text-green-700 border border-green-100', dot: 'bg-green-500', bar: 'bg-green-500' },
  low: { label: 'Bas', bg: 'bg-amber-50 text-amber-700 border border-amber-100', dot: 'bg-amber-500', bar: 'bg-amber-400' },
  critical: { label: 'Critique', bg: 'bg-red-50 text-red-700 border border-red-100', dot: 'bg-red-500', bar: 'bg-red-500' },
};

function ReapproModal({ stock, onClose, onDone }) {
  const [qty, setQty] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!qty || isNaN(qty) || Number(qty) <= 0) return toast.error('Quantité invalide');
    setSaving(true);
    try {
      await api.patch(`/stocks/${stock.id}/`, {
        quantite_actuelle: stock.quantite_actuelle + Number(qty)
      });
      toast.success(`Stock de ${stock.materiau} réapprovisionné !`);
      onDone();
      onClose();
    } catch { toast.error('Erreur mise à jour stock'); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-[560px] overflow-hidden animate-scaleIn">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">Réapprovisionner Stock</h2>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="p-4 bg-gray-50 border border-gray-150 rounded-lg">
            <p className="font-bold text-gray-800 text-sm">{stock.materiau}</p>
            <p className="text-xs text-gray-400 mt-0.5">{stock.type_detail}</p>
            <p className="text-xs text-gray-600 mt-2 font-medium">Stock actuel: <strong className="text-gray-800">{stock.quantite_actuelle} {stock.unite}</strong></p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Quantité à ajouter ({stock.unite}) *</label>
            <input type="number" min="0.1" step="0.1" value={qty} onChange={e => setQty(e.target.value)}
              placeholder="ex: 50" required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 focus:outline-none transition-colors">
              Annuler
            </button>
            <button type="submit" disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2 focus:outline-none transition-colors">
              {saving && <Loader2 size={14} className="animate-spin text-white" />} Confirmer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Stocks() {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reappro, setReappro] = useState(null);

  async function fetchStocks() {
    setLoading(true);
    try {
      const res = await api.get('/stocks/');
      setStocks(res.data);
    } catch { toast.error('Erreur chargement stocks'); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchStocks(); }, []);

  const critical = stocks.filter(s => s.niveau === 'critical');
  const low = stocks.filter(s => s.niveau === 'low');
  const ok = stocks.filter(s => s.niveau === 'ok');

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Gestion des Stocks</h1>
          <p className="text-gray-500 text-sm mt-1">
            {critical.length > 0 && <span className="text-red-500 font-bold">{critical.length} critique(s) · </span>}
            {low.length > 0 && <span className="text-amber-600 font-bold">{low.length} bas · </span>}
            <span className="font-semibold text-emerald-600">{ok.length} OK</span>
          </p>
        </div>
        <button onClick={fetchStocks}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all shadow-sm focus:outline-none">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Actualiser
        </button>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Niveaux critiques', count: critical.length, color: 'text-red-650', bg: 'bg-red-50/50 border-red-100', icon: AlertTriangle, iconColor: 'text-red-500' },
          { label: 'Niveaux bas', count: low.length, color: 'text-amber-650', bg: 'bg-amber-50/50 border-amber-100', icon: AlertTriangle, iconColor: 'text-amber-500' },
          { label: 'Stocks OK', count: ok.length, color: 'text-emerald-650', bg: 'bg-emerald-50/50 border-emerald-100', icon: CheckCircle2, iconColor: 'text-emerald-500' },
        ].map(({ label, count, color, bg, icon: Icon, iconColor }) => (
          <div key={label} className={`rounded-xl border p-5 flex items-center justify-between bg-white shadow-sm ${bg}`}>
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</span>
              <p className={`text-3xl font-bold mt-1.5 ${color}`}>{count}</p>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-white border border-gray-100 shadow-sm shrink-0 ${iconColor}`}>
              <Icon size={22} />
            </div>
          </div>
        ))}
      </div>

      {/* Stock Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-gray-400">
          <Loader2 size={28} className="animate-spin mx-auto mb-2 text-blue-600" /> Chargement des stocks...
        </div>
      ) : stocks.length === 0 ? (
        <div className="py-16 text-center bg-white border border-gray-100 rounded-xl shadow-sm">
          <Package size={48} className="mx-auto text-gray-300 mb-3 animate-pulse-slow" />
          <p className="text-gray-500 text-sm font-semibold">Aucun article de stock configuré</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {stocks.map(stock => {
            const cfg = NIVEAU_CONFIG[stock.niveau];
            const pct = Math.min(100, (stock.quantite_actuelle / (stock.seuil_alerte * 2)) * 100);
            return (
              <div key={stock.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col justify-between hover:shadow-md transition-shadow duration-200">
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gray-50 border border-gray-100 text-gray-550 shrink-0">
                      <Package size={20} />
                    </div>
                    <span className={`inline-flex items-center gap-1.2 px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${cfg.bg}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${stock.niveau === 'critical' ? 'animate-pulse' : ''}`} />
                      {cfg.label}
                    </span>
                  </div>

                  <h3 className="font-bold text-gray-800 text-base leading-tight">{stock.materiau}</h3>
                  <p className="text-gray-400 text-xs mt-1 font-medium">{stock.type_detail}</p>

                  {/* Progress details */}
                  <div className="mt-4 mb-3">
                    <div className="flex justify-between text-xs text-gray-550 mb-1.5 font-medium">
                      <span>Quantité actuelle</span>
                      <span className="font-bold text-gray-750">{stock.quantite_actuelle} {stock.unite}</span>
                    </div>
                    {/* Thin progress bar */}
                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${cfg.bar}`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="flex justify-between text-[10px] text-gray-400 mt-2 font-medium">
                      <span>Seuil: {stock.seuil_alerte}</span>
                      <span>Max: {stock.seuil_alerte * 2} {stock.unite}</span>
                    </div>
                  </div>
                </div>

                <button onClick={() => setReappro(stock)}
                  className="mt-4 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-200 transition-all cursor-pointer bg-white">
                  <Plus size={14} /> Réapprovisionner
                </button>
              </div>
            );
          })}
        </div>
      )}

      {reappro && <ReapproModal stock={reappro} onClose={() => setReappro(null)} onDone={fetchStocks} />}
    </div>
  );
}

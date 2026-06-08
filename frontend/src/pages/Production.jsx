import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { Loader2, RefreshCw, CheckCircle2, ArrowRight, Star, Zap, ListOrdered } from 'lucide-react';

const STATUS_LABELS = {
  NOUVELLE: { label: 'Nouvelle', color: 'bg-blue-50 text-blue-700 border border-blue-100' },
  EN_ATTENTE: { label: 'En attente', color: 'bg-yellow-50 text-yellow-700 border border-yellow-100' },
  EN_COURS: { label: 'En cours', color: 'bg-orange-50 text-orange-700 border border-orange-100' },
  CONTROLE_QUALITE: { label: 'Ctrl. Qualité', color: 'bg-purple-50 text-purple-700 border border-purple-100' },
  PRETE: { label: 'Prête', color: 'bg-green-50 text-green-700 border border-green-100' },
};

const PRODUIT_LABELS = { tirage: 'Tirage', album: 'Album', developpement: 'Développement' };

export default function Production() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});

  async function fetchQueue() {
    setLoading(true);
    try {
      const res = await api.get('/commandes/queue/');
      setQueue(res.data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchQueue(); }, []);

  async function updateStatus(id, statut) {
    setUpdating(u => ({ ...u, [id]: true }));
    try {
      await api.post(`/commandes/${id}/update_status/`, { statut });
      toast.success('Statut mis à jour');
      await fetchQueue();
    } catch { toast.error('Erreur mise à jour'); }
    finally { setUpdating(u => ({ ...u, [id]: false })); }
  }

  async function runQualite(cmd) {
    setUpdating(u => ({ ...u, [cmd.id]: true }));
    try {
      await api.post(`/commandes/${cmd.id}/update_status/`, { statut: 'CONTROLE_QUALITE' });
      const res = await api.post('/ai/qualite/', { commande_id: cmd.id });
      if (res.data.verdict === 'valide') {
        toast.success(`✅ Qualité validée — Score: ${res.data.score}%`);
      } else {
        toast.error(`⚠️ Défaut détecté (${res.data.classification}) — Relancer impression`);
      }
      await fetchQueue();
    } catch { toast.error('Erreur contrôle qualité'); }
    finally { setUpdating(u => ({ ...u, [cmd.id]: false })); }
  }

  function getActions(cmd) {
    const isUpdating = updating[cmd.id];
    const btn = (label, onClick, variant = 'primary') => {
      const styles = {
        primary: 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500/50',
        green: 'bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-500/50',
        purple: 'bg-purple-600 hover:bg-purple-700 text-white focus:ring-purple-500/50',
        amber: 'bg-amber-500 hover:bg-amber-600 text-white focus:ring-amber-500/50',
      };
      return (
        <button key={label} disabled={isUpdating} onClick={onClick}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-sm transition-all disabled:opacity-50 focus:outline-none focus:ring-2 cursor-pointer ${styles[variant]}`}>
          {isUpdating ? <Loader2 size={11} className="animate-spin text-white" /> : <ArrowRight size={11} />}
          {label}
        </button>
      );
    };

    switch (cmd.statut) {
      case 'NOUVELLE': return [btn('Attente', () => updateStatus(cmd.id, 'EN_ATTENTE'), 'primary')];
      case 'EN_ATTENTE': return [btn('Démarrer', () => updateStatus(cmd.id, 'EN_COURS'), 'amber')];
      case 'EN_COURS': return [btn('Qualité IA', () => runQualite(cmd), 'purple')];
      case 'PRETE': return [btn('Livrer', () => updateStatus(cmd.id, 'LIVREE'), 'green')];
      default: return [];
    }
  }

  const rowColor = (cmd) => {
    if (cmd.est_express) return 'border-l-4 border-l-red-500 bg-red-50/10 hover:bg-red-50/20';
    if (cmd.score_priorite >= 60) return 'border-l-4 border-l-yellow-500 bg-yellow-50/10 hover:bg-yellow-50/20';
    return 'border-l-4 border-l-green-500 bg-green-50/10 hover:bg-green-50/20';
  };

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">File de production</h1>
          <p className="text-gray-500 text-sm mt-1">Commandes actives triées par priorité décroissante</p>
        </div>
        <button onClick={fetchQueue}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all shadow-sm focus:outline-none">
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Actualiser
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs font-semibold text-gray-500 bg-white border border-gray-100 rounded-xl px-5 py-3 shadow-sm max-w-2xl">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-500 border border-red-600" /> Express (Priorité Max)</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-yellow-400 border border-yellow-500" /> Haute Priorité (Score ≥60)</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-green-500 border border-green-600" /> Standard</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Rang</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Numéro</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Produit</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Quantité</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Score</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-gray-400">
                    <Loader2 size={28} className="animate-spin mx-auto mb-2 text-blue-600" />
                    Calcul des priorités...
                  </td>
                </tr>
              ) : queue.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center">
                    <ListOrdered size={48} className="mx-auto text-gray-300 mb-3 animate-pulse-slow" />
                    <p className="text-gray-500 text-sm font-semibold">Aucune commande en attente</p>
                  </td>
                </tr>
              ) : (
                queue.map((cmd, i) => {
                  const s = STATUS_LABELS[cmd.statut] || { label: cmd.statut, color: 'bg-gray-50 text-gray-600 border border-gray-100' };
                  return (
                    <tr key={cmd.id} className={`transition-colors ${rowColor(cmd)}`}>
                      <td className="px-6 py-3.5">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          i === 0 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'
                        }`}>{i + 1}</span>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className="font-mono text-sm font-semibold text-gray-800">{cmd.numero}</span>
                        {cmd.est_express && (
                          <div className="flex items-center gap-0.5 mt-0.5 text-red-600">
                            <Zap size={10} className="fill-red-600 text-red-600" />
                            <span className="text-[10px] font-bold tracking-wider">EXPRESS</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-sm text-gray-700">
                        <div className="flex items-center gap-1.5">
                          {cmd.client?.est_vip && <Star size={12} className="text-amber-400 fill-amber-400 shrink-0" />}
                          <span className="truncate max-w-[120px] inline-block">{cmd.client?.nom}</span>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-sm text-gray-600">
                        {PRODUIT_LABELS[cmd.produit] || cmd.produit} <span className="text-gray-400 font-normal">({cmd.format})</span>
                      </td>
                      <td className="px-6 py-3.5 text-sm font-semibold text-gray-700">
                        {cmd.quantite}
                      </td>
                      <td className="px-6 py-3.5 text-sm font-bold text-gray-800">
                        {cmd.score_priorite}
                      </td>
                      <td className="px-6 py-3.5">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${s.color}`}>
                          {s.label}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {getActions(cmd)}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import {
  Star, Search, X, Loader2, Plus, ChevronRight,
  Phone, ShoppingBag, TrendingUp
} from 'lucide-react';

const STATUS_LABELS = {
  NOUVELLE: { label: 'Nouvelle', color: 'bg-blue-50 text-blue-700 border border-blue-100' },
  EN_ATTENTE: { label: 'En attente', color: 'bg-yellow-50 text-yellow-700 border border-yellow-100' },
  EN_COURS: { label: 'En cours', color: 'bg-orange-50 text-orange-700 border border-orange-100' },
  CONTROLE_QUALITE: { label: 'Ctrl. Qualité', color: 'bg-purple-50 text-purple-700 border border-purple-100' },
  PRETE: { label: 'Prête', color: 'bg-green-50 text-green-700 border border-green-100' },
  LIVREE: { label: 'Livrée', color: 'bg-gray-50 text-gray-650 border border-gray-150' },
  ANNULEE: { label: 'Annulée', color: 'bg-red-50 text-red-700 border border-red-100' },
};

function ClientModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ nom: '', telephone: '', est_vip: false });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.nom || !form.telephone) return toast.error('Nom et téléphone requis');
    setSaving(true);
    try {
      await api.post('/clients/', form);
      toast.success('Client ajouté !');
      onCreated();
      onClose();
    } catch { toast.error('Erreur création client'); }
    finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-[560px] overflow-hidden animate-scaleIn">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">Nouveau client</h2>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Nom *</label>
            <input value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))}
              placeholder="Nom du client" required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Téléphone *</label>
            <input value={form.telephone} onChange={e => setForm(f => ({ ...f, telephone: e.target.value }))}
              placeholder="06XXXXXXXX" required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
          </div>
          <div className="flex items-center py-1">
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <div
                onClick={() => setForm(f => ({ ...f, est_vip: !f.est_vip }))}
                className={`w-10 h-5.5 rounded-full transition-colors relative shrink-0 ${form.est_vip ? 'bg-amber-400' : 'bg-gray-200'}`}
              >
                <div className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow transition-transform ${form.est_vip ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </div>
              <span className="text-sm font-semibold text-gray-750 flex items-center gap-1">
                <Star size={14} className={form.est_vip ? 'text-amber-450 fill-amber-400' : 'text-gray-300'} />
                Client VIP (-10% de remise sur toutes les commandes)
              </span>
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 focus:outline-none transition-colors">
              Annuler
            </button>
            <button type="submit" disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 flex items-center justify-center gap-2 focus:outline-none transition-colors">
              {saving && <Loader2 size={14} className="animate-spin text-white" />} Créer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ClientPanel({ client, onClose, onToggleVip }) {
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vipLoading, setVipLoading] = useState(false);

  useEffect(() => {
    async function fetchCommandes() {
      try {
        const res = await api.get(`/clients/${client.id}/commandes/`);
        setCommandes(res.data);
      } catch { toast.error('Erreur chargement commandes'); }
      finally { setLoading(false); }
    }
    fetchCommandes();
  }, [client.id]);

  const totalDepense = commandes
    .filter(c => c.statut !== 'ANNULEE')
    .reduce((sum, c) => sum + parseFloat(c.prix_total || 0), 0);

  async function toggleVip() {
    setVipLoading(true);
    try {
      await api.patch(`/clients/${client.id}/`, { est_vip: !client.est_vip });
      onToggleVip(client.id, !client.est_vip);
      toast.success(client.est_vip ? 'Statut VIP retiré' : 'Client promu VIP ⭐');
    } catch { toast.error('Erreur'); }
    finally { setVipLoading(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-gray-900/35 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white w-96 h-full shadow-2xl overflow-y-auto animate-slideInRight" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="font-bold text-gray-800">Fiche client</h2>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"><X size={18} /></button>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Client profile */}
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white text-xl font-bold shrink-0 ${client.est_vip ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-md shadow-amber-500/10' : 'bg-gradient-to-br from-blue-500 to-blue-600 shadow-md shadow-blue-500/10'}`}>
              {client.nom.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-gray-800 text-base truncate">{client.nom}</h3>
                {client.est_vip && <Star size={15} className="text-amber-400 fill-amber-400 shrink-0" />}
              </div>
              <div className="flex items-center gap-1.5 text-gray-400 text-xs mt-1 font-medium">
                <Phone size={12} /> {client.telephone}
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50/70 border border-blue-100/50 rounded-xl p-3.5 text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1.5 text-blue-600">
                <ShoppingBag size={14} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-450">Commandes</span>
              </div>
              <p className="text-2xl font-black text-blue-650">{commandes.length}</p>
            </div>
            <div className="bg-emerald-50/70 border border-emerald-100/50 rounded-xl p-3.5 text-center">
              <div className="flex items-center justify-center gap-1.5 mb-1.5 text-emerald-600">
                <TrendingUp size={14} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-450">Dépensé</span>
              </div>
              <p className="text-lg font-black text-emerald-650">{totalDepense.toFixed(2)} DH</p>
            </div>
          </div>

          {/* VIP Switch Toggle */}
          <div className={`flex items-center justify-between p-4 rounded-xl border transition-colors ${client.est_vip ? 'bg-amber-50/40 border-amber-200' : 'bg-gray-50/40 border-gray-200'}`}>
            <span className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Star size={14} className={client.est_vip ? 'text-amber-400 fill-amber-400' : 'text-gray-400'} />
              Statut VIP
            </span>
            <button onClick={toggleVip} disabled={vipLoading}
              className={`w-10 h-5.5 rounded-full transition-colors relative shrink-0 ${client.est_vip ? 'bg-amber-400' : 'bg-gray-200'}`}>
              {vipLoading
                ? <Loader2 size={12} className="animate-spin text-white absolute inset-0 m-auto" />
                : <div className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow transition-transform ${client.est_vip ? 'translate-x-5' : 'translate-x-0.5'}`} />}
            </button>
          </div>

          {/* Order history */}
          <div className="space-y-3">
            <h4 className="font-bold text-gray-800 text-sm">Historique des commandes</h4>
            {loading ? (
              <div className="py-8 text-center text-gray-400">
                <Loader2 size={20} className="animate-spin mx-auto mb-1 text-blue-600" />Chargement...
              </div>
            ) : commandes.length === 0 ? (
              <p className="text-gray-450 text-xs font-semibold py-4 text-center">Aucune commande enregistrée</p>
            ) : (
              <div className="space-y-3">
                {commandes.map(cmd => (
                  <div key={cmd.id} className="p-3.5 bg-gray-50/50 rounded-xl border border-gray-150 text-sm space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-gray-700 text-xs">{cmd.numero}</span>
                      <span className="font-bold text-gray-800">{Number(cmd.prix_total).toFixed(2)} DH</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-gray-400">
                      <span>{STATUS_LABELS[cmd.statut]?.label || cmd.statut}</span>
                      <span>{new Date(cmd.date_creation).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);

  async function fetchClients() {
    setLoading(true);
    try {
      const res = await api.get('/clients/');
      setClients(res.data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchClients(); }, []);

  function handleToggleVip(id, newVal) {
    setClients(prev => prev.map(c => c.id === id ? { ...c, est_vip: newVal } : c));
    if (selected?.id === id) setSelected(prev => ({ ...prev, est_vip: newVal }));
  }

  const filtered = clients.filter(c =>
    !search || c.nom.toLowerCase().includes(search.toLowerCase()) || c.telephone.includes(search)
  );

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Clients</h1>
          <p className="text-gray-500 text-sm mt-1">
            {clients.length} client(s) au total · <span className="font-semibold text-amber-600">{clients.filter(c => c.est_vip).length} VIP</span>
          </p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm focus:outline-none transition-colors">
          <Plus size={16} /> Nouveau client
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-xl">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Rechercher par nom ou téléphone..."
          className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {['Client', 'Téléphone', 'Statut', 'Inscrit le', 'Actions'].map(h => (
                <th key={h} className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-16 text-center text-gray-400">
                  <Loader2 size={24} className="animate-spin mx-auto mb-2 text-blue-600" />Chargement des clients...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-16 text-center">
                  <Search size={48} className="mx-auto text-gray-300 mb-3 animate-pulse-slow" />
                  <p className="text-gray-500 text-sm font-semibold">Aucun client trouvé</p>
                  <button onClick={() => setShowModal(true)}
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm focus:outline-none">
                    <Plus size={14} /> Créer un client
                  </button>
                </td>
              </tr>
            ) : (
              filtered.map(client => (
                <tr key={client.id} className="hover:bg-gray-50/75 transition-colors cursor-pointer"
                  onClick={() => setSelected(client)}>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0 ${client.est_vip ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-sm' : 'bg-gradient-to-br from-blue-400 to-blue-600 shadow-sm'}`}>
                        {client.nom.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-sm leading-tight">{client.nom}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-sm text-gray-650 font-mono font-medium">{client.telephone}</td>
                  <td className="px-6 py-3.5">
                    {client.est_vip ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 rounded-full text-xs font-semibold">
                        <Star size={10} className="fill-amber-400 text-amber-400" /> VIP
                      </span>
                    ) : (
                      <span className="inline-block px-2.5 py-0.5 bg-gray-50 text-gray-500 border border-gray-150 rounded-full text-xs font-medium">Standard</span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-xs text-gray-400 font-semibold">
                    {new Date(client.date_inscription).toLocaleDateString('fr-FR', { dateStyle: 'medium' })}
                  </td>
                  <td className="px-6 py-3.5">
                    <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <ChevronRight size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <ClientPanel
          client={selected}
          onClose={() => setSelected(null)}
          onToggleVip={handleToggleVip}
        />
      )}

      {showModal && <ClientModal onClose={() => setShowModal(false)} onCreated={fetchClients} />}
    </div>
  );
}

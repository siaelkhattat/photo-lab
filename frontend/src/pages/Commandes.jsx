import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import {
  Plus, Search, X, Loader2, Star, Trash2, Pencil,
  Eye, Filter
} from 'lucide-react';

const STATUS_LABELS = {
  NOUVELLE: { label: 'Nouvelle', color: 'bg-blue-50 text-blue-700 border border-blue-100' },
  EN_ATTENTE: { label: 'En attente', color: 'bg-yellow-50 text-yellow-700 border border-yellow-100' },
  EN_COURS: { label: 'En cours', color: 'bg-orange-50 text-orange-700 border border-orange-100' },
  CONTROLE_QUALITE: { label: 'Ctrl. Qualité', color: 'bg-purple-50 text-purple-700 border border-purple-100' },
  PRETE: { label: 'Prête', color: 'bg-green-50 text-green-700 border border-green-100' },
  LIVREE: { label: 'Livrée', color: 'bg-gray-50 text-gray-600 border border-gray-100' },
  ANNULEE: { label: 'Annulée', color: 'bg-red-50 text-red-700 border border-red-100' },
};

const PRODUIT_LABELS = { tirage: 'Tirage', album: 'Album', developpement: 'Développement' };
const FORMAT_OPTIONS = ['10x15', '20x30', 'A4', 'A3', '20x20'];
const SURFACE_OPTIONS = ['brillant', 'mat', 'satine'];
const SURFACE_LABELS = { brillant: 'Brillant', mat: 'Mat', satine: 'Satiné' };

function StatusBadge({ statut }) {
  const s = STATUS_LABELS[statut] || { label: statut, color: 'bg-gray-50 text-gray-600 border border-gray-100' };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${s.color}`}>
      {s.label}
    </span>
  );
}

function Modal({ onClose, title, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-[560px] overflow-hidden animate-scaleIn">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">{title}</h2>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function CommandeFormFields({ form, setForm, clients, livePrice, loadingPrice }) {
  const [clientSearch, setClientSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const filtered = clients.filter(c =>
    c.nom.toLowerCase().includes(clientSearch.toLowerCase())
  );

  const selectedClient = clients.find(c => c.id === parseInt(form.client_id));

  return (
    <div className="space-y-4">
      {/* Client Selection */}
      <div className="relative">
        <label className="block text-sm font-semibold text-gray-700 mb-1">Client *</label>
        <input
          type="text"
          value={selectedClient ? selectedClient.nom : clientSearch}
          onChange={e => {
            setClientSearch(e.target.value);
            setShowDropdown(true);
            setForm(f => ({ ...f, client_id: '' }));
          }}
          onFocus={() => setShowDropdown(true)}
          placeholder="Rechercher un client..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        {showDropdown && filtered.length > 0 && !selectedClient && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
            {filtered.map(c => (
              <button
                type="button" key={c.id}
                onClick={() => {
                  setForm(f => ({ ...f, client_id: String(c.id) }));
                  setClientSearch('');
                  setShowDropdown(false);
                }}
                className="w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2 transition-colors border-b border-gray-50 last:border-0"
              >
                {c.est_vip && <Star size={12} className="text-amber-400 fill-amber-400 shrink-0" />}
                <span className="font-medium text-gray-700">{c.nom}</span>
                <span className="text-gray-400 text-xs ml-auto">{c.telephone}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Options */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Produit</label>
          <select value={form.produit} onChange={e => setForm(f => ({ ...f, produit: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            {Object.entries(PRODUIT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Format</label>
          <select value={form.format} onChange={e => setForm(f => ({ ...f, format: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            {FORMAT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Surface</label>
          <select value={form.surface} onChange={e => setForm(f => ({ ...f, surface: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            {SURFACE_OPTIONS.map(o => <option key={o} value={o}>{SURFACE_LABELS[o]}</option>)}
          </select>
        </div>
      </div>

      {/* Quantity & Express */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Quantité</label>
          <input type="number" min="1" value={form.quantite}
            onChange={e => setForm(f => ({ ...f, quantite: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="flex items-end pb-1">
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <div
              onClick={() => setForm(f => ({ ...f, est_express: !f.est_express }))}
              className={`w-10 h-5.5 rounded-full transition-colors relative shrink-0 ${form.est_express ? 'bg-red-500' : 'bg-gray-200'}`}
            >
              <div className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white shadow transition-transform ${form.est_express ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-sm font-semibold text-gray-700">Express (+30%)</span>
          </label>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1">Notes</label>
        <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
          rows={2} placeholder="Remarques optionnelles..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white" />
      </div>

      {/* Live Price Preview */}
      <div className={`p-4 rounded-lg border ${livePrice !== null ? 'border-blue-200 bg-blue-50' : 'border-gray-150 bg-gray-50'}`}>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-600">Prix total estimé</span>
          <span className="text-xl font-bold text-blue-600">
            {loadingPrice ? <Loader2 size={20} className="animate-spin text-blue-600" /> : livePrice !== null ? `${Number(livePrice).toFixed(2)} DH` : '—'}
          </span>
        </div>
        {form.est_express && <p className="text-xs text-red-500 mt-1 font-medium">+30% surcharge express incluse</p>}
        {selectedClient?.est_vip && <p className="text-xs text-amber-600 mt-1 font-medium">-10% remise VIP appliquée</p>}
      </div>
    </div>
  );
}

function NouvelleCommandeModal({ clients, onClose, onCreated }) {
  const [form, setForm] = useState({
    client_id: '',
    produit: 'tirage',
    format: '10x15',
    surface: 'brillant',
    quantite: 1,
    est_express: false,
    notes: '',
  });
  const [livePrice, setLivePrice] = useState(null);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [saving, setSaving] = useState(false);

  async function calcPrice() {
    if (!form.client_id || !form.produit || !form.format || !form.surface || !form.quantite) return;
    setLoadingPrice(true);
    try {
      const res = await api.post('/commandes/calculate_price/', {
        produit: form.produit,
        format: form.format,
        surface: form.surface,
        quantite: parseInt(form.quantite),
        est_express: form.est_express,
        client_id: parseInt(form.client_id),
      });
      setLivePrice(res.data.prix_total);
    } catch { setLivePrice(null); }
    finally { setLoadingPrice(false); }
  }

  useEffect(() => { calcPrice(); }, [form.produit, form.format, form.surface, form.quantite, form.est_express, form.client_id]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.client_id) return toast.error('Veuillez sélectionner un client');
    setSaving(true);
    try {
      await api.post('/commandes/', { ...form, client_id: parseInt(form.client_id), quantite: parseInt(form.quantite) });
      toast.success('Commande créée !');
      onCreated();
      onClose();
    } catch (err) {
      toast.error("Erreur lors de la création");
    } finally { setSaving(false); }
  }

  return (
    <Modal onClose={onClose} title="Nouvelle commande">
      <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
        <CommandeFormFields
          form={form}
          setForm={setForm}
          clients={clients}
          livePrice={livePrice}
          loadingPrice={loadingPrice}
        />
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 focus:outline-none transition-colors">
            Annuler
          </button>
          <button type="submit" disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2 focus:outline-none transition-colors">
            {saving && <Loader2 size={14} className="animate-spin text-white" />}
            Créer la commande
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ModifierCommandeModal({ commande, clients, onClose, onUpdated }) {
  const [form, setForm] = useState({
    client_id: String(commande.client?.id || ''),
    produit: commande.produit,
    format: commande.format,
    surface: commande.surface,
    quantite: commande.quantite,
    est_express: commande.est_express,
    notes: commande.notes || '',
    statut: commande.statut,
  });
  const [livePrice, setLivePrice] = useState(commande.prix_total);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [saving, setSaving] = useState(false);

  async function calcPrice() {
    if (!form.client_id || !form.produit || !form.format || !form.surface || !form.quantite) return;
    setLoadingPrice(true);
    try {
      const res = await api.post('/commandes/calculate_price/', {
        produit: form.produit,
        format: form.format,
        surface: form.surface,
        quantite: parseInt(form.quantite),
        est_express: form.est_express,
        client_id: parseInt(form.client_id),
      });
      setLivePrice(res.data.prix_total);
    } catch { setLivePrice(null); }
    finally { setLoadingPrice(false); }
  }

  useEffect(() => { calcPrice(); }, [form.produit, form.format, form.surface, form.quantite, form.est_express, form.client_id]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.client_id) return toast.error('Veuillez sélectionner un client');
    setSaving(true);
    try {
      await api.patch(`/commandes/${commande.id}/`, {
        ...form,
        client_id: parseInt(form.client_id),
        quantite: parseInt(form.quantite)
      });
      toast.success('Commande modifiée !');
      onUpdated();
      onClose();
    } catch (err) {
      toast.error("Erreur lors de la modification");
    } finally { setSaving(false); }
  }

  return (
    <Modal onClose={onClose} title={`Modifier Commande ${commande.numero}`}>
      <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
        {/* Status selection allowed when modifying */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Statut</label>
          <select value={form.statut} onChange={e => setForm(f => ({ ...f, statut: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>

        <CommandeFormFields
          form={form}
          setForm={setForm}
          clients={clients}
          livePrice={livePrice}
          loadingPrice={loadingPrice}
        />
        
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 focus:outline-none transition-colors">
            Annuler
          </button>
          <button type="submit" disabled={saving}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2 focus:outline-none transition-colors">
            {saving && <Loader2 size={14} className="animate-spin text-white" />}
            Enregistrer
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function Commandes() {
  const [commandes, setCommandes] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editCommande, setEditCommande] = useState(null);
  const [detail, setDetail] = useState(null);

  async function fetchData() {
    setLoading(true);
    try {
      const [cmdRes, cliRes] = await Promise.all([api.get('/commandes/'), api.get('/clients/')]);
      setCommandes(cmdRes.data);
      setClients(cliRes.data);
    } catch (e) { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchData(); }, []);

  async function handleAnnuler(id) {
    if (!window.confirm('Annuler cette commande ?')) return;
    try {
      await api.delete(`/commandes/${id}/`);
      toast.success('Commande annulée');
      fetchData();
    } catch { toast.error('Erreur'); }
  }

  const filtered = commandes.filter(c => {
    const matchSearch = !search || c.numero.toLowerCase().includes(search.toLowerCase()) || c.client?.nom.toLowerCase().includes(search.toLowerCase());
    const matchStatut = !filterStatut || c.statut === filterStatut;
    return matchSearch && matchStatut;
  });

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Commandes</h1>
        <p className="text-gray-500 text-sm mt-1">{commandes.length} commande(s) au total</p>
      </div>

      {/* Filters Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex flex-1 w-full max-w-2xl gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher numéro, client..."
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            />
          </div>
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={filterStatut}
              onChange={e => setFilterStatut(e.target.value)}
              className="pl-9 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white appearance-none cursor-pointer"
            >
              <option value="">Tous les statuts</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm focus:outline-none transition-colors"
        >
          <Plus size={16} /> Nouvelle commande
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Numéro</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Produit</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Format</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Quantité</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Prix</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Statut</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Express</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-gray-400">
                    <Loader2 size={24} className="animate-spin mx-auto mb-2 text-blue-600" />
                    Chargement des commandes...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center">
                    <ShoppingBag size={48} className="mx-auto text-gray-300 mb-3 animate-pulse-slow" />
                    <p className="text-gray-500 text-sm font-semibold">Aucune commande trouvée</p>
                    <button
                      onClick={() => setShowModal(true)}
                      className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm focus:outline-none transition-all"
                    >
                      <Plus size={14} /> Créer une commande
                    </button>
                  </td>
                </tr>
              ) : (
                filtered.map(cmd => (
                  <tr key={cmd.id} className="hover:bg-gray-50/75 transition-colors">
                    <td className="px-6 py-3.5 font-mono text-sm font-semibold text-gray-800">
                      {cmd.numero}
                    </td>
                    <td className="px-6 py-3.5 text-sm text-gray-700">
                      <div className="flex items-center gap-1.5">
                        {cmd.client?.est_vip && <Star size={12} className="text-amber-400 fill-amber-400 shrink-0" />}
                        <span className="truncate max-w-[120px] inline-block">{cmd.client?.nom}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-sm text-gray-600">
                      {PRODUIT_LABELS[cmd.produit] || cmd.produit}
                    </td>
                    <td className="px-6 py-3.5 text-sm text-gray-600">
                      {cmd.format}
                    </td>
                    <td className="px-6 py-3.5 text-sm font-medium text-gray-700">
                      {cmd.quantite}
                    </td>
                    <td className="px-6 py-3.5 text-sm font-bold text-gray-800">
                      {Number(cmd.prix_total).toFixed(2)} DH
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge statut={cmd.statut} />
                    </td>
                    <td className="px-6 py-3.5">
                      {cmd.est_express ? (
                        <span className="inline-block bg-red-50 text-red-600 px-2 py-0.5 rounded-full text-xs font-semibold border border-red-100">
                          EXPRESS
                        </span>
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-gray-500 font-medium">
                      {new Date(cmd.date_creation).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setDetail(cmd)} title="Voir détails"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Eye size={15} />
                        </button>
                        <button onClick={() => setEditCommande(cmd)} title="Modifier"
                          className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors">
                          <Pencil size={15} />
                        </button>
                        {cmd.statut !== 'ANNULEE' && cmd.statut !== 'LIVREE' ? (
                          <button onClick={() => handleAnnuler(cmd.id)} title="Annuler"
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 size={15} />
                          </button>
                        ) : (
                          <div className="w-[30px]" />
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Panel */}
      {detail && (
        <div className="fixed inset-0 z-50 flex justify-end bg-gray-900/35 backdrop-blur-sm"
          onClick={() => setDetail(null)}>
          <div className="bg-white w-96 h-full shadow-2xl overflow-y-auto animate-slideInRight"
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
              <h2 className="font-bold text-gray-800">Détail commande</h2>
              <button onClick={() => setDetail(null)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 space-y-5">
              <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-100/50">
                <p className="font-mono font-bold text-blue-700 text-lg">{detail.numero}</p>
                <div className="mt-1.5">
                  <StatusBadge statut={detail.statut} />
                </div>
              </div>
              
              <div className="space-y-3">
                {[
                  ['Client', `${detail.client?.nom}${detail.client?.est_vip ? ' ⭐ VIP' : ''}`],
                  ['Téléphone', detail.client?.telephone],
                  ['Produit', PRODUIT_LABELS[detail.produit] || detail.produit],
                  ['Format', detail.format],
                  ['Surface', SURFACE_LABELS[detail.surface] || detail.surface],
                  ['Quantité', detail.quantite],
                  ['Express', detail.est_express ? 'Oui (+30%)' : 'Non'],
                  ['Score priorité', detail.score_priorite],
                  ['Prix total', `${Number(detail.prix_total).toFixed(2)} DH`],
                  ['Date', new Date(detail.date_creation).toLocaleDateString('fr-FR', { dateStyle: 'long' })],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between text-sm border-b border-gray-50 pb-2 last:border-b-0 last:pb-0">
                    <span className="text-gray-400 font-medium">{k}</span>
                    <span className="font-semibold text-gray-800">{v}</span>
                  </div>
                ))}
              </div>
              
              {detail.notes && (
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-xs text-gray-400 font-semibold mb-1 uppercase tracking-wider">Notes</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{detail.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <NouvelleCommandeModal clients={clients} onClose={() => setShowModal(false)} onCreated={fetchData} />
      )}

      {editCommande && (
        <ModifierCommandeModal
          commande={editCommande}
          clients={clients}
          onClose={() => setEditCommande(null)}
          onUpdated={fetchData}
        />
      )}
    </div>
  );
}

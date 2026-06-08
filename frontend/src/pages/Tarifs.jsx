import React, { useEffect, useState } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { Pencil, Check, X, Plus, Trash2, Loader2, Calculator, Tag } from 'lucide-react';

const PRODUIT_OPTIONS = ['tirage', 'album', 'developpement'];
const FORMAT_OPTIONS = ['10x15', '20x30', 'A4', 'A3', '20x20'];
const SURFACE_OPTIONS = ['brillant', 'mat', 'satine'];
const PRODUIT_LABELS = { tirage: 'Tirage', album: 'Album', developpement: 'Développement' };
const SURFACE_LABELS = { brillant: 'Brillant', mat: 'Mat', satine: 'Satiné' };

function AjouterTarifModal({ onClose, onCreated }) {
  const [newTarif, setNewTarif] = useState({ produit: 'tirage', format: '10x15', surface: 'brillant', prix_unitaire: '' });
  const [saving, setSaving] = useState(false);

  async function handleAdd(e) {
    e.preventDefault();
    if (!newTarif.prix_unitaire || isNaN(newTarif.prix_unitaire) || Number(newTarif.prix_unitaire) < 0) {
      return toast.error('Prix requis et doit être positif');
    }
    setSaving(true);
    try {
      await api.post('/tarifs/', { ...newTarif, prix_unitaire: parseFloat(newTarif.prix_unitaire) });
      toast.success('Tarif ajouté !');
      onCreated();
      onClose();
    } catch (err) {
      if (err.response?.status === 400) toast.error('Ce tarif existe déjà');
      else toast.error('Erreur ajout');
    } finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-[560px] overflow-hidden animate-scaleIn">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Tag size={18} className="text-blue-500" />
            Nouveau tarif
          </h2>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleAdd} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Produit *</label>
            <select value={newTarif.produit} onChange={e => setNewTarif(n => ({ ...n, produit: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              {PRODUIT_OPTIONS.map(o => <option key={o} value={o}>{PRODUIT_LABELS[o]}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Format *</label>
              <select value={newTarif.format} onChange={e => setNewTarif(n => ({ ...n, format: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                {FORMAT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Surface *</label>
              <select value={newTarif.surface} onChange={e => setNewTarif(n => ({ ...n, surface: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                {SURFACE_OPTIONS.map(o => <option key={o} value={o}>{SURFACE_LABELS[o]}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Prix unitaire (DH) *</label>
            <input type="number" min="0" step="0.01" value={newTarif.prix_unitaire}
              onChange={e => setNewTarif(n => ({ ...n, prix_unitaire: e.target.value }))}
              placeholder="0.00" required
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

export default function Tarifs() {
  const [tarifs, setTarifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Simulator State
  const [sim, setSim] = useState({ produit: 'tirage', format: '10x15', surface: 'brillant', quantite: 10, est_express: false, est_vip: false });
  const [simResult, setSimResult] = useState(null);

  async function fetchTarifs() {
    setLoading(true);
    try {
      const res = await api.get('/tarifs/');
      setTarifs(res.data);
    } catch { toast.error('Erreur chargement'); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchTarifs(); }, []);

  async function handleEditSave(tarif) {
    if (!editPrice || isNaN(editPrice)) return toast.error('Prix invalide');
    try {
      await api.patch(`/tarifs/${tarif.id}/`, { prix_unitaire: parseFloat(editPrice) });
      toast.success('Tarif mis à jour');
      setEditing(null);
      fetchTarifs();
    } catch { toast.error('Erreur modification'); }
  }

  async function handleDelete(id) {
    if (!window.confirm('Supprimer ce tarif ?')) return;
    try {
      await api.delete(`/tarifs/${id}/`);
      toast.success('Tarif supprimé');
      fetchTarifs();
    } catch { toast.error('Erreur suppression'); }
  }

  async function handleSimulate() {
    try {
      const tarif = tarifs.find(t => t.produit === sim.produit && t.format === sim.format && t.surface === sim.surface);
      if (!tarif) { setSimResult({ error: 'Aucun tarif trouvé pour cette combinaison' }); return; }
      let prix = parseFloat(tarif.prix_unitaire) * parseInt(sim.quantite);
      if (sim.est_express) prix *= 1.3;
      if (sim.est_vip) prix *= 0.9;
      setSimResult({ prix: prix.toFixed(2) });
    } catch { toast.error('Erreur simulation'); }
  }

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Grille des Tarifs</h1>
          <p className="text-gray-500 text-sm mt-1">{tarifs.length} tarif(s) configuré(s)</p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm focus:outline-none transition-colors">
          <Plus size={16} /> Ajouter un tarif
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Produit</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Format</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Surface</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Prix unitaire</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-gray-400">
                    <Loader2 size={24} className="animate-spin mx-auto mb-2 text-blue-600" />Chargement des tarifs...
                  </td>
                </tr>
              ) : tarifs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center">
                    <Tag size={48} className="mx-auto text-gray-300 mb-3 animate-pulse-slow" />
                    <p className="text-gray-500 text-sm font-semibold">Aucun tarif configuré</p>
                    <button onClick={() => setShowModal(true)}
                      className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm focus:outline-none">
                      <Plus size={14} /> Ajouter un tarif
                    </button>
                  </td>
                </tr>
              ) : (
                tarifs.map(tarif => (
                  <tr key={tarif.id} className="hover:bg-gray-50/75 transition-colors">
                    <td className="px-6 py-3.5 text-sm font-bold text-gray-800">{PRODUIT_LABELS[tarif.produit]}</td>
                    <td className="px-6 py-3.5 text-sm text-gray-600 font-semibold">{tarif.format}</td>
                    <td className="px-6 py-3.5 text-sm text-gray-600">{SURFACE_LABELS[tarif.surface]}</td>
                    <td className="px-6 py-3.5">
                      {editing === tarif.id ? (
                        <div className="flex items-center gap-2">
                          <input type="number" min="0" step="0.01" value={editPrice}
                            onChange={e => setEditPrice(e.target.value)}
                            className="w-24 px-2 py-1 border border-blue-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            autoFocus />
                          <button onClick={() => handleEditSave(tarif)}
                            className="p-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors">
                            <Check size={13} />
                          </button>
                          <button onClick={() => setEditing(null)}
                            className="p-1.5 bg-gray-50 text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
                            <X size={13} />
                          </button>
                        </div>
                      ) : (
                        <span className="font-bold text-gray-800">{parseFloat(tarif.prix_unitaire).toFixed(2)} DH</span>
                      )}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => { setEditing(tarif.id); setEditPrice(tarif.prix_unitaire); }} title="Modifier"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => handleDelete(tarif.id)} title="Supprimer"
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pricing Simulator */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
        <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
          <Calculator size={20} className="text-blue-500 shrink-0" />
          Simulateur de prix
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Produit</label>
            <select value={sim.produit} onChange={e => setSim(s => ({ ...s, produit: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              {PRODUIT_OPTIONS.map(o => <option key={o} value={o}>{PRODUIT_LABELS[o]}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Format</label>
            <select value={sim.format} onChange={e => setSim(s => ({ ...s, format: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              {FORMAT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Surface</label>
            <select value={sim.surface} onChange={e => setSim(s => ({ ...s, surface: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
              {SURFACE_OPTIONS.map(o => <option key={o} value={o}>{SURFACE_LABELS[o]}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Quantité</label>
            <input type="number" min="1" value={sim.quantite} onChange={e => setSim(s => ({ ...s, quantite: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
          </div>
          <div className="flex gap-4 pb-2.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-650 cursor-pointer select-none">
              <input type="checkbox" checked={sim.est_express} onChange={e => setSim(s => ({ ...s, est_express: e.target.checked }))} className="w-4 h-4 rounded text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer" />
              Express (+30%)
            </label>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-650 cursor-pointer select-none">
              <input type="checkbox" checked={sim.est_vip} onChange={e => setSim(s => ({ ...s, est_vip: e.target.checked }))} className="w-4 h-4 rounded text-amber-500 border-gray-300 focus:ring-amber-500 cursor-pointer" />
              VIP (-10%)
            </label>
          </div>
          <button onClick={handleSimulate}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 shadow-sm focus:outline-none transition-all cursor-pointer">
            Calculer
          </button>
        </div>
        
        {simResult && (
          <div className={`p-4 rounded-lg border-2 ${simResult.error ? 'border-red-200 bg-red-50 text-red-700' : 'border-blue-200 bg-blue-50'} animate-fadeIn`}>
            {simResult.error ? (
              <p className="text-sm font-semibold">{simResult.error}</p>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-600">Estimation du prix total</span>
                <span className="text-2xl font-black text-blue-650">{simResult.prix} DH</span>
              </div>
            )}
          </div>
        )}
      </div>

      {showModal && <AjouterTarifModal onClose={() => setShowModal(false)} onCreated={fetchTarifs} />}
    </div>
  );
}

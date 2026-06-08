import React, { useEffect, useState } from 'react';
import api from '../api';
import {
  ShoppingBag, Clock, CheckCircle2, AlertTriangle,
  TrendingUp, ArrowUp, Loader2, RefreshCw, Star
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

const NIVEAU_CONFIG = {
  critical: { label: 'Critique', color: 'bg-red-50 text-red-700 border border-red-100', dot: 'bg-red-500', bar: 'bg-red-500' },
  low: { label: 'Bas', color: 'bg-amber-50 text-amber-700 border border-amber-100', dot: 'bg-amber-500', bar: 'bg-amber-400' },
  ok: { label: 'OK', color: 'bg-green-50 text-green-700 border border-green-100', dot: 'bg-green-500', bar: 'bg-green-500' },
};

function StatCard({ icon: Icon, label, value, sub, colorClass, borderClass, loading }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between border-l-4 ${borderClass} animate-fadeIn h-[100px] shrink-0`}>
      <div className="min-w-0 pr-2">
        <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider truncate">{label}</p>
        <p className="text-2xl font-bold text-gray-800 mt-1 truncate">
          {loading ? <Loader2 size={24} className="animate-spin text-gray-400" /> : value}
        </p>
        {sub && <p className="text-gray-400 text-xs mt-0.5 truncate">{sub}</p>}
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${colorClass}`}>
        <Icon size={24} />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [queue, setQueue] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchAll() {
    setLoading(true);
    try {
      const [statsRes, queueRes, stocksRes] = await Promise.all([
        api.get('/dashboard/stats/'),
        api.get('/commandes/queue/'),
        api.get('/stocks/'),
      ]);
      setStats(statsRes.data);
      setQueue(queueRes.data.slice(0, 5));
      setStocks(stocksRes.data.filter(s => s.niveau !== 'ok'));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAll();
  }, []);

  const mainStats = [
    {
      icon: ShoppingBag,
      label: "Commandes aujourd'hui",
      value: stats?.commandes_aujourd_hui ?? '—',
      borderClass: 'border-l-blue-600',
      colorClass: 'bg-blue-50 text-blue-600',
    },
    {
      icon: Clock,
      label: 'En cours',
      value: stats?.en_cours ?? '—',
      borderClass: 'border-l-orange-500',
      colorClass: 'bg-orange-50 text-orange-500',
    },
    {
      icon: CheckCircle2,
      label: 'Prêtes',
      value: stats?.pretes ?? '—',
      borderClass: 'border-l-green-500',
      colorClass: 'bg-green-50 text-green-500',
    },
    {
      icon: AlertTriangle,
      label: 'Alertes stock',
      value: stats?.alertes_stock ?? '—',
      borderClass: 'border-l-red-500',
      colorClass: 'bg-red-50 text-red-500',
    },
  ];

  const caCard = {
    icon: TrendingUp,
    label: "Chiffre d'affaires jour",
    value: stats ? `${stats.chiffre_affaires_jour.toFixed(2)} DH` : '—',
    borderClass: 'border-l-purple-500',
    colorClass: 'bg-purple-50 text-purple-500',
  };

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Tableau de bord</h1>
          <p className="text-gray-500 text-sm mt-1">Vue d'ensemble de l'activité du laboratoire</p>
        </div>
        <button
          onClick={fetchAll}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-all shadow-sm focus:outline-none"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          Actualiser
        </button>
      </div>

      {/* 4 Stat Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {mainStats.map((card, i) => (
          <StatCard key={i} {...card} loading={loading} />
        ))}
      </div>

      {/* Main Sections Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column: Priority Queue */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-800">File de priorité (Top 5)</h2>
              <ArrowUp size={16} className="text-gray-400" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Rang</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Numéro</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Score</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Montant</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Express</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-gray-400">
                        <Loader2 size={24} className="animate-spin mx-auto mb-2 text-blue-600" />
                        Chargement...
                      </td>
                    </tr>
                  ) : queue.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-gray-400 font-medium">
                        Aucune commande active
                      </td>
                    </tr>
                  ) : (
                    queue.map((cmd, i) => {
                      const s = STATUS_LABELS[cmd.statut] || { label: cmd.statut, color: 'bg-gray-50 text-gray-600 border border-gray-100' };
                      return (
                        <tr key={cmd.id} className="hover:bg-gray-50/75 transition-colors">
                          <td className="px-6 py-3.5">
                            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              i === 0 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'
                            }`}>{i + 1}</span>
                          </td>
                          <td className="px-6 py-3.5 font-mono text-sm font-semibold text-gray-800">
                            {cmd.numero}
                          </td>
                          <td className="px-6 py-3.5 text-sm text-gray-700">
                            <div className="flex items-center gap-1.5">
                              {cmd.client?.est_vip && <Star size={12} className="text-amber-400 fill-amber-400 shrink-0" />}
                              <span className="truncate max-w-[120px] inline-block">{cmd.client?.nom}</span>
                            </div>
                          </td>
                          <td className="px-6 py-3.5">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${s.color}`}>
                              {s.label}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-sm font-semibold text-gray-600">
                            {cmd.score_priorite}
                          </td>
                          <td className="px-6 py-3.5 text-sm font-bold text-gray-700">
                            {Number(cmd.prix_total).toFixed(2)} DH
                          </td>
                          <td className="px-6 py-3.5">
                            {cmd.est_express ? (
                              <span className="inline-block bg-red-50 text-red-600 px-2 py-0.5 rounded-full text-xs font-medium border border-red-100">
                                EXPRESS
                              </span>
                            ) : (
                              <span className="text-gray-300">—</span>
                            )}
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

        {/* Right Column: Chiffre d'affaires + Stock Alerts */}
        <div className="space-y-6">
          {/* CA Stat Card */}
          <StatCard {...caCard} loading={loading} />

          {/* Stock Alerts Card */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
              <AlertTriangle size={16} className="text-red-500" />
              <h2 className="font-bold text-gray-800">Alertes Stocks</h2>
            </div>
            <div className="divide-y divide-gray-100">
              {loading ? (
                <div className="py-12 text-center text-gray-400">
                  <Loader2 size={24} className="animate-spin mx-auto mb-2 text-blue-600" />
                  Chargement...
                </div>
              ) : stocks.length === 0 ? (
                <div className="py-12 text-center text-gray-400 flex flex-col items-center justify-center">
                  <CheckCircle2 size={36} className="mb-2 text-emerald-500" />
                  <span className="text-sm font-medium">Tous les stocks sont OK</span>
                </div>
              ) : (
                stocks.map(stock => {
                  const cfg = NIVEAU_CONFIG[stock.niveau];
                  return (
                    <div key={stock.id} className="p-5 hover:bg-gray-50/50 transition-colors">
                      <div className="flex items-center justify-between mb-1.5">
                        <p className="font-bold text-sm text-gray-800">{stock.materiau}</p>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                          {cfg.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">{stock.type_detail}</p>
                      
                      {/* Quantities info */}
                      <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                        <span>Quantité: <strong className="text-gray-700">{stock.quantite_actuelle} {stock.unite}</strong></span>
                        <span>Seuil: {stock.seuil_alerte} {stock.unite}</span>
                      </div>

                      {/* Thin Progress bar */}
                      <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${cfg.bar}`}
                          style={{ width: `${Math.min(100, (stock.quantite_actuelle / (stock.seuil_alerte * 2)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

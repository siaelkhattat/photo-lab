import React, { useState, useRef } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { Upload, Wand2, CheckCircle2, XCircle, Loader2, ImageIcon, RotateCcw } from 'lucide-react';

function ScoreGauge({ score }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444';
  return (
    <div className="flex flex-col items-center">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#f3f4f6" strokeWidth="10" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dashoffset 1s ease' }} />
        <text x="60" y="56" textAnchor="middle" dominantBaseline="middle"
          fill={color} fontSize="22" fontWeight="bold">{score}%</text>
        <text x="60" y="78" textAnchor="middle" fill="#9ca3af" fontSize="9" fontWeight="bold" className="uppercase tracking-wider">Score IA</text>
      </svg>
    </div>
  );
}

export default function CorrectionIA() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [validated, setValidated] = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  function handleFile(f) {
    if (!f || !f.type.startsWith('image/')) return toast.error('Fichier image requis');
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setValidated(null);
  }

  async function handleAnalyse() {
    if (!file) return toast.error('Sélectionnez une image');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/ai/correction/', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
      toast.success('Analyse terminée !');
    } catch {
      toast.error('Erreur analyse IA');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setFile(null); setPreview(null); setResult(null); setValidated(null);
  }

  return (
    <div className="animate-fadeIn space-y-6 max-w-6xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Correction IA</h1>
        <p className="text-gray-500 text-sm mt-1">Analyse et correction automatique des tirages photo</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left Column: Upload */}
        <div className="space-y-4">
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); }}
            onClick={() => !preview && inputRef.current.click()}
            className={`border-2 border-dashed rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center p-6 bg-white min-h-[300px] shadow-sm
              ${dragging ? 'border-blue-500 bg-blue-50/50' : preview ? 'border-gray-200' : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50/20'}`}
          >
            {preview ? (
              <div className="w-full h-full flex flex-col items-center justify-center">
                <img src={preview} alt="Original" className="max-h-[260px] rounded-lg object-contain shadow-sm border border-gray-100" />
                <p className="text-xs text-gray-400 mt-2 font-medium">Image originale chargée</p>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 rounded-xl bg-blue-50 flex items-center justify-center mb-4 text-blue-600">
                  <Upload size={28} />
                </div>
                <p className="text-gray-750 font-bold text-base">Glissez une photo ici</p>
                <p className="text-gray-400 text-xs mt-1.5 font-medium">ou cliquez pour parcourir</p>
                <p className="text-gray-300 text-[10px] mt-2.5 uppercase tracking-wider font-semibold">JPG, PNG, TIFF — Max 10 MB</p>
              </>
            )}
          </div>
          <input ref={inputRef} type="file" accept="image/*" className="hidden"
            onChange={e => handleFile(e.target.files[0])} />

          {preview && (
            <div className="flex gap-3">
              <button onClick={handleAnalyse} disabled={loading}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-semibold text-sm hover:bg-blue-700 disabled:opacity-60 transition-all shadow-sm focus:outline-none cursor-pointer">
                {loading ? <Loader2 size={16} className="animate-spin text-white" /> : <Wand2 size={16} />}
                {loading ? 'Analyse en cours...' : 'Analyser avec IA'}
              </button>
              <button onClick={reset} title="Réinitialiser"
                className="px-3.5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all focus:outline-none cursor-pointer">
                <RotateCcw size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Results Panel (only visible after analysis) */}
        {result && (
          <div className="bg-white border border-gray-100 shadow-sm rounded-xl p-6 space-y-6 animate-fadeIn">
            <div>
              <h3 className="font-bold text-gray-800 text-base mb-1">Résultats de l'analyse</h3>
              <p className="text-gray-400 text-xs">Comparatif avant/après et actions recommandées</p>
            </div>

            {/* Before / After Images Side-by-Side */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Avant (Original)</span>
                <div className="bg-gray-50 border border-gray-100 rounded-lg p-2 flex items-center justify-center aspect-[4/3] overflow-hidden">
                  <img src={preview} alt="Before" className="max-h-full max-w-full object-contain rounded" />
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Après (Corrigée)</span>
                <div className="bg-gray-50 border border-gray-100 rounded-lg p-2 flex items-center justify-center aspect-[4/3] overflow-hidden">
                  <img src={preview} alt="After" style={{ filter: result.filter_css }} className="max-h-full max-w-full object-contain rounded transition-all duration-700" />
                </div>
              </div>
            </div>

            <div className="text-[10px] text-center text-gray-400 font-mono bg-gray-50 rounded-lg px-3 py-2 border border-gray-100/50">
              Filtre CSS appliqué: {result.filter_css}
            </div>

            {/* Correction Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              {/* Score Gauge */}
              <div className="flex flex-col items-center justify-center bg-gray-50/50 border border-gray-100 rounded-xl p-4">
                <ScoreGauge score={result.score} />
              </div>

              {/* Corrections applied list */}
              <div className="bg-gray-50/50 border border-gray-100 rounded-xl p-4 space-y-3">
                <h4 className="font-bold text-sm text-gray-700 flex items-center gap-1.5">
                  <Wand2 size={15} className="text-blue-500 shrink-0" /> Corrections appliquées
                </h4>
                <ul className="space-y-2">
                  {result.corrections.map((c, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs text-gray-600 font-semibold">
                      <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Verdict and Decisions */}
            <div className="border-t border-gray-100 pt-4 flex flex-col justify-end">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2.5">Décision finale</span>
              {validated === null ? (
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => { setValidated(true); toast.success('Correction validée ✅'); }}
                    className="flex items-center justify-center gap-1.5 py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold transition-all shadow-sm focus:outline-none cursor-pointer">
                    <CheckCircle2 size={15} /> Valider
                  </button>
                  <button onClick={() => { setValidated(false); toast.error('Correction rejetée'); }}
                    className="flex items-center justify-center gap-1.5 py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition-all shadow-sm focus:outline-none cursor-pointer">
                    <XCircle size={15} /> Rejeter
                  </button>
                </div>
              ) : validated ? (
                <div className="p-3.5 bg-green-50 border border-green-200 rounded-lg text-center flex items-center justify-center gap-2 text-green-700">
                  <CheckCircle2 size={18} className="text-green-600" />
                  <span className="font-bold text-sm">Correction validée</span>
                </div>
              ) : (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-center flex items-center justify-center gap-2 text-red-700">
                  <XCircle size={18} className="text-red-600" />
                  <span className="font-bold text-sm">Correction rejetée</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

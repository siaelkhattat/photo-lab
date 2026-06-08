import React, { useState, useRef } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import { Upload, CheckCircle2, AlertTriangle, Loader2, RotateCcw } from 'lucide-react';

function ScoreGauge({ score, verdict }) {
  const r = 68;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = verdict === 'valide' ? '#10b981' : '#ef4444';
  return (
    <div className="flex flex-col items-center">
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={r} fill="none" stroke="#f3f4f6" strokeWidth="11" />
        <circle cx="80" cy="80" r={r} fill="none" stroke={color} strokeWidth="11"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 80 80)"
          style={{ transition: 'stroke-dashoffset 1.2s ease' }} />
        <text x="80" y="75" textAnchor="middle" dominantBaseline="middle"
          fill={color} fontSize="28" fontWeight="bold">{score}%</text>
        <text x="80" y="100" textAnchor="middle" fill="#9ca3af" fontSize="9" fontWeight="bold" className="uppercase tracking-wider">Qualité</text>
      </svg>
    </div>
  );
}

export default function QualiteIA() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  function handleFile(f) {
    if (!f || !f.type.startsWith('image/')) return toast.error('Fichier image requis');
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  }

  async function handleAnalyse() {
    if (!file) return toast.error('Sélectionnez une image');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/ai/qualite/', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
      if (res.data.verdict === 'valide') {
        toast.success(res.data.message);
      } else {
        toast.error(res.data.message);
      }
    } catch {
      toast.error('Erreur analyse qualité');
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setFile(null); setPreview(null); setResult(null);
  }

  const isValide = result?.verdict === 'valide';

  return (
    <div className="animate-fadeIn space-y-6 max-w-5xl mx-auto">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Contrôle Qualité IA</h1>
        <p className="text-gray-500 text-sm mt-1">Détection automatique des défauts de tirage</p>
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
              ${dragging ? 'border-purple-500 bg-purple-50/50' : preview ? 'border-gray-200' : 'border-gray-300 hover:border-purple-500 hover:bg-purple-50/20'}`}
          >
            {preview ? (
              <div className="w-full h-full flex flex-col items-center justify-center">
                <img src={preview} alt="Original" className="max-h-[260px] rounded-lg object-contain shadow-sm border border-gray-100" />
                <p className="text-xs text-gray-400 mt-2 font-medium">Image chargée prête pour analyse</p>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 rounded-xl bg-purple-50 flex items-center justify-center mb-4 text-purple-600">
                  <Upload size={28} />
                </div>
                <p className="text-gray-755 font-bold text-base">Glissez une photo ici</p>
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
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-600 text-white rounded-lg font-semibold text-sm hover:bg-purple-700 disabled:opacity-60 transition-all shadow-sm focus:outline-none cursor-pointer">
                {loading ? <Loader2 size={16} className="animate-spin text-white" /> : <CheckCircle2 size={16} />}
                {loading ? 'Analyse en cours...' : 'Analyser la qualité'}
              </button>
              <button onClick={reset} title="Réinitialiser"
                className="px-3.5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all focus:outline-none cursor-pointer">
                <RotateCcw size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Results Panel (appears only after analysis) */}
        {result && (
          <div className="bg-white border border-gray-100 shadow-sm rounded-xl p-6 flex flex-col justify-between min-h-[360px] animate-fadeIn">
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-gray-800 text-base mb-1">Résultat du contrôle</h3>
                <p className="text-gray-400 text-xs">Diagnostic automatique de la qualité du tirage</p>
              </div>

              {/* Circular Gauge */}
              <div className="flex justify-center bg-gray-50/50 border border-gray-100 rounded-xl p-4">
                <ScoreGauge score={result.score} verdict={result.verdict} />
              </div>

              {/* Defauts list (only if verdict is defaut) */}
              {result.verdict !== 'valide' && result.defauts && (
                <div className="bg-red-50/50 border border-red-100 rounded-xl p-4 space-y-2">
                  <h4 className="font-bold text-xs text-red-750 uppercase tracking-wider">Défauts détectés</h4>
                  <ul className="space-y-1.5">
                    {result.defauts.map((d, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-red-650 font-semibold animate-fadeIn">
                        <AlertTriangle size={13} className="shrink-0 text-red-550" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Verdict Banner at the bottom */}
            <div className={`mt-6 flex items-center gap-3.5 p-4 rounded-lg border ${
              isValide
                ? 'bg-green-50 border-green-200 text-green-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              {isValide
                ? <CheckCircle2 size={22} className="text-green-600 shrink-0" />
                : <AlertTriangle size={22} className="text-red-600 shrink-0" />}
              <div>
                <p className="font-bold text-sm leading-snug">{result.message}</p>
                <p className="text-[11px] opacity-75 mt-0.5 font-semibold">Classification: <strong>{result.classification}</strong></p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client"

import { useState, useTransition } from "react";
import { analyzeWebsite, AnalysisResponse } from "../app/actions/analyze";

export default function AnalyzeForm() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<AnalysisResponse["data"] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const response = await analyzeWebsite(formData);

      if (response.success && response.data) {
        setResult(response.data);
      } else {
        setErrorMessage(response.error || "Error al procesar la solicitud.");
      }
    });
  };

  return (
    // 🟢 Tarjeta negra con borde verde esmeralda y sombra sutil
    <div className="bg-black p-6 sm:p-8 rounded-2xl shadow-2xl border border-emerald-500/30 hover:border-emerald-500/60 transition-all">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <input
          type="url"
          name="url"
          required
          placeholder="https://ejemplo.com"
          // 🟢 Input negro con foco en verde neón
          className="flex-1 px-4 py-3 rounded-xl border border-emerald-900/60 bg-zinc-950 text-emerald-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
        />
        <button
          type="submit"
          disabled={isPending}
          // 🟢 Botón verde neón brillante
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl disabled:opacity-50 transition-all cursor-pointer flex items-center justify-center min-w-[120px] shadow-[0_0_15px_rgba(16,185,129,0.3)]"
        >
          {isPending ? "Analizando..." : "Auditar"}
        </button>
      </form>

      {errorMessage && (
        <div className="mt-4 p-3 bg-red-950/60 text-red-400 text-sm rounded-lg border border-red-800/50">
          {errorMessage}
        </div>
      )}

      {/* Resultados del Análisis */}
      {result && (
        <div className="mt-8 border-t border-emerald-950 pt-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">Resultado de la auditoría</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-emerald-400/80">Puntaje:</span>
              <span className={`text-xl font-extrabold px-3 py-1 rounded-lg border ${
                result.score >= 80 
                  ? "bg-emerald-950 text-emerald-400 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]" 
                  : "bg-amber-950 text-amber-400 border-amber-500/50"
              }`}>
                {result.score}/100
              </span>
            </div>
          </div>

          <p className="text-zinc-300 mb-6 bg-zinc-950 p-4 rounded-xl border border-emerald-900/40 text-sm leading-relaxed">
            {result.summary}
          </p>

          <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider mb-3">
            Detalles detectados:
          </h3>
          <ul className="space-y-2">
            {result.issues.map((issue, index) => (
              <li
                key={index}
                className={`p-3 rounded-lg text-sm font-medium flex items-center gap-2 border ${
                  issue.type === "error"
                    ? "bg-red-950/30 text-red-400 border-red-900/40"
                    : issue.type === "warning"
                    ? "bg-amber-950/30 text-amber-400 border-amber-900/40"
                    : "bg-emerald-950/30 text-emerald-300 border-emerald-800/40"
                }`}
              >
                <span>{issue.type === "error" ? "❌" : issue.type === "warning" ? "⚠️" : "✅"}</span>
                {issue.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
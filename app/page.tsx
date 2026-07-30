import AnalyzeForm from "../components/AnalyzeForm";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-black text-white py-16 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      {/* Encabezado */}
      <div className="max-w-4xl mx-auto text-center mb-10">
       <span className="inline-block bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 text-xs font-semibold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-[0_0_12px_rgba(16,185,129,0.2)]">
  ⚡ AUDITORÍA INTELIGENTE DE SITIOS WEB
</span>

        {/* Título principal con degradado verde */}
        <h1 className="text-4xl font-extrabold mt-6 sm:text-6xl tracking-tight">
          WebPulse <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-emerald-300 to-teal-500">AI</span>
        </h1>

        {/* Subtítulo */}
        <p className="mt-4 text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          Audita la accesibilidad, SEO y rendimiento de cualquier sitio web en segundos con Inteligencia Artificial.
        </p>
      </div>

      {/* Componente Interactivo del Formulario */}
      <div className="max-w-2xl mx-auto w-full">
        <AnalyzeForm />
      </div>
    </main>
  );
}
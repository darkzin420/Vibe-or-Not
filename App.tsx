import React, { useState } from 'react';
import { analyzeCodeSnippet, analyzeUrl } from './services/geminiService';
import { AnalysisResult, AnalyzeMode } from './types';
import { Meter } from './components/Meter';
import { Code, Link, Search, Loader2, Cpu, User, AlertTriangle, Terminal } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AnalyzeMode>(AnalyzeMode.CODE);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!inputValue.trim()) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let data: AnalysisResult;
      if (mode === AnalyzeMode.CODE) {
        data = await analyzeCodeSnippet(inputValue);
      } else {
        data = await analyzeUrl(inputValue);
      }
      setResult(data);
    } catch (err) {
      setError("Falha na análise. Verifique sua chave API ou tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen matrix-bg text-zinc-100 flex flex-col items-center py-12 px-4 selection:bg-purple-500 selection:text-white">
      
      {/* Header */}
      <header className="text-center mb-12 max-w-2xl">
        <div className="inline-flex items-center justify-center p-3 bg-zinc-900 rounded-2xl border border-zinc-800 shadow-xl mb-6 neon-glow">
          <Cpu className="w-8 h-8 text-purple-500 mr-3" />
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
            VibeCheck
          </h1>
        </div>
        <p className="text-zinc-400 text-lg">
          O site foi feito com suor e café ou com prompts e vibes? Descubra agora.
        </p>
      </header>

      {/* Main Card */}
      <main className="w-full max-w-3xl bg-zinc-900/80 backdrop-blur-md rounded-3xl border border-zinc-800 p-6 md:p-8 shadow-2xl">
        
        {/* Tabs */}
        <div className="flex gap-4 mb-6 p-1 bg-zinc-950 rounded-xl w-fit mx-auto">
          <button
            onClick={() => { setMode(AnalyzeMode.CODE); setResult(null); }}
            className={`flex items-center px-6 py-2 rounded-lg transition-all text-sm font-medium ${
              mode === AnalyzeMode.CODE 
              ? 'bg-zinc-800 text-purple-400 shadow-md' 
              : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Code className="w-4 h-4 mr-2" />
            Código Fonte
          </button>
          <button
            onClick={() => { setMode(AnalyzeMode.URL); setResult(null); }}
            className={`flex items-center px-6 py-2 rounded-lg transition-all text-sm font-medium ${
              mode === AnalyzeMode.URL
              ? 'bg-zinc-800 text-purple-400 shadow-md' 
              : 'text-zinc-500 hover:text-zinc-300'
            }`}
          >
            <Link className="w-4 h-4 mr-2" />
            URL do Site
          </button>
        </div>

        {/* Input Area */}
        <div className="mb-8">
          {mode === AnalyzeMode.CODE ? (
            <div className="relative">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Cole um trecho de código aqui (React, HTML, Python, etc)..."
                className="w-full h-64 bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm font-mono text-zinc-300 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none placeholder:text-zinc-700"
              />
              <div className="absolute bottom-4 right-4 text-xs text-zinc-600 pointer-events-none">
                {inputValue.length} chars
              </div>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-zinc-600" />
              </div>
              <input
                type="url"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="https://exemplo.com.br"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-4 pl-12 pr-4 text-lg text-zinc-300 focus:outline-none focus:ring-2 focus:ring-purple-500/50 placeholder:text-zinc-700"
              />
              <p className="mt-3 text-xs text-zinc-500 flex items-center">
                <AlertTriangle className="w-3 h-3 mr-1 text-yellow-600" />
                A análise de URL usa busca pública para inferir a stack. Para maior precisão, use o modo Código.
              </p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="flex justify-center mb-10">
          <button
            onClick={handleAnalyze}
            disabled={loading || !inputValue}
            className={`
              relative group px-8 py-4 rounded-full font-bold text-lg tracking-wide transition-all
              ${loading || !inputValue 
                ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed' 
                : 'bg-white text-black hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.4)]'
              }
            `}
          >
            {loading ? (
              <span className="flex items-center">
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                ANALISANDO MATRIX...
              </span>
            ) : (
              <span className="flex items-center">
                <Terminal className="w-5 h-5 mr-2" />
                EXECUTAR ANÁLISE
              </span>
            )}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-900/20 border border-red-900/50 text-red-400 p-4 rounded-xl text-center mb-6">
            {error}
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="animate-fade-in space-y-8">
            <div className="border-t border-zinc-800 pt-8">
              <Meter score={result.confidenceScore} isAi={result.isVibeCoded} />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-zinc-950/50 p-6 rounded-2xl border border-zinc-800">
                <h3 className="text-xl font-bold mb-4 flex items-center text-purple-400">
                  <Terminal className="w-5 h-5 mr-2" />
                  Veredito: {result.verdictTitle}
                </h3>
                <ul className="space-y-3">
                  {result.analysisPoints.map((point, i) => (
                    <li key={i} className="flex items-start text-sm text-zinc-300">
                      <span className="mr-2 mt-1 text-zinc-500">•</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 rounded-2xl border border-zinc-800 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 opacity-10">
                  {result.isVibeCoded ? <Cpu size={100} /> : <User size={100} />}
                </div>
                <h3 className="text-xl font-bold mb-4 flex items-center text-blue-400">
                  <span className="mr-2">💬</span> 
                  Opinião Sincera
                </h3>
                <p className="text-zinc-300 italic text-lg leading-relaxed relative z-10">
                  "{result.humorousTake}"
                </p>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="mt-12 text-zinc-600 text-sm text-center">
        <p>Vibe Coding é o futuro? Ou apenas o fim da indentação consistente?</p>
        <p className="mt-2 text-zinc-700">Powered by Gemini 2.5 Flash</p>
      </footer>
    </div>
  );
};

export default App;

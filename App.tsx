
import React, { useState, useEffect } from 'react';
import { AppType, GeneratedApp } from './types';
import { generateAppCode } from './services/geminiService';
import { initKeyAuth } from './services/keyAuthService';
import DevicePreview from './components/DevicePreview';
import Login from './components/Login';
import WalkieTalkie from './components/WalkieTalkie';
import AIVision from './components/AIVision';
import SpriteStudio from './components/SpriteStudio';
import BugHunter from './components/BugHunter';
import MusicForge from './components/MusicForge';
import DeploymentHub from './components/DeploymentHub';
import MemoryVault from './components/MemoryVault';
import AIChatBox from './components/AIChatBox';

interface UserData {
  name: string;
  email: string;
  avatar?: string;
}

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);
  const [activeTab, setActiveTab] = useState<'builder' | 'vision' | 'walkie' | 'memory' | 'assets' | 'bugs' | 'deploy'>('builder');
  const [selectedType, setSelectedType] = useState<AppType>(AppType.MOBILE);
  const [description, setDescription] = useState('');
  const [refinementInput, setRefinementInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [currentApp, setCurrentApp] = useState<GeneratedApp | null>(null);
  const [selectedTheme, setSelectedTheme] = useState('Modern');
  const [language, setLanguage] = useState<'bn' | 'en'>('bn');

  useEffect(() => {
    initKeyAuth();
    const savedUser = localStorage.getItem('app_builder_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const onLoginSuccess = (userData: UserData) => {
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('app_builder_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    localStorage.removeItem('app_builder_user');
    setIsAuthenticated(false);
    setUser(null);
  };

  const saveToMemory = (app: GeneratedApp) => {
    const existing = JSON.parse(localStorage.getItem('build_history') || '[]');
    const updated = [app, ...existing].slice(0, 50);
    localStorage.setItem('build_history', JSON.stringify(updated));
  };

  const handleBuild = async (customPrompt?: string) => {
    const themeInstruction = ` Apply a highly polished ${selectedTheme} UI design.`;
    const promptToUse = (customPrompt || description) + themeInstruction;
    if (!promptToUse.trim()) return;

    setIsLoading(true);
    try {
      const result = await generateAppCode(promptToUse, selectedType, currentApp?.code);
      const newAppData: GeneratedApp = {
        id: Date.now().toString(),
        code: result.code,
        name: result.name,
        type: selectedType,
        description: promptToUse,
        timestamp: Date.now()
      };
      setCurrentApp(newAppData);
      saveToMemory(newAppData);
      setDescription('');
      setRefinementInput('');
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Voice recognition not supported.");
      return;
    }
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = language === 'bn' ? 'bn-BD' : 'en-US';
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      setDescription(event.results[0][0].transcript);
    };
    recognition.start();
  };

  if (!isAuthenticated) return <Login onLoginSuccess={onLoginSuccess} />;

  return (
    <div className="min-h-screen flex bg-[#020617] text-slate-100 font-['Hind_Siliguri'] overflow-hidden page-transition">
      
      {/* Sidebar */}
      <aside className="w-16 lg:w-72 bg-slate-900/80 border-r border-slate-800/50 flex flex-col backdrop-blur-3xl z-50">
        <div className="p-4 lg:p-6 border-b border-slate-800/50 flex items-center gap-4">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white shadow-lg">G</div>
          <div className="hidden lg:block">
            <h2 className="text-md font-black uppercase tracking-tight text-white">GodBuilder</h2>
            <p className="text-[9px] text-blue-500 font-bold uppercase tracking-widest">Infinity Engine</p>
          </div>
        </div>

        <nav className="flex-1 p-2 lg:p-4 space-y-2 overflow-y-auto scrollbar-hide">
          <button onClick={() => setActiveTab('builder')} className={`w-full flex items-center justify-center lg:justify-start gap-4 p-3 lg:p-4 rounded-xl transition-all ${activeTab === 'builder' ? 'bg-blue-600 text-white shadow-xl' : 'hover:bg-slate-800 text-slate-400'}`}>
            <span className="text-xl">🛠️</span>
            <span className="hidden lg:block font-bold">App Builder</span>
          </button>

          <button onClick={() => setActiveTab('vision')} className={`w-full flex items-center justify-center lg:justify-start gap-4 p-3 lg:p-4 rounded-xl transition-all ${activeTab === 'vision' ? 'bg-red-600 text-white shadow-xl' : 'hover:bg-slate-800 text-slate-400'}`}>
            <span className="text-xl">👁️</span>
            <span className="hidden lg:block font-bold">AI Vision</span>
          </button>

          <button onClick={() => setActiveTab('walkie')} className={`w-full flex items-center justify-center lg:justify-start gap-4 p-3 lg:p-4 rounded-xl transition-all ${activeTab === 'walkie' ? 'bg-emerald-600 text-white shadow-xl' : 'hover:bg-slate-800 text-slate-400'}`}>
            <span className="text-xl">📻</span>
            <span className="hidden lg:block font-bold">Walkie Talkie</span>
          </button>

          <button onClick={() => setActiveTab('memory')} className={`w-full flex items-center justify-center lg:justify-start gap-4 p-3 lg:p-4 rounded-xl transition-all ${activeTab === 'memory' ? 'bg-cyan-600 text-white shadow-xl' : 'hover:bg-slate-800 text-slate-400'}`}>
            <span className="text-xl">🏛️</span>
            <span className="hidden lg:block font-bold">Memory Vault</span>
          </button>

          <div className="h-px bg-slate-800 my-4"></div>

          <button onClick={() => setActiveTab('assets')} className={`w-full flex items-center justify-center lg:justify-start gap-4 p-3 lg:p-4 rounded-xl transition-all ${activeTab === 'assets' ? 'bg-pink-600 text-white shadow-xl' : 'hover:bg-slate-800 text-slate-400'}`}>
            <span className="text-xl">🎨</span>
            <span className="hidden lg:block font-bold">Media Forge</span>
          </button>

          <button onClick={() => setActiveTab('bugs')} className={`w-full flex items-center justify-center lg:justify-start gap-4 p-3 lg:p-4 rounded-xl transition-all ${activeTab === 'bugs' ? 'bg-yellow-600 text-black shadow-xl' : 'hover:bg-slate-800 text-slate-400'}`}>
            <span className="text-xl">🪲</span>
            <span className="hidden lg:block font-bold">Bug Hunter</span>
          </button>

          <button onClick={() => setActiveTab('deploy')} className={`w-full flex items-center justify-center lg:justify-start gap-4 p-3 lg:p-4 rounded-xl transition-all ${activeTab === 'deploy' ? 'bg-purple-600 text-white shadow-xl' : 'hover:bg-slate-800 text-slate-400'}`}>
            <span className="text-xl">🚀</span>
            <span className="hidden lg:block font-bold">Deploy Hub</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800/50">
           <div className="flex items-center gap-3">
              <img src={user?.avatar} className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700" alt="avatar" />
              <div className="hidden lg:block flex-1 overflow-hidden">
                 <p className="text-[10px] font-black text-white truncate leading-none uppercase">{user?.name}</p>
                 <p className="text-[8px] text-blue-500 font-bold uppercase mt-1">Status: Online</p>
              </div>
              <button onClick={handleLogout} className="hidden lg:block text-slate-600 hover:text-red-500 transition-colors">
                 <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
              </button>
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-900/10 via-[#020617] to-[#020617]">
        <div className="h-full">
          {activeTab === 'builder' && (
            <div className="p-4 md:p-12 max-w-6xl mx-auto page-transition">
               <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                  <div>
                    <h1 className="text-6xl lg:text-9xl font-black text-white tracking-tighter leading-none mb-4">AI <span className="text-blue-600">FORGE.</span></h1>
                    <p className="text-slate-500 text-xs font-black uppercase tracking-[0.4em] italic flex items-center gap-2">Build your next big idea</p>
                  </div>
                  <div className="flex gap-2 bg-slate-900/80 p-2 rounded-3xl border border-slate-800 shadow-xl overflow-x-auto scrollbar-hide max-w-full">
                    {['Modern', 'Cyberpunk', 'Glass', 'Retro'].map(th => (
                      <button key={th} onClick={() => setSelectedTheme(th)} className={`px-5 py-2 rounded-2xl text-[9px] font-black uppercase transition-all whitespace-nowrap ${selectedTheme === th ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>{th}</button>
                    ))}
                  </div>
               </header>

               <div className="glass rounded-[3.5rem] p-8 lg:p-14 border border-white/5 shadow-2xl relative mb-12 group">
                  <textarea 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)} 
                    placeholder="আপনার অ্যাপ বা গেমের বিস্তারিত এখানে লিখুন..." 
                    className="w-full h-48 bg-transparent text-2xl lg:text-4xl text-white placeholder-slate-900 focus:outline-none resize-none font-black leading-tight tracking-tight pt-4"
                  />
                  <div className="flex flex-col sm:flex-row justify-between items-center mt-12 border-t border-white/5 pt-10 gap-6">
                    <div className="flex gap-4 p-1.5 bg-slate-950/80 rounded-2xl border border-slate-800/50">
                       <button onClick={() => setSelectedType(AppType.MOBILE)} className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedType === AppType.MOBILE ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/30' : 'text-slate-500'}`}>Mobile</button>
                       <button onClick={() => setSelectedType(AppType.PC)} className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedType === AppType.PC ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/30' : 'text-slate-500'}`}>Desktop</button>
                    </div>
                    <div className="flex gap-4 w-full sm:w-auto">
                      <button onClick={startVoiceInput} className={`p-6 rounded-full border border-slate-800 transition-all ${isListening ? 'bg-red-500 text-white animate-pulse shadow-[0_0_30px_rgba(239,68,68,0.4)]' : 'bg-slate-900/50 text-slate-500 hover:text-white'}`}>
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
                      </button>
                      <button 
                        onClick={() => handleBuild()} 
                        disabled={isLoading} 
                        className="flex-1 sm:flex-none px-14 py-6 bg-gradient-to-r from-blue-700 to-indigo-700 text-white font-black rounded-3xl hover:from-blue-600 hover:to-indigo-600 hover:scale-[1.02] active:scale-95 transition-all shadow-[0_20px_40px_rgba(37,99,235,0.3)] disabled:opacity-50 uppercase tracking-[0.2em] text-sm"
                      >
                        {isLoading ? 'Building...' : (currentApp ? 'Update App' : 'Build Now')}
                      </button>
                    </div>
                  </div>
               </div>

               {currentApp && (
                 <div className="animate-in slide-in-from-bottom-10 duration-700 space-y-8 pb-32">
                    <div className="mb-6 flex gap-3">
                       <input 
                         value={refinementInput} 
                         onChange={(e) => setRefinementInput(e.target.value)}
                         onKeyDown={(e) => e.key === 'Enter' && handleBuild(refinementInput)}
                         placeholder="পরিমার্জন করুন (যেমন: 'অ্যাড এ ডার্ক থিম')" 
                         className="flex-1 bg-slate-900/80 rounded-3xl px-8 py-5 border border-white/5 text-white text-md outline-none focus:ring-1 focus:ring-blue-500/40 transition-all"
                       />
                       <button onClick={() => handleBuild(refinementInput)} className="px-10 bg-blue-600 text-white font-black rounded-3xl hover:bg-blue-500 uppercase text-xs tracking-widest active:scale-95 transition-all">Refine</button>
                    </div>
                    <DevicePreview code={currentApp.code} type={currentApp.type} />
                 </div>
               )}
            </div>
          )}

          {activeTab === 'vision' && <AIVision user={user} />}
          {activeTab === 'walkie' && <WalkieTalkie user={user} />}
          {activeTab === 'memory' && <MemoryVault onRestoreApp={(app) => { setCurrentApp(app); setActiveTab('builder'); }} />}
          {activeTab === 'assets' && <SpriteStudio />}
          {activeTab === 'bugs' && <BugHunter />}
          {activeTab === 'deploy' && <DeploymentHub />}
        </div>
      </main>

      <AIChatBox />
      <MusicForge />
    </div>
  );
};

export default App;

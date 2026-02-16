import React, { useState } from 'react';
import type { AppScreen, Doodle, PartySettings } from './types';
import { GRID_OPTIONS } from './constants';
import { DoodleButton } from './components/DoodleButton';
import { DoodleCard } from './components/DoodleCard';
import { DrawingScreen } from './screens/DrawingScreen';
import { generateCollage } from './utils/canvasUtils';
import { Download, Palette, Plus, ArrowLeft, RefreshCw, Info, X } from 'lucide-react';

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('WELCOME');
  const [partySettings, setPartySettings] = useState<PartySettings>({
    name: 'My Doodle Party',
    totalSlots: 6,
    themeColor: '#AEE2FF'
  });
  const [doodles, setDoodles] = useState<Doodle[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [showAbout, setShowAbout] = useState(false);

  // --- Actions ---

  const startParty = () => {
    // Initialize empty doodles
    const emptyDoodles: Doodle[] = Array(partySettings.totalSlots).fill(null).map((_, i) => ({
      id: `slot-${i}`,
      imageData: null,
      authorName: '',
      timestamp: Date.now()
    }));
    setDoodles(emptyDoodles);
    setScreen('GRID');
  };

  const openDrawing = (index: number) => {
    setEditingIndex(index);
    setScreen('DRAWING');
  };

  const saveDrawing = (imageData: string, name: string) => {
    if (editingIndex === null) return;
    
    const newDoodles = [...doodles];
    newDoodles[editingIndex] = {
      ...newDoodles[editingIndex],
      imageData,
      authorName: name,
      timestamp: Date.now()
    };
    
    setDoodles(newDoodles);
    setScreen('GRID');
    setEditingIndex(null);
  };

  const finishParty = () => {
    setScreen('RESULT');
  };

  const downloadMemory = async () => {
    try {
       const dataUrl = await generateCollage(doodles, partySettings.name, 2);
       const link = document.createElement('a');
       link.download = `doodle-party-${Date.now()}.png`;
       link.href = dataUrl;
       link.click();
    } catch (e) {
      console.error(e);
      alert("Oops! Couldn't generate image.");
    }
  };

  // --- Screens ---

  const renderWelcome = () => (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-8 animate-fade-in">
      <div className="relative">
         <div className="absolute -top-6 -right-6 text-4xl animate-bounce">🎨</div>
         <Palette size={80} className="text-accent-blue drop-shadow-[4px_4px_0px_rgba(0,0,0,1)] stroke-[1.5]" />
      </div>
      
      <div>
        <h1 className="text-6xl font-bold mb-2 transform -rotate-2">Doodle</h1>
        <h1 className="text-6xl font-bold text-accent-blue transform rotate-2">Party</h1>
      </div>
      
      <p className="text-xl text-gray-700 max-w-xs font-hand">
        Draw messy circles with friends and make a memory!
      </p>

      <div className="w-full max-w-xs space-y-4">
        <DoodleButton onClick={() => setScreen('SETUP')} fullWidth className="animate-pulse">
          START DOODLING ✏️
        </DoodleButton>
        <DoodleButton variant="secondary" onClick={() => setShowAbout(true)} fullWidth>
          What is this? 🤔
        </DoodleButton>
      </div>

      {showAbout && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <DoodleCard className="max-w-sm w-full relative bg-[#FFF9E6]">
            <button onClick={() => setShowAbout(false)} className="absolute top-4 right-4 p-1 hover:bg-gray-100 rounded-full">
              <X size={28} />
            </button>
            <h2 className="text-3xl font-bold mb-6 mt-2">About Project</h2>
            <p className="mb-6 text-xl leading-relaxed">This is a completely free web-app to create memories with friends.</p>
            
            <div className="bg-white p-4 doodle-border-loose transform -rotate-1 mb-6">
              <h3 className="font-bold mb-3 text-lg">How to use:</h3>
              <ul className="space-y-3 text-left text-lg">
                <li className="flex gap-2">
                   <span className="text-2xl leading-none">•</span> 
                   <span>Choose how many circles you need.</span>
                </li>
                <li className="flex gap-2">
                   <span className="text-2xl leading-none">•</span>
                   <span>Pass the phone around.</span>
                </li>
                <li className="flex gap-2">
                   <span className="text-2xl leading-none">•</span>
                   <span>Everyone draws a doodle and signs their name.</span>
                </li>
                <li className="flex gap-2">
                   <span className="text-2xl leading-none">•</span>
                   <span>Download the final memory card!</span>
                </li>
              </ul>
            </div>
            
            <DoodleButton onClick={() => setShowAbout(false)} fullWidth>Got it!</DoodleButton>
          </DoodleCard>
        </div>
      )}
    </div>
  );

  const renderSetup = () => (
    <div className="min-h-screen flex flex-col p-6 max-w-md mx-auto">
      <div className="flex items-center mb-6">
        <button onClick={() => setScreen('WELCOME')} className="p-2 hover:bg-gray-100 rounded-full mr-4">
           <ArrowLeft size={32} />
        </button>
        <h2 className="text-3xl font-bold">Setup Party</h2>
      </div>

      <div className="space-y-8">
        <div>
          <label className="block text-xl font-bold mb-2">Party Name:</label>
          <input 
            type="text" 
            value={partySettings.name}
            onChange={(e) => setPartySettings({...partySettings, name: e.target.value})}
            className="w-full p-4 text-2xl font-hand doodle-input bg-white focus:ring-2 focus:ring-accent-blue transition-all"
          />
        </div>

        <div>
          <label className="block text-xl font-bold mb-4">How many doodles?</label>
          <div className="grid grid-cols-3 gap-4">
            {GRID_OPTIONS.map(num => (
              <button
                key={num}
                onClick={() => setPartySettings({...partySettings, totalSlots: num})}
                className={`py-4 text-2xl font-bold doodle-border-loose transition-all
                  ${partySettings.totalSlots === num ? 'bg-accent-blue translate-x-[2px] translate-y-[2px] shadow-none' : 'bg-white hover:bg-gray-50'}
                `}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-accent-green/30 p-4 doodle-border-loose flex gap-3 items-start rotate-1">
           <Info className="shrink-0 mt-1" />
           <p className="text-lg">Tip: Pass the phone around! It's more fun when you watch your friends draw.</p>
        </div>

        <DoodleButton onClick={startParty} fullWidth>
           Let's Go! 🚀
        </DoodleButton>
      </div>
    </div>
  );

  const renderGrid = () => {
    const completedCount = doodles.filter(d => d.imageData).length;
    const isFull = completedCount === doodles.length;

    return (
      <div className="min-h-screen flex flex-col bg-paper">
        {/* Header */}
        <div className="sticky top-0 bg-paper/95 backdrop-blur-sm z-10 border-b-[3px] border-black p-4 flex justify-between items-center shadow-sm">
           <div>
             <h2 className="text-xl font-bold leading-none">{partySettings.name}</h2>
             <span className="text-sm text-gray-500 font-hand">{completedCount} / {doodles.length} Done</span>
           </div>
           <button onClick={() => { if(confirm("End party and return to home?")) setScreen('WELCOME') }} className="p-2 bg-accent-pink doodle-border-loose hover:bg-red-300">
             <X size={20} />
           </button>
        </div>

        {/* Grid */}
        <div className="flex-1 p-4 overflow-y-auto">
          <div className="grid grid-cols-2 gap-4 pb-24">
             {doodles.map((doodle, index) => (
               <div key={doodle.id} className="aspect-square relative group">
                  <button 
                    onClick={() => openDrawing(index)}
                    className="w-full h-full bg-white doodle-border-loose overflow-hidden relative transition-transform active:scale-95 flex flex-col items-center justify-center hover:bg-gray-50"
                  >
                    {doodle.imageData ? (
                       <>
                         <img src={doodle.imageData} alt="Doodle" className="w-full h-full object-contain p-2" />
                         <div className="absolute bottom-0 w-full bg-yellow-100 border-t-[3px] border-black py-1 px-2 text-center text-sm font-bold truncate">
                            {doodle.authorName}
                         </div>
                       </>
                    ) : (
                       <div className="text-gray-300 transform rotate-3">
                         <div className="w-20 h-20 rounded-full border-[3px] border-dashed border-gray-300 flex items-center justify-center">
                           <Plus size={40} />
                         </div>
                       </div>
                    )}
                  </button>
               </div>
             ))}
          </div>
        </div>

        {/* Floating Action Bar */}
        <div className="fixed bottom-0 w-full p-4 bg-gradient-to-t from-paper via-paper to-transparent">
           <DoodleButton 
             onClick={finishParty} 
             fullWidth 
             disabled={completedCount === 0}
             className={isFull ? 'animate-bounce' : ''}
           >
             {isFull ? 'Finish & Preview 🖼️' : 'Finish & Preview 🖼️'}
           </DoodleButton>
        </div>
      </div>
    );
  };

  const renderResult = () => (
    <div className="min-h-screen flex flex-col p-6 items-center">
      <h2 className="text-4xl font-bold mb-2">Memory Ready!</h2>
      <p className="mb-6 text-gray-600">Here is your masterpiece</p>

      {/* Preview Area */}
      <div className="bg-white doodle-border p-4 w-full max-w-md mb-8 transform rotate-1">
         <div className="text-center mb-4 border-b-2 border-dashed border-black pb-4">
            <h3 className="text-2xl font-bold">{partySettings.name}</h3>
            <p className="text-gray-500 text-sm">{new Date().toLocaleDateString()}</p>
         </div>
         <div className="grid grid-cols-2 gap-2">
            {doodles.map((d, i) => (
              <div key={i} className="aspect-square border-[3px] border-black rounded-md overflow-hidden relative bg-gray-50">
                 {d.imageData ? (
                   <>
                     <img src={d.imageData} className="w-full h-full object-contain" />
                     <span className="absolute bottom-1 right-1 text-xs bg-white/80 px-1 border border-black font-bold">{d.authorName}</span>
                   </>
                 ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 font-bold text-2xl">?</div>
                 )}
              </div>
            ))}
         </div>
         <div className="text-right mt-2 text-xs text-gray-400">pixelpal-doodle.app</div>
      </div>

      <div className="w-full max-w-md space-y-4 pb-10">
         <DoodleButton onClick={downloadMemory} fullWidth className="bg-accent-green hover:bg-green-300">
           Save Image <Download className="inline ml-2" />
         </DoodleButton>
         
         <div className="flex gap-4">
            <DoodleButton onClick={() => setScreen('GRID')} variant="secondary" className="flex-1">
               Back
            </DoodleButton>
            <DoodleButton onClick={() => setScreen('WELCOME')} variant="danger" className="flex-1">
               New Party <RefreshCw size={18} className="inline ml-1" />
            </DoodleButton>
         </div>
      </div>
    </div>
  );

  // --- Main Render ---

  return (
    <div className="font-hand text-ink selection:bg-accent-yellow">
      {screen === 'WELCOME' && renderWelcome()}
      {screen === 'SETUP' && renderSetup()}
      {screen === 'GRID' && renderGrid()}
      {screen === 'DRAWING' && (
        <DrawingScreen 
          onSave={saveDrawing} 
          onCancel={() => setScreen('GRID')} 
          initialName={editingIndex !== null ? doodles[editingIndex]?.authorName : ''}
          initialImage={editingIndex !== null ? doodles[editingIndex]?.imageData : null}
        />
      )}
      {screen === 'RESULT' && renderResult()}
    </div>
  );
}
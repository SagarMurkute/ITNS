import React, { useState } from 'react';
import { useLiveMatch } from '../hooks/useLiveMatch';
import { Shield, Radio, Layers, Users, BarChart3, Clock } from 'lucide-react';

export default function LiveScoreboard({ matchId }) {
  const { matchData, loading, error } = useLiveMatch(matchId);
  const [activeTab, setActiveTab] = useState('live');

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0f172a] text-emerald-400 font-mono tracking-widest text-lg animate-pulse">
        INITIALIZING ITNS DATA FEEDS...
      </div>
    );
  }

  if (error || !matchData) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0f172a] text-rose-500 font-mono p-4 text-center">
        Error: {error || 'Data synchronization failure. Match structural entity void.'}
      </div>
    );
  }

  const currentInnings = matchData.innings[matchData.currentInningsIndex];
  const targetInnings = matchData.currentInningsIndex === 1 ? matchData.innings[0] : null;
  
  const crr = currentInnings.overs > 0 ? (currentInnings.runs / currentInnings.overs).toFixed(2) : '0.00';
  let rrr = '0.00';
  if (targetInnings) {
    const remainingOvers = parseFloat((matchData.format === 'ODI' ? 50 : 20) - currentInnings.overs).toFixed(1);
    if (remainingOvers > 0) {
      rrr = ((targetInnings.runs + 1 - currentInnings.runs) / remainingOvers).toFixed(2);
    }
  }

  return (
    <div className="min-h-screen bg-[#090d16] text-[#e2e8f0] font-sans antialiased selection:bg-emerald-500 selection:text-black">
      {/* Premium Header Metrics Panel */}
      <header className="border-b border-slate-800 bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 shadow-xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/10 text-emerald-400 text-xs px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-bold tracking-wider uppercase flex items-center gap-1.5 animate-pulse">
                <Radio size={12} /> {matchData.status}
              </span>
              <span className="text-slate-500 text-xs font-medium tracking-wide">| {matchData.venue} • {matchData.format}</span>
            </div>
            <h1 className="text-xl md:text-2xl font-black text-slate-100 tracking-tight mt-1">
              {matchData.teams.teamA} <span className="text-slate-500 font-light text-sm">vs</span> {matchData.teams.teamB}
            </h1>
          </div>
          <div className="text-right bg-slate-900/60 border border-slate-800/80 px-4 py-2 rounded-xl flex items-center gap-6 shadow-inner">
            <div>
              <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">{currentInnings.teamName}</p>
              <p className="text-2xl font-black text-white tracking-tight">
                {currentInnings.runs}/{currentInnings.wickets}
                <span className="text-sm font-medium text-slate-400 ml-1.5">({currentInnings.overs} Ov)</span>
              </p>
            </div>
            <div className="border-l border-slate-800 pl-4 text-left">
              <p className="text-xs font-medium text-slate-400">CRR: <span className="text-emerald-400 font-bold">{crr}</span></p>
              {targetInnings && <p className="text-xs font-medium text-slate-400 mt-0.5">RRR: <span className="text-amber-400 font-bold">{rrr}</span></p>}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Navigation Tabs */}
        <div className="flex bg-slate-900 border border-slate-800/60 p-1 rounded-xl mb-6 shadow-md max-w-md">
          {[
            { id: 'live', label: 'Live Core', icon: Radio },
            { id: 'scorecard', label: 'Full Scorecard', icon: Layers },
            { id: 'commentary', label: 'Commentary', icon: Clock }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-900/20 font-black'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Icon size={14} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Live Core View */}
        {activeTab === 'live' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Active Match Field Metrics */}
              <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-5 shadow-xl">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800/80 pb-3 mb-4 flex items-center gap-2">
                  <Shield size={14} className="text-emerald-400" /> Live Field State
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-slate-500 font-bold border-b border-slate-800/50 text-xs uppercase tracking-wider">
                        <th className="pb-3">Batsman</th>
                        <th className="pb-3 text-center">R</th>
                        <th className="pb-3 text-center">B</th>
                        <th className="pb-3 text-center">4s</th>
                        <th className="pb-3 text-center">6s</th>
                        <th className="pb-3 text-right">SR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/30">
                      {matchData.liveState.currentBatsmen.map((b, i) => (
                        <tr key={i} className={`font-medium ${b.isStriker ? 'text-emerald-400 bg-emerald-500/5' : 'text-slate-300'}`}>
                          <td className="py-3.5 pl-2 font-semibold">
                            {b.name}{b.isStriker && ' *'}
                          </td>
                          <td className="py-3.5 text-center font-bold text-white">{b.runs}</td>
                          <td className="py-3.5 text-center text-slate-400">{b.balls}</td>
                          <td className="py-3.5 text-center text-slate-400">{b.fours}</td>
                          <td className="py-3.5 text-center text-slate-400">{b.sixes}</td>
                          <td className="py-3.5 text-right font-mono text-slate-400">{b.strikeRate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 overflow-x-auto border-t border-slate-800/60 pt-4">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-slate-500 font-bold border-b border-slate-800/50 text-xs uppercase tracking-wider">
                        <th className="pb-3">Bowler</th>
                        <th className="pb-3 text-center">O</th>
                        <th className="pb-3 text-center">M</th>
                        <th className="pb-3 text-center">R</th>
                        <th className="pb-3 text-center">W</th>
                        <th className="pb-3 text-right">ECON</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="text-slate-300 font-medium">
                        <td className="py-3.5 font-semibold text-amber-400">{matchData.liveState.currentBowler.name}</td>
                        <td className="py-3.5 text-center text-white">{matchData.liveState.currentBowler.overs}</td>
                        <td className="py-3.5 text-center text-slate-400">{matchData.liveState.currentBowler.maidens}</td>
                        <td className="py-3.5 text-center text-slate-400">{matchData.liveState.currentBowler.runsConceded}</td>
                        <td className="py-3.5 text-center font-bold text-rose-400">{matchData.liveState.currentBowler.wickets}</td>
                        <td className="py-3.5 text-right font-mono text-slate-400">{matchData.liveState.currentBowler.economy}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Partnership Metrics Card */}
              <div className="bg-gradient-to-br from-[#0f172a] to-[#13233c] border border-slate-800 rounded-2xl p-5 shadow-xl flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold tracking-widest uppercase text-slate-400">Current Partnership</p>
                  <p className="text-2xl font-black text-slate-100 tracking-tight mt-1">
                    {matchData.liveState.partnership.runs} <span className="text-sm font-medium text-slate-400">Runs</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold tracking-widest uppercase text-slate-400">Balls Faced</p>
                  <p className="text-xl font-bold font-mono text-slate-200 mt-1">{matchData.liveState.partnership.balls}</p>
                </div>
              </div>
            </div>

            {/* Sidebar Live Ticker Feed */}
            <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-5 shadow-xl h-[500px] flex flex-col">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800/80 pb-3 mb-4 flex items-center gap-2">
                <Clock size={14} className="text-emerald-400" /> Real-time Feed
              </h3>
              <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
                {matchData.commentary.slice(0, 8).map((log, index) => (
                  <div key={index} className="flex gap-3 items-start border-b border-slate-800/30 pb-3 last:border-0">
                    <span className="bg-slate-800 text-slate-300 font-mono text-xs font-bold px-2 py-1 rounded-md min-w-[42px] text-center">
                      {log.over}.{log.ball}
                    </span>
                    <div>
                      <span className={`text-xs font-black px-1.5 py-0.5 rounded mr-2 uppercase tracking-wide ${
                        log.event === 'wicket' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                        log.event === 'boundary' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {log.scoreText}
                      </span>
                      <p className="text-sm text-slate-300 inline font-medium">{log.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Full Scorecard View */}
        {activeTab === 'scorecard' && (
          <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-8">
            {matchData.innings.map((inn, idx) => (
              <div key={idx} className="border-b border-slate-800/60 pb-8 last:border-none last:pb-0">
                <div className="flex justify-between items-center bg-slate-900/60 border border-slate-800/60 px-4 py-3 rounded-xl mb-4">
                  <h3 className="text-base font-black text-emerald-400 tracking-wide uppercase">{inn.teamName} Innings</h3>
                  <p className="text-lg font-black text-white">{inn.runs}/{inn.wickets} <span className="text-xs font-medium text-slate-400">({inn.overs} Ov)</span></p>
                </div>
                
                <div className="overflow-x-auto mb-6">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-slate-500 font-bold border-b border-slate-800/50 text-xs uppercase tracking-wider">
                        <th className="pb-2">Batter</th>
                        <th className="pb-2 text-center">R</th>
                        <th className="pb-2 text-center">B</th>
                        <th className="pb-2 text-center">4s</th>
                        <th className="pb-2 text-center">6s</th>
                        <th className="pb-2 text-right">SR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/30">
                      {inn.batsmen.map((b, i) => (
                        <tr key={i} className="text-slate-300 font-medium hover:bg-slate-800/10">
                          <td className="py-3">
                            <p className="font-semibold text-slate-200">{b.name}</p>
                            <p className="text-xs text-slate-500 font-normal italic mt-0.5">{b.isOut ? b.dismissalInfo : 'not out'}</p>
                          </td>
                          <td className="py-3 text-center font-bold text-white">{b.runs}</td>
                          <td className="py-3 text-center text-slate-400">{b.balls}</td>
                          <td className="py-3 text-center text-slate-400">{b.fours}</td>
                          <td className="py-3 text-center text-slate-400">{b.sixes}</td>
                          <td className="py-3 text-right font-mono text-slate-400">{b.strikeRate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-slate-500 font-bold border-b border-slate-800/50 text-xs uppercase tracking-wider">
                        <th className="pb-2">Bowler</th>
                        <th className="pb-2 text-center">O</th>
                        <th className="pb-2 text-center">M</th>
                        <th className="pb-2 text-center">R</th>
                        <th className="pb-2 text-center">W</th>
                        <th className="pb-2 text-right">ECON</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/30">
                      {inn.bowlers.map((b, i) => (
                        <tr key={i} className="text-slate-300 font-medium hover:bg-slate-800/10">
                          <td className="py-3 font-semibold text-slate-200">{b.name}</td>
                          <td className="py-3 text-center text-white">{b.overs}</td>
                          <td className="py-3 text-center text-slate-400">{b.maidens}</td>
                          <td className="py-3 text-center text-slate-400">{b.runsConceded}</td>
                          <td className="py-3 text-center font-bold text-rose-400">{b.wickets}</td>
                          <td className="py-3 text-right font-mono text-slate-400">{b.economy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Exhaustive Commentary Stream View */}
        {activeTab === 'commentary' && (
          <div className="bg-[#0f172a] border border-slate-800/80 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-black text-slate-300 uppercase tracking-wider border-b border-slate-800/80 pb-4 mb-6">Full Log Feed Stream</h3>
            <div className="space-y-6">
              {matchData.commentary.map((log, index) => (
                <div key={index} className="flex gap-4 items-start border-b border-slate-800/30 pb-4 last:border-0 last:pb-0">
                  <span className="bg-slate-900 border border-slate-800 text-slate-300 font-mono text-sm font-bold px-3 py-1.5 rounded-lg min-w-[54px] text-center shadow-inner">
                    {log.over}.{log.ball}
                  </span>
                  <div className="space-y-1">
                    <span className={`inline-block text-xs font-black px-2 py-0.5 rounded uppercase tracking-wide ${
                      log.event === 'wicket' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      log.event === 'boundary' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      'bg-slate-800 text-slate-400'
                    }`}>
                      {log.scoreText}
                    </span>
                    <p className="text-base text-slate-200 font-medium leading-relaxed">{log.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
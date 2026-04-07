import { useState } from 'react';
import { useDatabase } from '../contexts/DatabaseContext';
import { useAuth } from '../contexts/AuthContext';
import { Activity, Users, Package, Settings, Search, MoreVertical } from 'lucide-react';

const AdminDashboard = () => {
  const { livreurs, missions } = useDatabase();
  const { user, logout } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'livreurs' | 'missions'>('dashboard');

  const pendingMissions = missions.filter(m => m.status === 'pending');
  const inProgressMissions = missions.filter(m => m.status === 'accepted' || m.status === 'in_progress');
  const completedMissions = missions.filter(m => m.status === 'completed');
  const onlineLivreurs = livreurs.filter(l => l.isOnline);

  const totalRevenus = completedMissions.reduce((acc, m) => acc + m.amount, 0);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex font-sans">
      
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col fixed h-full z-10">
        <div className="p-6">
          <h2 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
             <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white"><Package className="w-5 h-5"/></div>
             DeliLink <span className="text-brand-500 text-sm align-top">Admin</span>
          </h2>
          <p className="text-gray-400 text-xs mt-1">Connecté: {user?.displayName}</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4 text-sm font-medium">
          <button 
             onClick={() => setActiveTab('dashboard')} 
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'dashboard' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-700'}`}
          >
             <Activity className="w-5 h-5"/> Vue Générale
          </button>
          <button 
             onClick={() => setActiveTab('livreurs')} 
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'livreurs' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-700'}`}
          >
             <Users className="w-5 h-5"/> Livreurs ({livreurs.length})
          </button>
          <button 
             onClick={() => setActiveTab('missions')} 
             className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'missions' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-700'}`}
          >
             <Package className="w-5 h-5"/> Missions ({missions.length})
          </button>
        </nav>
        
        <div className="p-4 border-t border-gray-700">
           <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors" onClick={() => logout()}>
             Déconnexion
           </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-64 p-8">
         <header className="flex justify-between items-center mb-8">
            <h1 className="text-2xl font-bold">
               {activeTab === 'dashboard' ? 'Vue d\'ensemble' : activeTab === 'livreurs' ? 'Gestion des Livreurs' : 'Suivi des Missions'}
            </h1>
            <div className="flex items-center gap-4">
               <div className="relative">
                 <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500"/>
                 <input type="text" placeholder="Rechercher..." className="bg-gray-800 border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-brand-500 outline-none w-64"/>
               </div>
               <button className="p-2 bg-gray-800 rounded-full hover:bg-gray-700"><Settings className="w-5 h-5 text-gray-400"/></button>
            </div>
         </header>

         {activeTab === 'dashboard' && (
           <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                 <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700">
                    <div className="text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wider flex justify-between">Missions Totales </div>
                    <div className="text-3xl font-bold text-white">{missions.length}</div>
                 </div>
                 <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700">
                    <div className="text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wider">En cours / Attente</div>
                    <div className="text-3xl font-bold text-orange-400">{inProgressMissions.length + pendingMissions.length}</div>
                 </div>
                 <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700">
                    <div className="text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wider">Livreurs Actifs</div>
                    <div className="text-3xl font-bold text-brand-400">{onlineLivreurs.length} <span className="text-sm font-normal text-gray-500">/ {livreurs.length}</span></div>
                 </div>
                 <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 relative overflow-hidden">
                    <div className="absolute right-0 bottom-0 w-24 h-24 bg-brand-500/10 rounded-full -mr-8 -mb-8"></div>
                    <div className="text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wider">Valeur Commandes</div>
                    <div className="text-3xl font-bold text-white">{totalRevenus} <span className="text-lg">Dhs</span></div>
                 </div>
              </div>

              {/* Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6">
                    <h3 className="text-lg font-bold mb-4">Missions récentes</h3>
                    {missions.slice(0,5).length === 0 ? (
                       <p className="text-gray-500 text-sm">Aucune donnée.</p>
                    ) : (
                       <div className="space-y-3">
                          {missions.slice(0,5).map(m => (
                             <div key={m.id} className="flex justify-between items-center p-3 hover:bg-gray-700/50 rounded-lg">
                                <div>
                                   <p className="font-semibold text-sm">{m.snackName}</p>
                                   <p className="text-xs text-gray-400">{m.dropoffAddress}</p>
                                </div>
                                <span className={`text-xs px-2 py-1 rounded font-medium ${m.status === 'completed' ? 'bg-gray-700 text-gray-300' : m.status === 'pending' ? 'bg-orange-500/20 text-orange-400' : 'bg-brand-500/20 text-brand-400'}`}>
                                  {m.status}
                                </span>
                             </div>
                          ))}
                       </div>
                    )}
                 </div>
              </div>
           </div>
         )}
         
         {activeTab === 'livreurs' && (
           <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden">
             <table className="w-full text-left border-collapse">
                <thead>
                   <tr className="bg-gray-900 border-b border-gray-700 text-sm text-gray-400 uppercase tracking-wider">
                      <th className="p-4 font-medium">Livreur</th>
                      <th className="p-4 font-medium">Statut</th>
                      <th className="p-4 font-medium">Véhicule</th>
                      <th className="p-4 font-medium">Note</th>
                      <th className="p-4 font-medium text-right">Actions</th>
                   </tr>
                </thead>
                <tbody className="text-sm">
                   {livreurs.map(l => (
                      <tr key={l.id} className="border-b border-gray-700/50 hover:bg-gray-700/20">
                         <td className="p-4 font-medium text-white">{l.name}</td>
                         <td className="p-4">
                           <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${l.isOnline ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${l.isOnline ? 'bg-green-400' : 'bg-red-400'}`}></div>
                              {l.isOnline ? 'En ligne' : 'Hors ligne'}
                           </span>
                         </td>
                         <td className="p-4 text-gray-300">{l.vehicle}</td>
                         <td className="p-4 text-yellow-500 font-medium">⭐ {l.rating}</td>
                         <td className="p-4 text-right">
                           <button className="p-1 hover:bg-gray-700 rounded text-gray-400"><MoreVertical className="w-4 h-4"/></button>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
           </div>
         )}
         
         {activeTab === 'missions' && (
           <div className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden">
             <table className="w-full text-left border-collapse">
                <thead>
                   <tr className="bg-gray-900 border-b border-gray-700 text-sm text-gray-400 uppercase tracking-wider">
                      <th className="p-4 font-medium">ID / Date</th>
                      <th className="p-4 font-medium">Snack</th>
                      <th className="p-4 font-medium">Client (Dropoff)</th>
                      <th className="p-4 font-medium">Statut</th>
                      <th className="p-4 font-medium text-right">Montant</th>
                   </tr>
                </thead>
                <tbody className="text-sm">
                   {missions.map(m => (
                      <tr key={m.id} className="border-b border-gray-700/50 hover:bg-gray-700/20">
                         <td className="p-4">
                            <span className="font-mono text-xs text-gray-400">#{m.id.toUpperCase()}</span>
                            <div className="text-xs text-gray-500 mt-0.5">{new Date(m.createdAt).toLocaleTimeString()}</div>
                         </td>
                         <td className="p-4 font-medium text-white">{m.snackName}</td>
                         <td className="p-4 text-gray-300">{m.dropoffAddress}</td>
                         <td className="p-4">
                           <span className={`px-2 py-1 rounded text-xs font-semibold ${m.status === 'completed' ? 'bg-gray-700 text-gray-300' : m.status === 'pending' ? 'bg-orange-500/20 text-orange-400' : 'bg-brand-500/20 text-brand-400'}`}>
                             {m.status.toUpperCase()}
                           </span>
                         </td>
                         <td className="p-4 text-right font-bold text-white">{m.amount} Dhs</td>
                      </tr>
                   ))}
                </tbody>
             </table>
           </div>
         )}

      </div>
    </div>
  );
};

export default AdminDashboard;

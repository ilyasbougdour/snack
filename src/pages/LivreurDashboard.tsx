import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDatabase } from '../contexts/DatabaseContext';
import { MapPin, Navigation, CheckCircle, Bike, Phone } from 'lucide-react';

const LivreurDashboard = () => {
  const { user, logout } = useAuth();
  const { livreurs, missions, toggleLivreurStatus, updateMissionStatus } = useDatabase();

  const myLivreurProfile = livreurs.find(l => l.name === user?.displayName);
  const isOnline = myLivreurProfile?.isOnline || false;

  // Since we are mocking login with generic text, we'll map the UI visually.
  // Actually, handle toggle even if myLivreurProfile isn't perfect
  const handleToggleOnline = () => {
    if (myLivreurProfile) {
       toggleLivreurStatus(myLivreurProfile.id, !isOnline);
    } else {
       // if we are a mocked livreur not in the array, let's just pretend with the first one for the demo
       toggleLivreurStatus('mock-livreur-123', !isOnline);
    }
  };

  const pendingMissions = missions.filter(m => m.status === 'pending');
  const myActiveMissions = missions.filter(m => (m.status === 'accepted' || m.status === 'in_progress') && m.livreurId === (myLivreurProfile?.id || 'mock-livreur-123'));

  const [prevMissionsCount, setPrevMissionsCount] = useState(0);

  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (missions.length > prevMissionsCount && prevMissionsCount > 0) {
      const latest = missions[0];
      if (latest && latest.status === 'pending') {
        const sound = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        sound.play().catch(e => console.log('Audio empêché', e));

        if ("Notification" in window && Notification.permission === 'granted') {
          new Notification("Nouvelle Course DeliLink !", {
            body: `📍 ${latest.pickupAddress} -> ${latest.dropoffAddress}\n💰 ${latest.amount} Dhs`,
          });
        }
      }
    }
    setPrevMissionsCount(missions.length);
  }, [missions]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col max-w-md mx-auto relative shadow-2xl overflow-hidden font-sans">
      <div className="bg-white px-4 py-4 shadow-sm z-10 border-b border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <div>
             <h2 className="text-xl font-bold text-brand-600 tracking-tight">DeliLink</h2>
             <p className="text-xs text-gray-500 font-medium">Livreur • {user?.displayName}</p>
          </div>
          <button 
             onClick={handleToggleOnline}
             className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${isOnline ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}
          >
            <span className="text-xs font-bold uppercase tracking-wider">{isOnline ? 'En ligne' : 'Hors ligne'}</span>
            <div className={`h-2.5 w-2.5 rounded-full ${isOnline ? 'bg-green-500' : 'bg-gray-400'}`}></div>
          </button>
        </div>
        <button className="text-xs text-red-500 text-left hover:underline w-max font-medium" onClick={() => logout()}>Se déconnecter</button>
      </div>

      <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-6">
         
         {!isOnline ? (
           <div className="h-full mt-24 flex items-center justify-center">
             <div className="text-center">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-gray-400">
                  <Bike className="w-8 h-8"/>
                </div>
                <p className="text-gray-500 text-sm font-medium">Passez en ligne pour recevoir<br/>des propositions de livraison.</p>
             </div>
           </div>
         ) : (
           <>
              {/* Active Missions */}
              {myActiveMissions.length > 0 && (
                <div>
                   <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-3 flex items-center gap-2">
                     <span className="w-2 h-2 rounded-full bg-brand-500"></span>
                     Livraison en cours
                   </h3>
                   <div className="space-y-4">
                      {myActiveMissions.map(m => (
                         <div key={m.id} className="bg-white p-5 rounded-2xl shadow-sm border border-brand-100 relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-1 h-full bg-brand-500"></div>
                            <div className="flex justify-between items-start mb-4">
                               <p className="font-bold text-lg text-gray-800">{m.amount} Dhs</p>
                               <span className="px-2 py-1 bg-brand-50 text-brand-700 text-xs font-bold rounded">EN ROUTE</span>
                            </div>
                            
                            <div className="space-y-3 mb-5">
                               <div className="flex gap-3">
                                  <MapPin className="w-5 h-5 text-gray-400 shrink-0"/>
                                  <div>
                                     <p className="text-xs text-gray-500">De (Snack)</p>
                                     <p className="text-sm font-semibold text-gray-800">{m.pickupAddress}</p>
                                     <p className="text-xs text-gray-500">{m.snackName}</p>
                                  </div>
                               </div>
                               <div className="w-0.5 h-4 bg-gray-200 ml-2.5"></div>
                               <div className="flex gap-3">
                                  <Navigation className="w-5 h-5 text-brand-500 shrink-0"/>
                                  <div>
                                     <p className="text-xs text-gray-500">Vers (Client)</p>
                                     <p className="text-sm font-semibold text-gray-800">{m.dropoffAddress}</p>
                                     {m.clientPhone && (
                                       <a href={`tel:${m.clientPhone}`} className="text-sm font-bold text-brand-600 mt-1 flex items-center gap-1 hover:underline">
                                          <Phone className="w-3.5 h-3.5"/> {m.clientPhone}
                                       </a>
                                     )}
                                  </div>
                               </div>
                            </div>
                            
                            {m.description && (
                               <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-600 mb-4 border border-gray-100">
                                 <span className="font-semibold block mb-1">Détails :</span>
                                 {m.description}
                               </div>
                            )}

                            <button 
                               onClick={() => updateMissionStatus(m.id, 'completed')}
                               className="w-full bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-brand-500/20 transition-colors"
                            >
                               <CheckCircle className="w-5 h-5" />
                               Marquer comme Livrée
                            </button>
                         </div>
                      ))}
                   </div>
                </div>
              )}

              {/* Pending New Missions */}
              {myActiveMissions.length === 0 && (
                 <div>
                   <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-3 flex items-center gap-2">
                     <span className="w-2 h-2 border border-orange-500 rounded-full"></span>
                     Nouvelles Demandes ({pendingMissions.length})
                   </h3>
                   
                   {pendingMissions.length === 0 ? (
                      <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-200">
                         <div className="animate-pulse w-3 h-3 bg-brand-400 rounded-full mx-auto mb-3"></div>
                         <p className="text-gray-400 font-medium text-sm">En attente de commandes...</p>
                      </div>
                   ) : (
                      <div className="space-y-4">
                        {pendingMissions.map(m => (
                           <div key={m.id} className="bg-white p-4 rounded-2xl shadow-sm border border-orange-100">
                              <div className="flex justify-between items-center mb-3">
                                 <span className="text-xs font-bold text-orange-500 bg-orange-50 px-2 py-1 rounded">NOUVEAU</span>
                                 <p className="font-bold text-lg text-gray-800">{m.amount} Dhs</p>
                              </div>
                              <div className="space-y-2 mb-4">
                                 <div className="text-sm text-gray-600 flex items-center gap-1">
                                    <span className="font-semibold">De :</span> 
                                    {m.pickupCoordinates ? (
                                      <a href={`https://www.google.com/maps/dir/?api=1&destination=${m.pickupCoordinates.lat},${m.pickupCoordinates.lng}`} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline flex items-center gap-1">
                                        {m.pickupAddress} <MapPin className="w-3 h-3" />
                                      </a>
                                    ) : (
                                      m.pickupAddress
                                    )}
                                 </div>
                                 <p className="text-sm text-gray-600"><span className="font-semibold">Vers :</span> {m.dropoffAddress}</p>
                                 {m.clientPhone && <p className="text-sm text-gray-600"><span className="font-semibold">📞 :</span> {m.clientPhone}</p>}
                              </div>
                              <div className="flex gap-2">
                                 <button 
                                   onClick={() => updateMissionStatus(m.id, 'accepted', myLivreurProfile?.id || 'mock-livreur-123')}
                                   className="flex-1 bg-gray-900 text-white font-bold py-2.5 rounded-lg active:bg-gray-800 transition"
                                 >
                                   Accepter
                                 </button>
                              </div>
                           </div>
                        ))}
                      </div>
                   )}
                 </div>
              )}
           </>
         )}

      </div>
    </div>
  );
};

export default LivreurDashboard;

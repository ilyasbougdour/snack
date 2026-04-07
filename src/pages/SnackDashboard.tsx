import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDatabase } from '../contexts/DatabaseContext';
import { Bike, Clock, MapPin, Search, Package, Phone, Navigation } from 'lucide-react';

const SnackDashboard = () => {
  const { user, logout } = useAuth();
  const { livreurs, missions, createMission } = useDatabase();
  const [searchZone, setSearchZone] = useState('');
  
  const [pickup, setPickup] = useState(user?.displayName || "Mon Snack");
  const [dropoff, setDropoff] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [coordinates, setCoordinates] = useState<{lat: number, lng: number} | null>(null);

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setCoordinates({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => alert("Erreur de géolocalisation: " + err.message)
      );
    } else {
      alert("La géolocalisation n'est pas supportée.");
    }
  };

  const activeMissions = missions.filter(m => m.snackId === user?.uid && m.status !== 'completed');
  const availableLivreurs = livreurs.filter(l => l.isOnline && (searchZone === '' || l.name.toLowerCase().includes(searchZone.toLowerCase())));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(!dropoff || !user || !amount || !clientPhone) return;
    createMission({
      snackId: user.uid,
      snackName: user.displayName,
      pickupAddress: pickup,
      dropoffAddress: dropoff,
      clientPhone: clientPhone,
      description: description,
      amount: Number(amount),
      ...(coordinates && { pickupCoordinates: coordinates })
    });
    setDropoff('');
    setClientPhone('');
    setDescription('');
    setAmount('');
    setCoordinates(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-brand-600 tracking-tight">DeliLink</h1>
            <p className="text-sm text-gray-500">Espace Snack • {user?.displayName}</p>
          </div>
          <button 
            onClick={() => logout()}
            className="text-red-500 hover:text-red-700 font-medium text-sm transition"
          >
            Déconnexion
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-brand-500"></div>
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Package className="w-6 h-6 text-brand-500" />
              Nouvelle Livraison
            </h2>
            
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Point de récupération (Snack)</label>
                  <div className="relative mb-3 flex items-center gap-2">
                    <div className="relative flex-1">
                      <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <input type="text" value={pickup} onChange={(e) => setPickup(e.target.value)} required className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition" />
                    </div>
                    <button type="button" onClick={getLocation} title="Me localiser via GPS" className={`p-2.5 rounded-xl border transition-colors ${coordinates ? 'bg-green-50 border-green-200 text-green-600' : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100'}`}>
                      <Navigation className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Point de livraison (Client)</label>
                  <div className="relative mb-3">
                    <MapPin className="absolute left-3 top-3 w-5 h-5 text-brand-500" />
                    <input type="text" value={dropoff} onChange={(e) => setDropoff(e.target.value)} required placeholder="Saisir l'adresse ou le quartier..." className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition" />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input type="tel" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} required placeholder="Numéro du client (ex: 06...)" className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition" />
                  </div>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Détails de la commande (Optionnel)</label>
                <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex: 2 Tacos poulet, 1 Pizza, client à appeler à l'arrivée..." className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition resize-none"></textarea>
              </div>
              
               <div className="pt-6 flex items-center justify-between border-t border-gray-100">
                  <div className="flex-1 mr-6">
                     <label className="block text-sm font-semibold text-gray-700 mb-2">Tarif proposé (Dhs)</label>
                     <input type="number" min="1" required value={amount} onChange={(e) => setAmount(e.target.value === '' ? '' : Number(e.target.value))} placeholder="Ex: 15" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition text-gray-800 font-bold" />
                  </div>
                  <div className="flex-none mt-6">
                    <button type="submit" disabled={!dropoff || !amount} className="bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-semibold py-3 px-8 rounded-xl shadow-lg shadow-brand-500/30 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:transform-none disabled:shadow-none cursor-pointer disabled:cursor-not-allowed">
                      Trouver un livreur
                    </button>
                  </div>
               </div>
            </form>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
             <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><Clock className="w-5 h-5 text-orange-500"/> Livraisons en cours ({activeMissions.length})</h3>
             
             {activeMissions.length === 0 ? (
                <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                   <p className="text-gray-400 font-medium">Aucune livraison en cours actuellement.</p>
                </div>
             ) : (
                <div className="space-y-4">
                  {activeMissions.map(m => (
                    <div key={m.id} className="p-4 border border-gray-100 rounded-xl bg-orange-50/50 flex justify-between items-center">
                       <div>
                         <p className="font-bold text-gray-800">Vers: {m.dropoffAddress}</p>
                         <p className="text-sm text-gray-500 mt-1">{m.description || 'Sans description'}</p>
                       </div>
                       <div className="text-right">
                          <span className="inline-block px-3 py-1 bg-orange-100 text-orange-700 font-semibold rounded-full text-xs mb-2">
                            {m.status === 'pending' ? 'Recherche livreur...' : m.status === 'accepted' ? 'Livreur en route' : 'En cours de livraison'}
                          </span>
                          <p className="text-sm font-medium text-gray-800">{m.amount} Dhs</p>
                       </div>
                    </div>
                  ))}
                </div>
             )}
          </div>
        </div>

        <div className="space-y-6">
           <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 sticky top-24">
             <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-800">Livreurs en ligne</h2>
                <div className="flex items-center gap-2 px-3 py-1 bg-green-50 rounded-full">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                  </span>
                  <span className="text-xs font-bold text-green-700 uppercase tracking-wider">{availableLivreurs.length} dispos</span>
                </div>
             </div>
             
             <div className="relative mb-6">
               <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
               <input 
                 type="text" 
                 placeholder="Filtrer par quartier ou nom..." 
                 value={searchZone}
                 onChange={(e) => setSearchZone(e.target.value)}
                 className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
               />
             </div>
             
             <div className="space-y-3">
                {availableLivreurs.map(livreur => (
                  <div key={livreur.id} className="p-4 border border-gray-100 rounded-xl hover:border-brand-300 hover:shadow-md hover:bg-brand-50 transition-all cursor-pointer group bg-white">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold shadow-inner">
                          {livreur.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800 group-hover:text-brand-700 transition-colors">{livreur.name}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                            <span className="flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded text-gray-600"><Bike className="w-3 h-3"/> {livreur.vehicle}</span>
                            <span className="flex items-center gap-0.5 text-yellow-600 font-medium">⭐ {livreur.rating}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-800 text-sm">{livreur.price} Dhs</p>
                        <p className="text-xs text-brand-600 mt-1 font-medium bg-brand-100 px-2 py-0.5 rounded inline-block">{livreur.distance}</p>
                      </div>
                    </div>
                  </div>
                ))}
             </div>
           </div>
        </div>

      </main>
    </div>
  );
};

export default SnackDashboard;

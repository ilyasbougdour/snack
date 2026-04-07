import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import type { Role } from '../contexts/AuthContext';
import { User, Mail, Lock } from 'lucide-react';

const Login = () => {
  const { login, register } = useAuth();
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('snack');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, role, name);
      }
      // La redirection se fera via le <Navigate> conditionnel de App.tsx (lorsque user est détecté)
    } catch (err: any) {
      setError(err.message || 'Authentification refusée');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4 font-sans">
      <h1 className="text-5xl font-bold text-brand-600 mb-4 tracking-tight">DeliLink</h1>
      <p className="text-gray-500 mb-10 text-lg">La plateforme de livraison</p>
      
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">
           {isLogin ? 'Connexion' : 'Créer un compte'}
        </h2>
        
        {error && <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm font-medium rounded-xl border border-red-100">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
             <>
               <div className="space-y-4 pt-2 border-b border-gray-100 pb-6 mb-2">
                 <div>
                   <label className="block text-sm font-bold text-gray-700 mb-1.5">Nom d'affichage</label>
                   <div className="relative">
                     <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                     <input type="text" required value={name} onChange={e=>setName(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition" placeholder="Ex: Snack Assalam" />
                   </div>
                 </div>
                 <div>
                   <label className="block text-sm font-bold text-gray-700 mb-1.5">Vous êtes un...</label>
                   <select value={role || 'snack'} onChange={e=>setRole(e.target.value as Role)} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition font-medium text-gray-700">
                     <option value="snack">🏪 Responsable de Snack</option>
                     <option value="livreur">🛵 Coursier / Livreur</option>
                     <option value="admin">🛡️ Administrateur</option>
                   </select>
                 </div>
               </div>
             </>
          )}

          <div>
             <label className="block text-sm font-bold text-gray-700 mb-1.5">Adresse Email</label>
             <div className="relative">
               <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
               <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition" placeholder="email@exemple.com" />
             </div>
          </div>
          <div>
             <label className="block text-sm font-bold text-gray-700 mb-1.5">Mot de passe</label>
             <div className="relative">
               <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
               <input type="password" required value={password} onChange={e=>setPassword(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none transition" placeholder="••••••••" />
             </div>
          </div>

          <button type="submit" disabled={loading} className="w-full py-3.5 px-4 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl mt-6 transition transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:transform-none">
             {loading ? 'Chargement...' : (isLogin ? 'Se connecter' : 'Créer mon compte')}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-8">
           {isLogin ? "Pas encore de compte ?" : "Déjà un compte ?"}
           <button type="button" onClick={() => { setIsLogin(!isLogin); setError(''); }} className="ml-1.5 text-brand-600 font-bold hover:text-brand-700">
             {isLogin ? "S'inscrire" : "Se connecter"}
           </button>
        </p>
      </div>
    </div>
  );
};

export default Login;

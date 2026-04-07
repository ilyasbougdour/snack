import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export type Role = 'snack' | 'livreur' | 'admin' | null;

export interface AppUser {
  uid: string;
  email: string;
  role: Role;
  displayName: string;
}

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, role: Role, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              role: data.role as Role,
              displayName: data.displayName || 'Utilisateur'
            });
          } else {
             // Fallback
            setUser(null);
          }
        } catch(e) {
          console.error("Erreur de récupération profil", e);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const register = async (email: string, pass: string, role: Role, displayName: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const u = userCredential.user;
    
    // Create profile
    const userData = { role, displayName, email };
    await setDoc(doc(db, 'users', u.uid), userData);

    // If livreur, auto register in livreurs database
    if (role === 'livreur') {
      await setDoc(doc(db, 'livreurs', u.uid), {
         userId: u.uid,
         name: displayName,
         isOnline: false,
         vehicle: 'Moto',
         rating: 5.0,
         price: 15,
         distance: '0 km'
      });
    }

    setUser({
      uid: u.uid,
      email: u.email!,
      role,
      displayName
    });
  };

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

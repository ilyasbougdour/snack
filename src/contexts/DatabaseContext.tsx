import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, addDoc, updateDoc, doc, query, orderBy } from 'firebase/firestore';

export interface LivreurMock {
  id: string;
  name: string;
  rating: number;
  distance: string;
  vehicle: string;
  price: number;
  isOnline: boolean;
}

export interface MissionMock {
  id: string;
  snackId: string;
  snackName: string;
  livreurId?: string;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed';
  pickupAddress: string;
  dropoffAddress: string;
  clientPhone: string;
  pickupCoordinates?: { lat: number, lng: number };
  description: string;
  amount: number;
  createdAt: number;
}

interface DatabaseContextType {
  livreurs: LivreurMock[];
  missions: MissionMock[];
  toggleLivreurStatus: (id: string, isOnline: boolean) => Promise<void>;
  createMission: (mission: Omit<MissionMock, 'id' | 'createdAt' | 'status'>) => Promise<void>;
  updateMissionStatus: (missionId: string, status: MissionMock['status'], livreurId?: string) => Promise<void>;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

export const DatabaseProvider = ({ children }: { children: ReactNode }) => {
  const [livreurs, setLivreurs] = useState<LivreurMock[]>([]);
  const [missions, setMissions] = useState<MissionMock[]>([]);

  useEffect(() => {
    // Écoute en temps réel de la collection 'livreurs'
    const unsubLivreurs = onSnapshot(collection(db, 'livreurs'), (snapshot) => {
       const l: LivreurMock[] = [];
       snapshot.forEach(document => {
          l.push({ id: document.id, ...document.data() } as LivreurMock);
       });
       setLivreurs(l);
    });

    // Écoute en temps réel de la collection 'missions' ordonnée par date
    const q = query(collection(db, 'missions'), orderBy('createdAt', 'desc'));
    const unsubMissions = onSnapshot(q, (snapshot) => {
       const m: MissionMock[] = [];
       snapshot.forEach(document => {
          m.push({ id: document.id, ...document.data() } as MissionMock);
       });
       setMissions(m);
    });

    return () => {
       unsubLivreurs();
       unsubMissions();
    };
  }, []);

  const toggleLivreurStatus = async (id: string, isOnline: boolean) => {
    await updateDoc(doc(db, 'livreurs', id), { isOnline });
  };

  const createMission = async (missionData: Omit<MissionMock, 'id' | 'createdAt' | 'status'>) => {
    await addDoc(collection(db, 'missions'), {
      ...missionData,
      status: 'pending',
      createdAt: Date.now(),
    });
  };

  const updateMissionStatus = async (missionId: string, status: MissionMock['status'], livreurId?: string) => {
    const updateData: any = { status };
    if (livreurId) updateData.livreurId = livreurId;
    await updateDoc(doc(db, 'missions', missionId), updateData);
  };

  return (
    <DatabaseContext.Provider value={{ livreurs, missions, toggleLivreurStatus, createMission, updateMissionStatus }}>
      {children}
    </DatabaseContext.Provider>
  );
};

export const useDatabase = () => {
  const context = useContext(DatabaseContext);
  if (!context) throw new Error('useDatabase must be used within a DatabaseProvider');
  return context;
};

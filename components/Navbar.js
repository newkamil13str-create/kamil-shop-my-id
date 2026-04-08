"use client";
import Link from 'next/link';
import { useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { useStore } from '@/lib/store';
import { Wallet, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, setUser } = useStore();

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        const unsubDoc = onSnapshot(doc(db, "users", currentUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            setUser({ uid: currentUser.uid, ...docSnap.data() });
          } else {
            // Jika user auth ada tapi data di firestore belum terbuat sempurna
             setUser({ uid: currentUser.uid, email: currentUser.email, name: "User", balance: 0 });
          }
        });
        return () => unsubDoc();
      } else {
        setUser(null);
      }
    });
    return () => unsubAuth();
  }, [setUser]);

  return (
    <nav className="fixed top-0 w-full z-50 glass-panel h-20 flex items-center border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center w-full">
        <Link href="/" className="text-3xl font-black tracking-widest text-gold drop-shadow-md">
          KAMIL<span className="text-white">SHOP</span>
        </Link>
        <div className="flex items-center gap-6">
          {user ? (
            <>
              <div className="hidden md:flex flex-col text-right">
                <span className="text-sm font-bold text-white">{user.name}</span>
                <span className="text-xs text-gold-400 font-mono tracking-wider">Rp {user.balance?.toLocaleString('id-ID') || 0}</span>
              </div>
              <Link href="/aktivitas" className="p-2 hover:bg-white/10 rounded-full transition duration-300">
                <Wallet size={22} className="text-gold-400"/>
              </Link>
              {user.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL && (
                <Link href="/admin/dashboard" className="text-xs border border-gold-500 text-gold-500 px-4 py-1.5 rounded-full hover:bg-gold-500 hover:text-black font-bold transition">ADMIN PANEL</Link>
              )}
              <button onClick={() => signOut(auth)} className="text-white/50 hover:text-red-500 transition">
                <LogOut size={22}/>
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-bold text-white/70 hover:text-white transition">Login</Link>
              <Link href="/register" className="btn-gold px-6 py-2.5 rounded-full text-sm">Create Account</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

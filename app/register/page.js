"use client";
import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Swal from 'sweetalert2';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", userCredential.user.uid), {
        name, email, balance: 0, createdAt: new Date()
      });
      Swal.fire({ icon: 'success', title: 'Welcome!', text: 'Akun berhasil dibuat.', background: '#0a0a0a', color: '#fff' });
      router.push('/');
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Gagal', text: error.message, background: '#0a0a0a', color: '#fff' });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[75vh] px-4">
      <form onSubmit={handleRegister} className="glass-panel p-10 md:p-14 rounded-[2rem] w-full max-w-md relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold-600 to-gold-300"></div>
        <h2 className="text-3xl font-black text-white mb-10 text-center tracking-widest">JOIN MEMBER</h2>
        <input type="text" placeholder="Full Name" onChange={e => setName(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 mb-5 text-white focus:border-gold-500 outline-none transition placeholder:text-white/20" />
        <input type="email" placeholder="Email Address" onChange={e => setEmail(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 mb-5 text-white focus:border-gold-500 outline-none transition placeholder:text-white/20" />
        <input type="password" placeholder="Password (Min 6 chars)" onChange={e => setPassword(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 mb-10 text-white focus:border-gold-500 outline-none transition placeholder:text-white/20" />
        <button type="submit" className="w-full btn-gold py-4 rounded-2xl text-lg tracking-widest">REGISTER</button>
        <p className="mt-8 text-center text-white/40 text-sm">Already have an account? <Link href="/login" className="text-gold-400 font-bold hover:underline">Login Here</Link></p>
      </form>
    </div>
  );
}

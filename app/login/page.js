"use client";
import { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Swal from 'sweetalert2';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      if (email === process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
        router.push('/admin/dashboard');
      } else {
        router.push('/');
      }
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'Akses Ditolak', text: 'Email atau password salah!', background: '#0a0a0a', color: '#fff' });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[75vh] px-4">
      <form onSubmit={handleLogin} className="glass-panel p-10 md:p-14 rounded-[2rem] w-full max-w-md relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-gold-600 to-gold-300"></div>
        <h2 className="text-3xl font-black text-white mb-10 text-center tracking-widest">AUTHENTICATION</h2>
        <input type="email" placeholder="Email Address" onChange={e => setEmail(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 mb-5 text-white focus:border-gold-500 outline-none transition placeholder:text-white/20" />
        <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 mb-10 text-white focus:border-gold-500 outline-none transition placeholder:text-white/20" />
        <button type="submit" className="w-full btn-gold py-4 rounded-2xl text-lg tracking-widest">LOGIN</button>
        <p className="mt-8 text-center text-white/40 text-sm">New to Kamil Shop? <Link href="/register" className="text-gold-400 font-bold hover:underline">Register Here</Link></p>
      </form>
    </div>
  );
}

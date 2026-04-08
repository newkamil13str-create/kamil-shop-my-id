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
      // 1. Buat user di Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // 2. Langsung simpan data user ke Firestore
      await setDoc(doc(db, "users", userCredential.user.uid), {
        name, 
        email, 
        balance: 0, 
        createdAt: new Date()
      });

      // 3. Sukses! Langsung arahkan ke homepage
      Swal.fire({ 
        icon: 'success', 
        title: 'Berhasil!', 
        text: 'Akun dibuat, selamat datang!', 
        background: '#0a0a0a', 
        color: '#fff',
        timer: 1500
      });
      
      // Router otomatis bawa state login karena Firebase Auth sudah nembak sesi
      router.push('/'); 
    } catch (error) {
      Swal.fire({ 
        icon: 'error', 
        title: 'Gagal', 
        text: error.message.replace('Firebase:', ''), 
        background: '#0a0a0a', 
        color: '#fff' 
      });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[75vh] px-4">
      <form onSubmit={handleRegister} className="glass-panel p-10 md:p-14 rounded-[2rem] w-full max-w-md">
        <h2 className="text-3xl font-black text-white mb-10 text-center">JOIN MEMBER</h2>
        <input type="text" placeholder="Full Name" onChange={e => setName(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 mb-5 text-white" />
        <input type="email" placeholder="Email Address" onChange={e => setEmail(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 mb-5 text-white" />
        <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 mb-10 text-white" />
        <button type="submit" className="w-full btn-gold py-4 rounded-2xl font-bold">REGISTER & LOGIN</button>
      </form>
    </div>
  );
}

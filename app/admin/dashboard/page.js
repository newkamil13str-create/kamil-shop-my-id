"use client";
import { useState, useEffect } from 'react';
import { db, storage, auth } from '@/lib/firebase';
import { collection, addDoc, doc, setDoc, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { PackagePlus, Settings, LogOut, ShieldAlert } from 'lucide-react';
import { signOut } from 'firebase/auth';

export default function AdminDashboard() {
  const { user } = useStore();
  const router = useRouter();
  
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [desc, setDesc] = useState('');
  const [maintenance, setMaintenance] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user === null) return;
    if (user && user.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
      router.push('/');
    }
    const loadConfig = async () => {
      const snap = await getDoc(doc(db, 'settings', 'config'));
      if(snap.exists()) setMaintenance(snap.data().maintenance);
    };
    loadConfig();
  }, [user, router]);

  const handlePost = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let imageUrl = "";
      if (file) {
        const imageRef = ref(storage, `products/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(imageRef, file);
        imageUrl = await getDownloadURL(snapshot.ref);
      }

      await addDoc(collection(db, "products"), {
        title, price: Number(price), desc, imageUrl, createdAt: new Date()
      });

      Swal.fire({ icon: 'success', title: 'Product Published', background: '#0a0a0a', color: '#fff' });
      setTitle(''); setPrice(''); setDesc(''); setFile(null);
      document.getElementById('fileInput').value = "";
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Upload Failed', text: err.message, background: '#0a0a0a', color: '#fff' });
    }
    setLoading(false);
  };

  const toggleMaintenance = async () => {
    const newVal = !maintenance;
    await setDoc(doc(db, 'settings', 'config'), { maintenance: newVal });
    setMaintenance(newVal);
    Swal.fire({title: 'Status Updated', text: `Maintenance is now ${newVal ? 'ON' : 'OFF'}`, icon: 'info', background: '#0a0a0a', color: '#fff'});
  };

  if (!user || user.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
    return <div className="text-center mt-32 text-red-500 flex justify-center items-center gap-3"><ShieldAlert/> RESTRICTED AREA</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-4 gap-8 mt-10">
      
      {/* Sidebar Admin */}
      <div className="lg:col-span-1 space-y-6">
        <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-red-600"></div>
          <h2 className="text-2xl font-black mb-8 text-white tracking-widest">COMMAND<br/><span className="text-red-500">CENTER</span></h2>
          
          <button onClick={toggleMaintenance} className={`w-full py-4 rounded-2xl font-bold mb-4 flex items-center justify-center gap-2 transition duration-300 ${maintenance ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}`}>
            <Settings size={18}/> {maintenance ? 'MAINTENANCE ON' : 'MAINTENANCE OFF'}
          </button>
          
          <button onClick={() => signOut(auth)} className="w-full bg-transparent border border-red-500/30 text-red-500 py-4 rounded-2xl font-bold hover:bg-red-500 hover:text-white transition duration-300 flex items-center justify-center gap-2">
            <LogOut size={18}/> SIGN OUT
          </button>
        </div>
      </div>

      {/* Main Panel - Post Produk */}
      <div className="lg:col-span-3 glass-panel p-8 md:p-12 rounded-3xl border-t-2 border-t-gold-500">
        <h2 className="text-3xl font-black mb-10 flex items-center gap-4 text-white tracking-widest">
          <PackagePlus className="text-gold-500" size={32}/> POST NEW STOCK
        </h2>
        
        <form onSubmit={handlePost} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-white/40 mb-2 text-xs tracking-widest font-bold">PRODUCT IMAGE</label>
              <input type="file" id="fileInput" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="w-full bg-black/50 border border-white/10 p-4 rounded-2xl text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-gold-500 file:text-black hover:file:bg-gold-400" required />
            </div>
            <div className="md:col-span-2">
              <label className="block text-white/40 mb-2 text-xs tracking-widest font-bold">PRODUCT TITLE</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 text-white focus:border-gold-500 outline-none transition" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-white/40 mb-2 text-xs tracking-widest font-bold">PRICE (IDR)</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 text-white focus:border-gold-500 outline-none transition" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-white/40 mb-2 text-xs tracking-widest font-bold">DESCRIPTION</label>
              <textarea value={desc} onChange={(e) => setDesc(e.target.value)} required rows="5" className="w-full bg-black/50 border border-white/10 rounded-2xl px-5 py-4 text-white focus:border-gold-500 outline-none transition resize-none"></textarea>
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full btn-gold py-5 rounded-2xl text-lg tracking-widest mt-6 disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? 'UPLOADING ASSETS...' : 'PUBLISH TO STORE'}
          </button>
        </form>
      </div>

    </div>
  );
}

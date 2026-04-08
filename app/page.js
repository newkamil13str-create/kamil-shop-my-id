"use client";
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, updateDoc, addDoc } from 'firebase/firestore';
import { useStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [isMaintenance, setIsMaintenance] = useState(false);
  const { user } = useStore();
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const setRef = doc(db, 'settings', 'config');
        const setSnap = await getDoc(setRef);
        if(setSnap.exists() && setSnap.data().maintenance) setIsMaintenance(true);

        const querySnapshot = await getDocs(collection(db, "products"));
        const items = [];
        querySnapshot.forEach((doc) => items.push({ id: doc.id, ...doc.data() }));
        setProducts(items.sort((a,b) => b.createdAt - a.createdAt));
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);

  const handleBuy = async (product) => {
    if (!user) {
      Swal.fire({ title: 'Akses Ditolak', text: 'Harap login terlebih dahulu untuk membeli produk.', icon: 'warning', background: '#0a0a0a', color: '#fff' });
      return router.push('/login');
    }

    const result = await Swal.fire({
      title: `<span style="color:#facc15">Beli ${product.title}?</span>`,
      html: `Pilih metode pembayaran untuk <b>Rp ${product.price.toLocaleString('id-ID')}</b>`,
      background: '#0a0a0a', color: '#fff',
      showDenyButton: true, showCancelButton: true,
      confirmButtonText: 'Potong Saldo',
      denyButtonText: 'Direct (Pakasir)',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#ca8a04',
      denyButtonColor: '#3b82f6',
      customClass: { popup: 'border border-white/10 rounded-2xl' }
    });

    if (result.isConfirmed) {
      if (user.balance < product.price) {
        return Swal.fire({ title: 'Saldo Tidak Cukup', text: 'Silakan top up dulu di menu aktivitas.', icon: 'error', background: '#0a0a0a', color: '#fff' });
      }
      try {
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, { balance: user.balance - product.price });
        await addDoc(collection(db, 'transactions'), {
          uid: user.uid, type: 'BUY', item: product.title, amount: product.price, status: 'SUCCESS', date: new Date()
        });
        Swal.fire({ title: 'Berhasil!', text: 'Pembelian sukses. Saldo telah dipotong.', icon: 'success', background: '#0a0a0a', color: '#fff' });
      } catch (e) {
        Swal.fire('Error', 'Terjadi kesalahan sistem.', 'error');
      }
    } else if (result.isDenied) {
      try {
        Swal.showLoading();
        const res = await fetch('/api/checkout', {
          method: 'POST', body: JSON.stringify({ amount: product.price, customerName: user.name, notes: `BELI_${product.title}` })
        });
        const data = await res.json();
        if (data.data?.checkout_url) window.location.href = data.data.checkout_url;
      } catch (e) {
        Swal.fire('Error', 'Gagal memanggil pembayaran direct.', 'error');
      }
    }
  };

  if (isMaintenance && user?.email !== process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
    return <div className="min-h-screen flex items-center justify-center"><h1 className="text-4xl text-gold font-black tracking-widest animate-pulse">🛠 SYSTEM MAINTENANCE 🛠</h1></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6">
      <header className="mb-20 mt-10 text-center">
        <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter">EXCLUSIVE <span className="text-gold">ASSETS</span></h1>
        <p className="text-white/40 text-lg md:text-xl font-light tracking-wide">Premium digital catalog for your needs.</p>
      </header>

      {products.length === 0 ? (
        <div className="text-center text-white/30 py-20 font-mono text-sm border border-dashed border-white/10 rounded-3xl">NO PRODUCTS AVAILABLE YET</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {products.map(p => (
            <div key={p.id} className="glass-panel rounded-3xl overflow-hidden group hover:-translate-y-2 transition duration-500">
              <div className="h-56 w-full bg-[#111] overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
                {p.imageUrl && <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover group-hover:scale-110 group-hover:opacity-70 transition duration-700" />}
              </div>
              <div className="p-8 relative z-20 -mt-12">
                <h3 className="text-2xl font-bold mb-3 text-white drop-shadow-md">{p.title}</h3>
                <p className="text-white/50 text-sm mb-8 line-clamp-2 leading-relaxed">{p.desc}</p>
                <div className="flex justify-between items-center">
                  <span className="text-gold-400 font-mono font-black text-xl">Rp {p.price.toLocaleString('id-ID')}</span>
                  <button onClick={() => handleBuy(p)} className="bg-white text-black px-8 py-2.5 rounded-full font-bold hover:bg-gold-400 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]">Beli</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

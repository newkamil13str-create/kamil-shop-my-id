"use client";
import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useStore } from '@/lib/store';
import Swal from 'sweetalert2';

export default function Aktivitas() {
  const { user } = useStore();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if(!user) return;
    const fetchHistory = async () => {
      const q = query(collection(db, "transactions"), where("uid", "==", user.uid));
      const querySnapshot = await getDocs(q);
      const data = [];
      querySnapshot.forEach(doc => data.push(doc.data()));
      setHistory(data.sort((a,b) => b.date - a.date));
    };
    fetchHistory();
  }, [user]);

  const handleTopUp = async () => {
    const { value: amount } = await Swal.fire({
      title: 'Top Up Saldo',
      input: 'number',
      inputLabel: 'Masukkan Nominal (Minimal 10000)',
      inputPlaceholder: '50000',
      background: '#0a0a0a', color: '#fff',
      showCancelButton: true,
      confirmButtonColor: '#ca8a04'
    });

    if (amount && Number(amount) >= 10000) {
      try {
        Swal.showLoading();
        const res = await fetch('/api/checkout', {
          method: 'POST', body: JSON.stringify({ amount: Number(amount), customerName: user.name, notes: `TOPUP_${user.uid}` })
        });
        const data = await res.json();
        if (data.data?.checkout_url) window.location.href = data.data.checkout_url;
      } catch (e) {
        Swal.fire('Error', 'Gagal memanggil API Top Up', 'error');
      }
    }
  };

  if(!user) return <div className="text-center mt-32 text-white/40 tracking-widest">AUTHORIZATION REQUIRED</div>;

  return (
    <div className="max-w-4xl mx-auto px-6 mt-10">
      <div className="glass-panel p-10 rounded-[2rem] mb-12 flex flex-col md:flex-row justify-between items-center border-gold-500/20 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-gold-600/10 rounded-full blur-3xl"></div>
        <div className="mb-6 md:mb-0 text-center md:text-left z-10">
          <p className="text-white/40 tracking-widest text-sm mb-2">AVAILABLE BALANCE</p>
          <h2 className="text-5xl font-black text-gold-400 font-mono drop-shadow-lg">Rp {user.balance?.toLocaleString('id-ID')}</h2>
        </div>
        <button onClick={handleTopUp} className="btn-gold px-10 py-4 rounded-full tracking-widest z-10 w-full md:w-auto">TOP UP FUND</button>
      </div>

      <h3 className="text-xl font-bold mb-6 text-white/70 tracking-widest">TRANSACTION HISTORY</h3>
      <div className="glass-panel rounded-3xl overflow-hidden">
        {history.length === 0 ? <p className="p-10 text-center text-white/20 font-mono text-sm">NO TRANSACTIONS FOUND</p> : history.map((h, i) => (
          <div key={i} className="p-6 border-b border-white/5 flex justify-between items-center hover:bg-white/5 transition duration-300">
            <div>
              <p className="font-bold text-white mb-1">{h.item || 'Top Up Saldo'}</p>
              <p className="text-xs text-white/40 font-mono">{new Date(h.date.seconds * 1000).toLocaleString()}</p>
            </div>
            <div className="text-right">
              <p className={`font-mono font-bold text-lg ${h.type === 'BUY' ? 'text-red-400' : 'text-green-400'}`}>
                {h.type === 'BUY' ? '-' : '+'} Rp {h.amount.toLocaleString()}
              </p>
              <span className="text-[10px] bg-white/10 px-3 py-1 rounded-full text-white/60 tracking-widest">{h.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

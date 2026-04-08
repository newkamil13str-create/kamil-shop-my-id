"use client";
import { MessageSquareText } from 'lucide-react';

export default function ChatWidget() {
  const openChat = () => {
    window.open('https://wa.me/6281234567890?text=Halo%20Admin%20Kamil%20Shop,%20saya%20butuh%20bantuan', '_blank');
  };

  return (
    <button onClick={openChat} className="fixed bottom-6 right-6 bg-gradient-to-r from-green-500 to-emerald-600 text-black p-4 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:scale-110 transition-transform z-50">
      <MessageSquareText size={28} />
    </button>
  );
}

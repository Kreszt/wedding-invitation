import { useState, useEffect } from 'react'

function App() {
  const [guestName, setGuestName] = useState(null);
  const [isUnlocked, setIsUnlocked] = useState(false);

  useEffect(() => {
    // Membaca query parameter dari URL, misal: website.com/?to=Iffah
    const queryParams = new URLSearchParams(window.location.search);
    const guest = queryParams.get('to');
    
    if (guest) {
      setGuestName(guest);
    }
  }, []);

  const handleOpenInvitation = () => {
    // Di sini nanti kita akan sisipkan logika untuk Play Music
    setIsUnlocked(true);
  };

  // Skenario 1: Link dibuka tanpa nama tamu
  if (!guestName) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-zinc-950 text-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Akses Ditolak</h1>
          <p className="mt-2 text-zinc-400">Silakan gunakan link undangan resmi Anda.</p>
        </div>
      </div>
    );
  }

  // Skenario 2: Link valid, menampilkan Cover Depan
  if (!isUnlocked) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-zinc-900 text-white shadow-2xl">
        <p className="mb-2 text-sm uppercase tracking-widest text-yellow-500">Pernikahan Kami</p>
        <h1 className="mb-8 text-5xl font-serif">Imam & Calon Istri</h1>
        
        <p className="mb-4 text-zinc-400">Kepada Yth,</p>
        <h2 className="mb-8 text-3xl font-bold text-yellow-400">{guestName}</h2>
        
        <button 
          onClick={handleOpenInvitation}
          className="rounded border border-yellow-500 bg-transparent px-6 py-2 text-yellow-500 transition-colors hover:bg-yellow-500 hover:text-zinc-900"
        >
          Buka Undangan
        </button>
      </div>
    );
  }

  // Skenario 3: Undangan Terbuka (Main Content)
  return (
    <div className="min-h-screen w-full bg-zinc-950 text-white">
      {/* Nanti kita pecah menjadi komponen: <Information />, <Gallery />, <RSVP /> */}
      <section className="flex h-screen flex-col items-center justify-center border-b border-zinc-800">
        <h2 className="text-3xl text-yellow-500">Informasi Acara</h2>
        <p className="mt-4">Selamat datang, {guestName}. Konten utama ada di sini.</p>
      </section>
      
      <section className="flex h-screen flex-col items-center justify-center">
        <h2 className="text-3xl text-yellow-500">RSVP & Ucapan</h2>
        <p className="mt-4">Formulir GAS akan diintegrasikan di sini.</p>
      </section>
    </div>
  );
}

export default App;
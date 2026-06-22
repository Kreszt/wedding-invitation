import { useState, useEffect, useRef } from 'react';

const GAS_URL = import.meta.env.VITE_GAS_ENDPOINT;

function App() {
  const [isValidating, setIsValidating] = useState(true);
  const [guestName, setGuestName] = useState(null);
  
  const [hasResponded, setHasResponded] = useState(false);
  const [pastRsvp, setPastRsvp] = useState(null);
  const [communityWishes, setCommunityWishes] = useState([]); // State untuk ucapan tamu lain

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef(null);

  const [rsvpData, setRsvpData] = useState({
    attendance: 'Hadir',
    jumlah: 1,
    message: ''
  });

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const slug = queryParams.get('to');
    
    if (slug) {
      validateGuestSlug(slug);
    } else {
      setIsValidating(false);
    }
  }, []);

  const validateGuestSlug = async (slug) => {
    try {
      const response = await fetch(`${GAS_URL}?action=validate_slug&slug=${slug}`);
      const data = await response.json();
      
      if (data.status === 'valid') {
        setGuestName(data.guestName);
        fetchRsvpHistory(data.guestName);
      } else {
        setIsValidating(false);
      }
    } catch (error) {
      console.error("Validation failed:", error);
      setIsValidating(false);
    }
  };

  const fetchRsvpHistory = async (name) => {
    try {
      const response = await fetch(`${GAS_URL}?name=${encodeURIComponent(name)}`);
      const data = await response.json();
      
      if (data.hasResponded) {
        setHasResponded(true);
        const userWish = data.wishes.find(w => w.nama.toLowerCase() === name.toLowerCase());
        setPastRsvp({
          attendance: data.statusKehadiran,
          count: data.guestCount,
          message: userWish ? userWish.pesan : ''
        });
      }

      // Mengambil 5 ucapan tamu lain secara acak/terbaru untuk ditampilkan
      if (data.wishes && data.wishes.length > 0) {
        const others = data.wishes
          .filter(w => w.nama.toLowerCase() !== name.toLowerCase())
          .slice(0, 5); // Batasi maksimal 5 ucapan agar tidak berat
        setCommunityWishes(others);
      }

    } catch (error) {
      console.error("Failed to fetch RSVP history:", error);
    } finally {
      setIsValidating(false);
    }
  };

  const handleOpenInvitation = () => {
    // Membuka kunci UI
    setIsUnlocked(true);
    
    // Mengeksekusi audio secara langsung
    if (audioRef.current) {
      audioRef.current.volume = 0.5;
      const playPromise = audioRef.current.play();
      
      // Menangani error jika browser tetap memblokir autoplay
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.warn("Autoplay dicegah oleh browser. User harus menekan tombol unmute.", error);
          setIsMuted(true); // Secara otomatis set state UI ke muted jika ditolak browser
        });
      }
    }
  };

  const toggleAudio = () => {
    if (audioRef.current) {
      if (audioRef.current.paused || isMuted) {
        audioRef.current.play();
        audioRef.current.muted = false;
        setIsMuted(false);
      } else {
        audioRef.current.muted = true;
        setIsMuted(true);
      }
    }
  };

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      const response = await fetch(GAS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          nama: guestName,
          kehadiran: rsvpData.attendance,
          jumlah: parseInt(rsvpData.jumlah, 10),
          pesan: rsvpData.message
        })
      });

      const result = await response.json();
      if (result.status === 'success') {
        setHasResponded(true);
        setPastRsvp({
          attendance: rsvpData.attendance,
          count: rsvpData.jumlah,
          message: rsvpData.message
        });
        // Reload history agar ucapan baru masuk ke state (opsional)
      } else if (result.status === 'exists') {
        alert("Anda sudah pernah mengisi form RSVP ini sebelumnya.");
      }
    } catch (error) {
      alert("Gagal mengirim data. Pastikan koneksi internet stabil.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isValidating) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-creme text-charcoal">
        <p className="animate-pulse font-serif text-lg text-lilac tracking-widest">Memverifikasi undangan...</p>
      </div>
    );
  }

  if (!guestName) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-creme p-6">
        <div className="text-center p-10 bg-white shadow-xl border-t-4 border-terracotta rounded-sm max-w-md w-full">
          <h1 className="text-2xl font-serif text-charcoal mb-4">Akses Ditolak</h1>
          <p className="text-sm font-sans text-gray-500">Mohon berkenan menggunakan tautan undangan resmi yang telah diberikan kepada Anda.</p>
        </div>
      </div>
    );
  }

  if (!isUnlocked) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-gradient-to-br from-creme via-white to-lilac/20 text-charcoal p-6 text-center relative overflow-hidden">
        <div className="absolute top-[-5%] left-[-10%] w-72 h-72 bg-lilac/30 rounded-full blur-[80px] animate-float"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 bg-terracotta/10 rounded-full blur-[80px] animate-float" style={{ animationDelay: '2s' }}></div>

        <div className="z-10 flex flex-col items-center animate-fade-in-up">
          <p className="mb-4 text-xs uppercase tracking-[0.3em] text-terracotta font-semibold">The Wedding Of</p>
          <h1 className="mb-10 text-5xl md:text-6xl font-serif text-charcoal">
            Lathifah <span className="text-5xl text-lilac mx-2 drop-shadow-sm">&</span> Imam
          </h1>
          
          <p className="mb-2 text-sm font-sans text-gray-500 uppercase tracking-widest">Kepada Yth,</p>
          <h2 className="mb-12 text-2xl md:text-3xl font-serif text-charcoal capitalize border-b border-lilac/40 pb-2 px-6">{guestName}</h2>
          
          <button 
            onClick={handleOpenInvitation}
            className="animate-bounce rounded-none border border-lilac bg-transparent px-8 py-3 text-sm tracking-widest uppercase text-charcoal shadow-sm transition-all hover:bg-lilac hover:text-white hover:border-lilac"
          >
            Buka Undangan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full overflow-y-scroll snap-y snap-mandatory bg-creme text-charcoal font-sans selection:bg-lilac selection:text-white relative scroll-smooth">
      {/* Penambahan Preload Auto */}
      <audio ref={audioRef} src="./lagu.mp3" loop preload="auto" />

      {/* Hero & Profile Section */}
      <section className="min-h-screen w-full flex flex-col items-center justify-center p-8 text-center relative bg-gradient-to-b from-lilac/10 to-creme snap-center snap-always">
        <div className="w-[1px] h-24 bg-lilac/50 mb-10 animate-fade-in-up"></div>
        
        {/* Kutipan Baru yang Lebih Universal */}
        <p className="text-gray-600 mb-16 italic max-w-md px-4 text-lg font-serif leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          "Love does not consist in gazing at each other, but in looking outward together in the same direction." <br/>
          <span className="text-xs font-sans not-italic text-terracotta tracking-widest mt-4 block uppercase">— Antoine de Saint-Exupéry</span>
        </p>
        
        <div className="flex flex-col md:flex-row gap-16 justify-center items-center w-full max-w-4xl mb-12 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <div className="text-center group">
            <h3 className="text-3xl font-serif text-charcoal mb-4">dr. Lathifah Hurul'aini</h3>
            <p className="text-gray-500 text-xs tracking-widest uppercase mb-1">Putri Pertama dari</p>
            <p className="font-medium text-sm text-charcoal">Bpk. H. Asep Saefudin <br/> & Ibu Eka Kartika Ningsih</p>
          </div>
          <div className="text-lilac text-5xl font-serif md:px-8 opacity-80">&</div>
          <div className="text-center group">
            <h3 className="text-3xl font-serif text-charcoal mb-4">Imam Abdul Karim Sulaiman, S.Kom</h3>
            <p className="text-gray-500 text-xs tracking-widest uppercase mb-1">Putra Pertama dari</p>
            <p className="font-medium text-sm text-charcoal">Alm. H. Dipl.-ing Andhi Sulaiman <br/> & Drg. Ambar Hardiani Wijayanti M.KM</p>
          </div>
        </div>
      </section>

      {/* Schedule & Location Section */}
      <section className="min-h-screen w-full flex flex-col items-center justify-center p-6 text-center bg-white relative snap-center snap-always">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-[0.03]"></div>
        
        <div className="p-10 border border-lilac/30 rounded-sm w-full max-w-md relative shadow-[0_10px_40px_-15px_rgba(214,202,221,0.4)] bg-creme z-10 animate-fade-in-up">
          <div className="absolute top-2 left-2 w-4 h-4 border-t border-l border-lilac"></div>
          <div className="absolute top-2 right-2 w-4 h-4 border-t border-r border-lilac"></div>
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b border-l border-lilac"></div>
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b border-r border-lilac"></div>

          <p className="text-terracotta text-xs tracking-[0.3em] uppercase font-semibold mb-2">Jadwal Acara</p>
          <h3 className="text-3xl font-serif text-charcoal mb-8">Waktu & Tempat</h3>
          
          <div className="mb-6"><p className="text-gold font-serif text-xl mb-1">Akad Nikah</p><p className="text-gray-600 text-sm tracking-wide">08.00 WIB</p></div>
          <div className="mb-8"><p className="text-gold font-serif text-xl mb-1">Resepsi</p><p className="text-gray-600 text-sm tracking-wide">10.00 WIB - Selesai</p></div>
          <div className="mb-10 pb-8 border-b border-lilac/20"><p className="text-gold font-serif text-xl mb-1">Lokasi</p><p className="text-gray-600 text-sm font-medium">De Jehan's Hotel Kuningan</p></div>

          <a href="https://maps.app.goo.gl/2XqJ9x9dpzJScjED8" target="_blank" rel="noopener noreferrer" className="inline-block w-full border border-charcoal bg-charcoal px-4 py-3 text-white text-xs tracking-widest uppercase transition-all hover:bg-lilac hover:border-lilac font-medium">
            Buka Google Maps
          </a>
        </div>
      </section>

      {/* RSVP Section */}
      <section className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-gradient-to-t from-lilac/10 to-creme snap-center snap-always relative">
        <div className="text-center mb-10 animate-fade-in-up">
          <p className="text-terracotta text-xs tracking-[0.3em] uppercase font-semibold mb-2">Kehadiran</p>
          <h2 className="text-3xl font-serif text-charcoal">RSVP & Ucapan</h2>
        </div>
        
        {/* Logic Form Utama */}
        <div className="w-full max-w-md animate-fade-in-up z-10 mb-8">
          {!hasResponded ? (
            <form onSubmit={handleRsvpSubmit} className="bg-white/90 backdrop-blur-md p-8 border border-lilac/20 shadow-sm text-left">
              <div className="mb-5">
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Nama Tamu</label>
                <input type="text" value={guestName} disabled className="w-full bg-lilac/5 text-gray-500 rounded-none p-3 border border-lilac/20 cursor-not-allowed font-serif text-lg"/>
              </div>

              <div className="mb-5 flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Kehadiran</label>
                  <select value={rsvpData.attendance} onChange={(e) => setRsvpData({...rsvpData, attendance: e.target.value})} className="w-full bg-transparent text-charcoal rounded-none p-3 border border-gray-300 focus:outline-none focus:border-lilac focus:ring-1 focus:ring-lilac transition-colors">
                    <option value="Hadir">Akan Hadir</option>
                    <option value="Tidak Hadir">Tidak Hadir</option>
                  </select>
                </div>
                <div className="w-24">
                  <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Jumlah</label>
                  <input type="number" min="1" max="5" value={rsvpData.jumlah} onChange={(e) => setRsvpData({...rsvpData, jumlah: e.target.value})} className="w-full bg-transparent text-charcoal rounded-none p-3 border border-gray-300 focus:outline-none focus:border-lilac focus:ring-1 focus:ring-lilac transition-colors"/>
                </div>
              </div>

              <div className="mb-2">
                <label className="block text-xs uppercase tracking-wider text-gray-500 mb-2">Pesan & Doa</label>
                {/* Pembatasan karakter ditambahkan di sini */}
                <textarea rows="4" maxLength={250} value={rsvpData.message} onChange={(e) => setRsvpData({...rsvpData, message: e.target.value})} placeholder="Tuliskan doa terbaik Anda untuk kami..." className="w-full bg-transparent text-charcoal rounded-none p-3 border border-gray-300 focus:outline-none focus:border-lilac focus:ring-1 focus:ring-lilac transition-colors font-serif italic" required></textarea>
                <p className="text-right text-[10px] text-gray-400 mt-1">{rsvpData.message.length}/250 karakter</p>
              </div>

              <button type="submit" disabled={isSubmitting} className={`w-full py-4 mt-4 text-xs tracking-widest uppercase transition-all font-semibold ${isSubmitting ? 'bg-lilac/50 text-white cursor-not-allowed' : 'bg-charcoal text-white hover:bg-lilac shadow-md'}`}>
                {isSubmitting ? 'Mengirim...' : 'Kirim Konfirmasi'}
              </button>
            </form>
          ) : (
            <div className="bg-[#FDFBF7] p-8 shadow-[10px_10px_20px_rgba(214,202,221,0.3)] border border-lilac/20 relative transform -rotate-1">
              <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 w-16 h-6 bg-terracotta/20 rounded shadow-sm opacity-80 backdrop-blur-md rotate-2"></div>
              <p className="text-center text-sm text-gold mb-6 tracking-widest uppercase">Konfirmasi Tersimpan</p>
              <p className="font-serif italic text-lg mb-6 text-charcoal text-center leading-relaxed">"{pastRsvp?.message}"</p>
              <div className="border-t border-lilac/20 pt-4 mt-4 text-center">
                <p className="text-xs uppercase tracking-widest text-terracotta font-semibold mb-1">{guestName}</p>
                <p className="text-xs text-gray-500">{pastRsvp?.attendance} • {pastRsvp?.count} Orang</p>
              </div>
            </div>
          )}
        </div>

        {/* Carousel Ucapan Komunitas */}
        {communityWishes.length > 0 && (
          <div className="w-full max-w-md mt-4 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400 mb-3 px-2 text-center">Ucapan & Doa Kehadiran</p>
            <div className="flex overflow-x-auto gap-4 pb-4 px-2 snap-x hide-scrollbar" style={{ scrollbarWidth: 'none' }}>
              {communityWishes.map((wish, index) => (
                <div key={index} className="flex-none w-64 bg-white/60 backdrop-blur-sm p-4 border border-lilac/10 shadow-sm snap-center rounded-sm">
                  <p className="font-serif italic text-sm text-charcoal mb-3 line-clamp-3">"{wish.pesan}"</p>
                  <p className="text-[10px] uppercase tracking-wider text-terracotta font-semibold">— {wish.nama}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
      
      {/* Footer */}
      <footer className="w-full py-12 text-center bg-white border-t border-lilac/10 snap-start">
        <p className="text-lilac text-xs tracking-widest font-serif">© 2026 Lathifah & Imam</p>
      </footer>

      {/* Floating Audio Controller - Ukuran Diperbesar */}
      {isUnlocked && (
        <button onClick={toggleAudio} className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-[0_4px_20px_rgba(214,202,221,0.8)] border border-lilac/40 text-lilac transition-all hover:bg-lilac hover:text-white" aria-label="Toggle Audio">
          {isMuted ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" /></svg>
          )}
        </button>
      )}
    </div>
  );
}

export default App;
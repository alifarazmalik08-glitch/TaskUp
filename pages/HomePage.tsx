import { useState, useEffect } from 'react';
import AuthModal from '../components/AuthModal';
import WhatsAppButton from '../components/WhatsAppButton';
import TrailingOrb from '../effects/TrailingOrb';
import Navbar from '../sections/Navbar';
import Hero from '../sections/Hero';
import EcosystemCards from '../sections/EcosystemCards';
import Footer from '../sections/Footer';

export default function HomePage() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');

  useEffect(() => {
    const handleOpenLogin = () => { setAuthModalMode('login'); setAuthModalOpen(true); };
    const handleOpenSignup = () => { setAuthModalMode('signup'); setAuthModalOpen(true); };
    window.addEventListener('open-login', handleOpenLogin);
    window.addEventListener('open-signup', handleOpenSignup);
    return () => {
      window.removeEventListener('open-login', handleOpenLogin);
      window.removeEventListener('open-signup', handleOpenSignup);
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#14313C]">
      <TrailingOrb />
      <div className="relative z-10">
        <Navbar />
        <Hero />
        <EcosystemCards />
        <Footer />
      </div>
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} defaultMode={authModalMode} />
      <WhatsAppButton />
    </div>
  );
}

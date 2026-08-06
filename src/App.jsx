import { useState } from 'react';
import { StoreProvider, useStore } from './store/useStore';
import Header from './components/Header';
import { Toast } from './components/UI';
import Wardrobe from './pages/Wardrobe';
import CameraPage from './pages/Camera';
import Outfits from './pages/Outfits';
import TrialRoom from './pages/TrialRoom';
import ColourGuide from './pages/ColourGuide';
import Accessories from './pages/Accessories';
import Migrate from './pages/Migrate';

function AppInner() {
  const { toast } = useStore();
  const [page, setPage] = useState('wardrobe');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [prefillImg, setPrefillImg] = useState(null);

  const handlePhotoTaken = (dataUrl) => {
    setPrefillImg(dataUrl);
    setAddModalOpen(true);
    setPage('wardrobe');
  };

  return (
    <div className="min-h-dvh flex flex-col bg-craft-50 dark:bg-ink-950">
      <Header page={page} setPage={setPage} onAdd={() => setAddModalOpen(true)} />
      <main className="flex-1 px-4 sm:px-6 py-6 max-w-6xl mx-auto w-full">
        {page === 'wardrobe'     && <Wardrobe addModalOpen={addModalOpen} setAddModalOpen={setAddModalOpen} prefillImg={prefillImg} setPrefillImg={setPrefillImg} />}
        {page === 'camera'       && <CameraPage onPhotoTaken={handlePhotoTaken} />}
        {page === 'outfits'      && <Outfits />}
        {page === 'trial'        && <TrialRoom />}
        {page === 'colours'      && <ColourGuide />}
        {page === 'accessories'  && <Accessories />}
        {page === 'migrate'      && <Migrate />}
      </main>
      <Toast toast={toast} />
    </div>
  );
}

export default function App() {
  return <StoreProvider><AppInner /></StoreProvider>;
}

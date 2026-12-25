import { useEffect } from 'react';
import { CameraRail } from './components/CameraRail';
import { ConfiguratorPanel } from './components/ConfiguratorPanel';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InquiryModal } from './components/InquiryModal';
import { LoadingVeil } from './components/LoadingVeil';
import { PosterLayer } from './components/PosterLayer';
import { SpecBar } from './components/SpecBar';
import { Stage } from './components/scene/Stage';
import { ToastHost } from './components/ToastHost';
import { useConfigurator } from './store/useConfigurator';

export default function App() {
  const lighting = useConfigurator((state) => state.lighting);
  const paintId = useConfigurator((state) => state.paintId);
  const wheelId = useConfigurator((state) => state.wheelId);
  const cameraPreset = useConfigurator((state) => state.cameraPreset);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('paint', paintId);
    params.set('wheels', wheelId);
    params.set('light', lighting);
    params.set('view', cameraPreset);
    const next = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState(null, '', next);
  }, [paintId, wheelId, lighting, cameraPreset]);

  return (
    <div className="app-shell" data-mode={lighting}>
      <PosterLayer />
      <Stage />
      <Header />
      <Hero />
      <SpecBar />
      <CameraRail />
      <ConfiguratorPanel />
      <LoadingVeil />
      <ToastHost />
      <InquiryModal />
    </div>
  );
}

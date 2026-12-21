import { useEffect } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { Canvas } from './components/canvas/Canvas';
import { ComponentPalette } from './components/palette/ComponentPalette';
import { Inspector } from './components/inspector/Inspector';
import { Toolbar } from './components/toolbar/Toolbar';
import { StartScreen } from './components/start/StartScreen';
import { useCanvasStore } from './store/canvasStore';

export default function App() {
  const sessionOpen = useCanvasStore((s) => s.sessionOpen);
  const currentId = useCanvasStore((s) => s.currentId);
  const dirty = useCanvasStore((s) => s.dirty);
  const nodes = useCanvasStore((s) => s.nodes);
  const edges = useCanvasStore((s) => s.edges);
  const currentName = useCanvasStore((s) => s.currentName);
  const saveCurrent = useCanvasStore((s) => s.saveCurrent);
  const initLocalFolder = useCanvasStore((s) => s.initLocalFolder);

  useEffect(() => {
    void initLocalFolder();
  }, [initLocalFolder]);

  useEffect(() => {
    if (!sessionOpen || !dirty) return;
    const timer = window.setTimeout(() => {
      saveCurrent();
    }, 800);
    return () => window.clearTimeout(timer);
  }, [sessionOpen, dirty, nodes, edges, currentName, saveCurrent]);

  useEffect(() => {
    const onBeforeUnload = () => {
      const state = useCanvasStore.getState();
      if (state.sessionOpen && state.dirty) {
        state.saveCurrent();
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  if (!sessionOpen) {
    return <StartScreen />;
  }

  return (
    <div
      className="flex h-screen w-screen flex-col overflow-hidden"
      style={{ background: 'var(--surface-0)', fontFamily: 'var(--font-ui)' }}
    >
      <Toolbar />
      <div className="flex min-h-0 flex-1">
        <ComponentPalette />
        <div className="min-w-0 flex-1">
          <ReactFlowProvider>
            <Canvas key={currentId ?? 'draft'} />
          </ReactFlowProvider>
        </div>
        <Inspector />
      </div>
    </div>
  );
}

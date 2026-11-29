import { lazy, Suspense } from 'react';
import { AtlasView } from './app/AtlasView.tsx';
import { PrologueLessonView } from './app/PrologueLessonView.tsx';
import { useHashRoute } from './app/router.ts';
import { ProgressProvider } from './app/store.tsx';

const PrologueQuizView = lazy(() =>
  import('./app/PrologueQuizView.tsx').then((m) => ({ default: m.PrologueQuizView })),
);
const Act1View = lazy(() =>
  import('./app/Act1View.tsx').then((m) => ({ default: m.Act1View })),
);
const Act2View = lazy(() =>
  import('./app/Act2View.tsx').then((m) => ({ default: m.Act2View })),
);
const Act3View = lazy(() =>
  import('./app/Act3View.tsx').then((m) => ({ default: m.Act3View })),
);
const Act4View = lazy(() =>
  import('./app/Act4View.tsx').then((m) => ({ default: m.Act4View })),
);
const Act5View = lazy(() =>
  import('./app/Act5View.tsx').then((m) => ({ default: m.Act5View })),
);
const Act6View = lazy(() =>
  import('./app/Act6View.tsx').then((m) => ({ default: m.Act6View })),
);
const Act7View = lazy(() =>
  import('./app/Act7View.tsx').then((m) => ({ default: m.Act7View })),
);
const Act8View = lazy(() =>
  import('./app/Act8View.tsx').then((m) => ({ default: m.Act8View })),
);
const Act9View = lazy(() =>
  import('./app/Act9View.tsx').then((m) => ({ default: m.Act9View })),
);

function AppRouter() {
  const [route, navigate] = useHashRoute();

  switch (route.kind) {
    case 'atlas':
      return <AtlasView onNavigate={navigate} />;
    case 'prologue-quiz':
      return (
        <Suspense fallback={<div className="min-h-screen bg-[#F7F4EC]" />}>
          <PrologueQuizView onNavigate={navigate} />
        </Suspense>
      );
    case 'prologue':
      return <PrologueLessonView lessonId={route.lessonId} onNavigate={navigate} />;
    case 'act':
      switch (route.act) {
        case 1:
          return (
            <Suspense fallback={<div className="min-h-screen bg-[#F7F4EC]" />}>
              <Act1View onNavigate={navigate} />
            </Suspense>
          );
        case 2:
          return (
            <Suspense fallback={<div className="min-h-screen bg-[#F7F4EC]" />}>
              <Act2View onNavigate={navigate} />
            </Suspense>
          );
        case 3:
          return (
            <Suspense fallback={<div className="min-h-screen bg-[#F7F4EC]" />}>
              <Act3View onNavigate={navigate} />
            </Suspense>
          );
        case 4:
          return (
            <Suspense fallback={<div className="min-h-screen bg-[#F7F4EC]" />}>
              <Act4View onNavigate={navigate} />
            </Suspense>
          );
        case 5:
          return (
            <Suspense fallback={<div className="min-h-screen bg-[#F7F4EC]" />}>
              <Act5View onNavigate={navigate} />
            </Suspense>
          );
        case 6:
          return (
            <Suspense fallback={<div className="min-h-screen bg-[#F7F4EC]" />}>
              <Act6View onNavigate={navigate} />
            </Suspense>
          );
        case 7:
          return (
            <Suspense fallback={<div className="min-h-screen bg-[#F7F4EC]" />}>
              <Act7View onNavigate={navigate} />
            </Suspense>
          );
        case 8:
          return (
            <Suspense fallback={<div className="min-h-screen bg-[#F7F4EC]" />}>
              <Act8View onNavigate={navigate} />
            </Suspense>
          );
        case 9:
          return (
            <Suspense fallback={<div className="min-h-screen bg-[#F7F4EC]" />}>
              <Act9View onNavigate={navigate} />
            </Suspense>
          );
        default:
          return <AtlasView onNavigate={navigate} />;
      }
  }
}

export default function App() {
  return (
    <ProgressProvider>
      <AppRouter />
    </ProgressProvider>
  );
}

import { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { ARENA_MODELS, CarModel } from './data/arenaCatalog';
import {
  GarageBuild,
  getGarageBuilds,
  getTradeInEstimate,
  MAX_SAVED_BUILDS,
  removeGarageBuild,
  saveGarageBuild,
  TradeInEstimate,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CarGallery } from './components/CarGallery';
import { CarStudioModal } from './components/CarStudioModal';
import { TestDriveModal } from './components/TestDriveModal';
import { ShowroomTools } from './components/ShowroomTools';
import { ReviewsAndFooter } from './components/ReviewsAndFooter';
import { GarageDrawer } from './components/GarageDrawer';

export default function App() {
  const [selectedCar, setSelectedCar] = useState<CarModel | null>(null);
  const [initialBuild, setInitialBuild] = useState<GarageBuild | null>(null);
  const [testDriveOpen, setTestDriveOpen] = useState(false);
  const [testDriveModel, setTestDriveModel] = useState<string | undefined>(undefined);
  const [tradeIn, setTradeIn] = useState<TradeInEstimate | null>(null);
  const [garageBuilds, setGarageBuilds] = useState<GarageBuild[]>([]);
  const [garageOpen, setGarageOpen] = useState(false);

  useEffect(() => {
    setTradeIn(getTradeInEstimate());
    setGarageBuilds(getGarageBuilds());
  }, []);

  const openTestDrive = (modelName?: string) => {
    setTestDriveModel(modelName);
    setTestDriveOpen(true);
  };

  const openCarStudio = (car: CarModel, build: GarageBuild | null = null) => {
    setInitialBuild(build);
    setSelectedCar(car);
  };

  const handleSaveBuild = (build: GarageBuild) => {
    const result = saveGarageBuild(build);
    setGarageBuilds(result.builds);
    return { saved: result.saved, reason: result.reason };
  };

  const handleRemoveBuild = (buildCode: string) => {
    setGarageBuilds(removeGarageBuild(buildCode));
  };

  const handleOpenSavedBuild = (build: GarageBuild) => {
    const car = ARENA_MODELS.find((m) => m.id === build.modelId);
    if (!car) return;
    setGarageOpen(false);
    openCarStudio(car, build);
  };

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#0B0D11]">
      <Navbar onBookTestDrive={() => openTestDrive()} />

      <main className="no-print">
        <HeroSection onBookTestDrive={() => openTestDrive()} />

        <CarGallery onSelectCar={(car) => openCarStudio(car)} />

        <ShowroomTools
          tradeIn={tradeIn}
          onTradeInChange={setTradeIn}
          onOpenCarStudio={(car) => openCarStudio(car)}
        />

        <ReviewsAndFooter onBookTestDrive={() => openTestDrive()} />
      </main>

      {/* Minimal Floating Garage Trigger (shown only once user saves a build) */}
      {garageBuilds.length > 0 && !selectedCar && !garageOpen && (
        <button
          type="button"
          onClick={() => setGarageOpen(true)}
          className="no-print group fixed bottom-6 right-6 z-30 flex items-center gap-2.5 border border-[#C5A47E]/60 bg-[#0B0D11] px-5 py-3 text-[12px] font-semibold tracking-[0.04em] text-[#F9F8F6] shadow-2xl transition-colors hover:bg-[#C5A47E] hover:text-[#0B0D11]"
        >
          <Layers className="h-4 w-4 text-[#C5A47E] group-hover:text-[#0B0D11]" />
          <span>
            My Garage ({garageBuilds.length}/{MAX_SAVED_BUILDS})
          </span>
        </button>
      )}

      {selectedCar && (
        <CarStudioModal
          key={`${selectedCar.id}-${initialBuild?.buildCode ?? 'default'}`}
          car={selectedCar}
          tradeIn={tradeIn}
          garageBuilds={garageBuilds}
          initialBuild={initialBuild}
          onSaveBuild={handleSaveBuild}
          onOpenGarage={() => setGarageOpen(true)}
          onClose={() => {
            setSelectedCar(null);
            setInitialBuild(null);
          }}
          onBookTestDrive={(modelName) => openTestDrive(modelName)}
        />
      )}

      {garageOpen && (
        <GarageDrawer
          builds={garageBuilds}
          onClose={() => setGarageOpen(false)}
          onRemoveBuild={handleRemoveBuild}
          onOpenBuild={handleOpenSavedBuild}
        />
      )}

      {testDriveOpen && (
        <TestDriveModal
          initialModel={testDriveModel}
          onClose={() => setTestDriveOpen(false)}
        />
      )}
    </div>
  );
}


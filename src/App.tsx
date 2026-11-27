import { Navigate, Route, Routes } from 'react-router-dom';
import { HistoryPage } from './pages/HistoryPage';
import { Home } from './pages/Home';
import { ListsPage } from './pages/ListsPage';
import { QuickDecision } from './pages/QuickDecision';
import { SettingsPage } from './pages/SettingsPage';
import { ChallengeRoulette } from './pages/games/ChallengeRoulette';
import { DoodleDarts } from './pages/games/DoodleDarts';
import { FlipIt } from './pages/games/FlipIt';
import { FrogRace } from './pages/games/FrogRace';
import { LuckyPaw } from './pages/games/LuckyPaw';
import { MysteryBox } from './pages/games/MysteryBox';
import { RandomPicker } from './pages/games/RandomPicker';
import { SecretSpin } from './pages/games/SecretSpin';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/play" element={<QuickDecision />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/lists" element={<ListsPage />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="/game/spin" element={<SecretSpin />} />
      <Route path="/game/flip" element={<FlipIt />} />
      <Route path="/game/frogs" element={<FrogRace />} />
      <Route path="/game/boxes" element={<MysteryBox />} />
      <Route path="/game/paw" element={<LuckyPaw />} />
      <Route path="/game/darts" element={<DoodleDarts />} />
      <Route path="/game/picker" element={<RandomPicker />} />
      <Route path="/game/roulette" element={<ChallengeRoulette />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

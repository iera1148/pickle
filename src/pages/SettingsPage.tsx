import { Layout } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { cx } from '../lib/cx';
import type { ThemeName } from '../types';

const THEMES: { id: ThemeName; name: string; swatches: string[] }[] = [
  { id: 'strawberry', name: 'Strawberry', swatches: ['#ff5d8f', '#ffe566', '#c4b5fd'] },
  { id: 'matcha', name: 'Matcha', swatches: ['#2d9f6f', '#ffe566', '#b7e4c7'] },
  { id: 'blueberry', name: 'Blueberry', swatches: ['#4c7dff', '#c3b6ff', '#ffe566'] },
  { id: 'peach', name: 'Peach', swatches: ['#ff8a4c', '#ffe566', '#ffd0e0'] },
  { id: 'rainbow', name: 'Rainbow Arcade', swatches: ['#ff5d8f', '#ffe566', '#7dd3fc', '#6ee7b7'] },
];

function Toggle({
  label,
  checked,
  onChange,
  testId,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  testId: string;
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-2xl bg-chip px-4 py-3">
      <span className="font-body">{label}</span>
      <input data-testid={testId} type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
    </label>
  );
}

export function SettingsPage() {
  const { settings, updateSettings, play } = useApp();
  return (
    <Layout>
      <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8">
        <h1 className="font-display text-4xl">Settings</h1>
        <p className="mt-1 font-body text-ink-soft">Sound, motion, and a whole new color mood.</p>
        <section className="mt-5 space-y-3 rounded-[28px] border-4 border-white bg-white/85 p-4 shadow-soft">
          <Toggle
            label="Sound effects"
            checked={settings.sound}
            testId="setting-sound"
            onChange={(sound) => {
              updateSettings({ sound });
              if (sound) play('click');
            }}
          />
          <Toggle label="Music" checked={settings.music} testId="setting-music" onChange={(music) => updateSettings({ music })} />
          <label className="block rounded-2xl bg-chip px-4 py-3">
            <span className="font-body">Volume</span>
            <input
              data-testid="volume"
              className="mt-2 w-full accent-[var(--accent)]"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={settings.volume}
              onChange={(event) => updateSettings({ volume: Number(event.target.value) })}
            />
          </label>
          <Toggle label="Animation" checked={settings.animation} testId="setting-animation" onChange={(animation) => updateSettings({ animation })} />
          <Toggle
            label="Reduced motion"
            checked={settings.reducedMotion}
            testId="setting-reduced"
            onChange={(reducedMotion) => updateSettings({ reducedMotion })}
          />
        </section>
        <section className="mt-5">
          <h2 className="font-display text-2xl">Theme</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                data-testid={`theme-${theme.id}`}
                onClick={() => {
                  updateSettings({ theme: theme.id });
                  play('click');
                }}
                className={cx(
                  'rounded-[24px] border-4 bg-white/85 p-4 text-left shadow-soft',
                  settings.theme === theme.id ? 'border-ink' : 'border-white',
                )}
              >
                <span className="font-display text-xl">{theme.name}</span>
                <span className="mt-2 flex gap-2">
                  {theme.swatches.map((swatch) => (
                    <span key={swatch} className="h-7 w-7 rounded-full border-2 border-white" style={{ background: swatch }} />
                  ))}
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>
    </Layout>
  );
}

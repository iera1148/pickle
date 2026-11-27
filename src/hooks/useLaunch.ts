import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import type { LaunchState } from '../types';

function readLaunch(state: unknown, fallback: string[]) {
  const launch = (state ?? null) as LaunchState | null;
  const options = launch?.options?.map((item) => item.trim()).filter(Boolean);
  return {
    question: launch?.question ?? '',
    options: options?.length ? options : fallback,
    launched: Boolean(options?.length),
  };
}

export function useLaunch(fallback: string[]) {
  const location = useLocation();
  const initial = readLaunch(location.state, fallback);
  const [question, setQuestion] = useState(initial.question);
  const [options, setOptions] = useState<string[]>(initial.options);
  const [launched, setLaunched] = useState(initial.launched);

  useEffect(() => {
    if (!location.state) return;
    const next = readLaunch(location.state, fallback);
    if (!next.launched) return;
    setQuestion(next.question);
    setOptions(next.options);
    setLaunched(true);
    // fallback is only a default for visits with no launched list; identity must not retrigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  return { question, setQuestion, options, setOptions, launched };
}

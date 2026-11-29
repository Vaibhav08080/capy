/**
 * FOCUS — shows the setup screen, or the running timer if a session is in progress.
 * The session is saved in the store, so closing the app doesn't lose it.
 */
import { FocusRunning } from '@/components/focus/FocusRunning';
import { FocusSetup } from '@/components/focus/FocusSetup';
import { useGameStore } from '@/store/useGameStore';

export default function FocusScreen() {
  const session = useGameStore((s) => s.activeSession);
  return session ? <FocusRunning session={session} /> : <FocusSetup />;
}

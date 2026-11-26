import { useState } from 'react';
import { Page } from '@/components/layout/Page';
import { useToast } from '@/components/shared/Toast';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Panel, PanelHeader } from '@/components/ui/Panel';
import { StatusText } from '@/components/ui/bits';
import { Toggle } from '@/components/ui/Toggle';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { errorMessage } from '@/lib/api-client';
import { formatDateTime } from '@/lib/format';
import { C } from '@/lib/palette';
import type { AiSettings } from '@/types/api';
import { useAiSettings, useSaveAiSettings } from './api';

const PROVIDER: Record<string, string> = { claude: 'Claude', gemini: 'Gemini' };

/** Short state label: On / Off / Not set up. */
export function aiChecksState(s: AiSettings): string {
  if (!s.available) return 'Not set up';
  return s.checksEnabled ? 'On' : 'Off';
}

/** One plain sentence about what happens to uploaded certificates. */
export function aiChecksNote(s: AiSettings): string {
  return s.checksEnabled
    ? 'Certificates that clearly match are accepted automatically; anything else comes to the Learning Team.'
    : 'Every certificate waits for the Learning Team to review.';
}

function AiChecksPanel({ settings }: { settings: AiSettings }) {
  const save = useSaveAiSettings();
  const toast = useToast();
  const [confirmOn, setConfirmOn] = useState(false);

  const apply = async (on: boolean) => {
    try {
      await save.mutateAsync(on);
      toast(on ? 'Automatic AI checks switched on.' : 'Automatic AI checks switched off.');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setConfirmOn(false);
    }
  };

  const changed = settings.source === 'settings' && settings.updatedAt
    ? `Last changed by ${settings.updatedBy ?? 'a former user'}, ${formatDateTime(settings.updatedAt)}.`
    : 'Using the server default - not changed in the app yet.';

  return (
    <Panel className="animate-fade-up">
      <div className="flex items-start justify-between gap-3.5">
        <PanelHeader
          className="min-w-0 flex-1"
          title="Automatic AI checks"
          subtitle="The AI reads each uploaded certificate and compares it with the claim. It never rejects anything."
        />
        <Toggle
          label="Automatic AI checks"
          checked={settings.checksEnabled}
          disabled={save.isPending || (!settings.available && !settings.checksEnabled)}
          onChange={(on) => (on ? setConfirmOn(true) : void apply(false))}
        />
      </div>
      <div className="mt-4 space-y-1.5 text-[13px] leading-[22px]">
        <p>
          <StatusText color={settings.checksEnabled ? C.green : C.muted}>{aiChecksState(settings)}</StatusText>
          <span className="ml-2 text-ink">{aiChecksNote(settings)}</span>
        </p>
        <p className="text-muted">{changed}</p>
        {settings.available ? (
          <p className="text-muted">
            Uses {PROVIDER[settings.provider] ?? settings.provider} ({settings.model}). Changes apply to new uploads straight away.
          </p>
        ) : (
          <p className="text-muted">To use it, an AI key must first be added on the server by whoever manages it.</p>
        )}
      </div>

      <Modal
        open={confirmOn}
        onClose={() => setConfirmOn(false)}
        title="Switch on automatic AI checks?"
        busy={save.isPending}
        footer={
          <>
            <Button onClick={() => setConfirmOn(false)} disabled={save.isPending}>
              Cancel
            </Button>
            <Button variant="dark" onClick={() => void apply(true)} loading={save.isPending}>
              Switch on
            </Button>
          </>
        }
      >
        <p className="text-[13px] leading-[22px] text-muted">
          New certificates that clearly match the claim will be accepted automatically. Anything unclear, mismatched or
          possibly edited still comes to the Learning Team. You can switch it off again at any time.
        </p>
      </Modal>
    </Panel>
  );
}

export default function SettingsPage() {
  const { data, isPending, error, refetch } = useAiSettings();
  return (
    <Page title="Settings" subtitle="App options for the Learning Team">
      {isPending ? <PageSkeleton stats={0} panels={1} /> : null}
      {error ? <ErrorState error={error} onRetry={() => void refetch()} /> : null}
      {data ? <AiChecksPanel settings={data} /> : null}
    </Page>
  );
}

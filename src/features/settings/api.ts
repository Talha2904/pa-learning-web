import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { AiSettings } from '@/types/api';

const KEY = ['settings', 'ai'];

/** Learning Team / HR: are automatic AI checks on? */
export function useAiSettings(enabled = true) {
  return useQuery({ queryKey: KEY, queryFn: () => api.get<AiSettings>('/settings/ai'), enabled });
}

/** Learning Team admins: switch automatic AI checks on or off. */
export function useSaveAiSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (checksEnabled: boolean) => api.put<AiSettings>('/settings/ai', { checksEnabled }),
    onSuccess: (saved) => qc.setQueryData(KEY, saved),
  });
}

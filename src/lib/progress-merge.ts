export type ProgressData = { cf: string; at: string; manual: string[] };

// При входе: ник с этого устройства важнее, облако заполняет пустые; ручные отметки объединяются.
export function mergeProgress(local: ProgressData, cloud: ProgressData | null): ProgressData {
  if (!cloud) return local;
  return {
    cf: local.cf || cloud.cf,
    at: local.at || cloud.at,
    manual: [...new Set([...local.manual, ...cloud.manual])],
  };
}

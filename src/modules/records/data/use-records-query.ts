import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { filterRecords, groupRecordsByMonthYear, recordsSeed } from '@/src/modules/records/data/mock-records';
import { HealthRecord, HealthRecordFilter } from '@/src/modules/records/domain/health-record';

export function useRecordsQuery(filter: HealthRecordFilter) {
  const query = useQuery<HealthRecord[]>({
    queryKey: ['records', 'timeline'],
    queryFn: async () => recordsSeed,
  });

  const filteredRecords = useMemo(() => {
    if (!query.data) {
      return [];
    }
    return filterRecords(query.data, filter);
  }, [query.data, filter]);

  const groupedRecords = useMemo(() => {
    return groupRecordsByMonthYear(filteredRecords);
  }, [filteredRecords]);

  return {
    ...query,
    filteredRecords,
    groupedRecords,
  };
}

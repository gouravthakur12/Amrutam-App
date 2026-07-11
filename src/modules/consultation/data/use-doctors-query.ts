import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { doctorsSeed, filterDoctors } from '@/src/modules/consultation/data/mock-doctors';
import { Doctor, DoctorFilter } from '@/src/modules/consultation/domain/doctor';

export function useDoctorsQuery(filter: DoctorFilter) {
  const query = useQuery<Doctor[]>({
    queryKey: ['consultation', 'doctors'],
    queryFn: async () => doctorsSeed,
  });

  const filteredDoctors = useMemo(() => {
    if (!query.data) {
      return [];
    }
    return filterDoctors(query.data, filter);
  }, [query.data, filter]);

  return {
    ...query,
    filteredDoctors,
  };
}

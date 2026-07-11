export type DoctorSpeciality =
  | 'Ayurveda'
  | 'Dermatology'
  | 'Pediatrics'
  | 'Nutrition'
  | 'WomenHealth'
  | 'Orthopedics';

export type Doctor = {
  id: string;
  name: string;
  speciality: DoctorSpeciality;
  yearsOfExperience: number;
  rating: number;
  fee: number;
  about: string;
  availableSlots: string[];
};

export type DoctorFilter = {
  query: string;
  speciality: DoctorSpeciality | 'All';
  minRating: number;
};

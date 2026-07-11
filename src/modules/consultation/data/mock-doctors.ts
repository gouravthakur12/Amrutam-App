import { Doctor, DoctorFilter, DoctorSpeciality } from '@/src/modules/consultation/domain/doctor';

const specialities: DoctorSpeciality[] = [
  'Ayurveda',
  'Dermatology',
  'Pediatrics',
  'Nutrition',
  'WomenHealth',
  'Orthopedics',
];

const aboutTemplates = [
  'Expert in holistic wellness and traditional Ayurvedic treatments. BAMS, MD.',
  'Specializes in chronic disease management and preventive care. BAMS, PhD.',
  'Experienced in integrative medicine combining modern and classical approaches. BAMS.',
  'Focused on lifestyle medicine, nutrition, and natural healing. BAMS, MSc.',
];

function generateSlotsForDoctor(doctorIndex: number): string[] {
  const slots: string[] = [];
  const now = new Date();
  for (let i = 0; i < 6; i += 1) {
    const slot = new Date(now);
    slot.setDate(now.getDate() + 1 + i * 2 + (doctorIndex % 3));
    slot.setHours(9 + ((doctorIndex + i) % 9), 0, 0, 0);
    slots.push(slot.toISOString().slice(0, 16));
  }
  return slots;
}

export function generateDoctors(total: number): Doctor[] {
  const list: Doctor[] = [];
  for (let index = 1; index <= total; index += 1) {
    const speciality = specialities[index % specialities.length];
    const yrs = 2 + (index % 25);
    list.push({
      id: `doc-${index}`,
      name: `Dr. Aarav ${index}`,
      speciality,
      yearsOfExperience: yrs,
      rating: Math.round((3.5 + (index % 15) * 0.1) * 10) / 10,
      fee: 300 + (index % 12) * 50,
      about: `${yrs} years of experience in ${speciality}. ${aboutTemplates[index % aboutTemplates.length]}`,
      availableSlots: generateSlotsForDoctor(index),
    });
  }
  return list;
}

export const doctorsSeed = generateDoctors(5000);

export function getDoctorById(id: string): Doctor | undefined {
  return doctorsSeed.find((d) => d.id === id);
}

export function filterDoctors(doctors: Doctor[], filter: DoctorFilter): Doctor[] {
  const query = filter.query.trim().toLowerCase();
  return doctors.filter((doctor) => {
    const searchMatch =
      query.length === 0 ||
      doctor.name.toLowerCase().includes(query) ||
      doctor.speciality.toLowerCase().includes(query);
    const specialityMatch = filter.speciality === 'All' || doctor.speciality === filter.speciality;
    const ratingMatch = doctor.rating >= filter.minRating;
    return searchMatch && specialityMatch && ratingMatch;
  });
}

import { HealthRecord } from '../../domain/health-record';
import { generateHealthRecords, groupRecordsByMonthYear } from '../mock-records';

describe('groupRecordsByMonthYear', () => {
  it('groups records with the same month and year together', () => {
    const records: HealthRecord[] = [
      { id: '1', title: 'A', type: 'LabReport', createdAt: '2024-01-15', tags: [] },
      { id: '2', title: 'B', type: 'Prescription', createdAt: '2024-01-20', tags: [] },
      { id: '3', title: 'C', type: 'Consultation', createdAt: '2024-02-05', tags: [] },
    ];
    const groups = groupRecordsByMonthYear(records);
    expect(groups).toHaveLength(2);
    expect(groups.find((g) => g.id === '2024-01')?.records).toHaveLength(2);
    expect(groups.find((g) => g.id === '2024-02')?.records).toHaveLength(1);
  });

  it('returns groups in descending chronological order', () => {
    const records = generateHealthRecords(100);
    const groups = groupRecordsByMonthYear(records);
    for (let i = 1; i < groups.length; i += 1) {
      expect(groups[i].id <= groups[i - 1].id).toBe(true);
    }
  });

  it('returns empty array for empty input', () => {
    expect(groupRecordsByMonthYear([])).toHaveLength(0);
  });

  it('assigns correct label equal to the group id', () => {
    const records: HealthRecord[] = [
      { id: '1', title: 'X', type: 'Allergy', createdAt: '2023-06-10', tags: [] },
    ];
    const groups = groupRecordsByMonthYear(records);
    expect(groups[0].label).toBe('2023-06');
  });
});

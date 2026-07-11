import {
    HealthRecord,
    HealthRecordAttachment,
    HealthRecordFilter,
    HealthRecordGroup,
    HealthRecordType
} from '@/src/modules/records/domain/health-record';

const types: HealthRecordType[] = ['LabReport', 'Prescription', 'Consultation', 'Vaccination', 'Allergy'];

const tagsPool = ['chronic', 'seasonal', 'follow-up', 'routine', 'critical', 'review'];

function formatDate(index: number): string {
  const year = 2022 + (index % 5);
  const month = ((index % 12) + 1).toString().padStart(2, '0');
  const day = ((index % 28) + 1).toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createAttachment(index: number, type: HealthRecordType): HealthRecordAttachment {
  const isPdf = type === 'LabReport' || type === 'Prescription';

  if (isPdf) {
    return {
      kind: 'pdf',
      fileName: `${type}-${index}.pdf`,
      thumbnailUrl: `https://dummyjson.com/image/320x180/edf2f7/334155?text=PDF+${index}`,
    };
  }

  return {
    kind: 'image',
    fileName: `${type}-${index}.png`,
    thumbnailUrl: `https://picsum.photos/seed/record-${index}/320/180`,
  };
}

export function generateHealthRecords(total: number): HealthRecord[] {
  const records: HealthRecord[] = [];
  for (let index = 1; index <= total; index += 1) {
    const type = types[index % types.length];
    records.push({
      id: `rec-${index}`,
      title: `${type} ${index}`,
      type,
      createdAt: formatDate(index),
      tags: [tagsPool[index % tagsPool.length], tagsPool[(index + 2) % tagsPool.length]],
      attachment: createAttachment(index, type),
    });
  }
  return records;
}

export const recordsSeed = generateHealthRecords(10000);

export function getRecordById(id: string): HealthRecord | undefined {
  return recordsSeed.find((r) => r.id === id);
}

export function filterRecords(records: HealthRecord[], filter: HealthRecordFilter): HealthRecord[] {
  const normalizedQuery = filter.query.trim().toLowerCase();

  return records.filter((record) => {
    const matchesType = filter.type === 'All' || record.type === filter.type;
    if (!matchesType) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchable = `${record.title} ${record.type} ${record.tags.join(' ')}`.toLowerCase();
    return searchable.includes(normalizedQuery);
  });
}

export function groupRecordsByMonthYear(records: HealthRecord[]): HealthRecordGroup[] {
  if (records.length === 0) {
    return [];
  }

  const groups = new Map<string, HealthRecord[]>();

  for (const record of records) {
    const [year, month] = record.createdAt.split('-');
    const key = `${year}-${month}`;
    const current = groups.get(key) ?? [];
    current.push(record);
    groups.set(key, current);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => (a > b ? -1 : 1))
    .map(([id, groupedRecords]) => ({
      id,
      label: id,
      records: groupedRecords,
    }));
}

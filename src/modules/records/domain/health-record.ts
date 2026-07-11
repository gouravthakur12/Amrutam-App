export type HealthRecordType = 'LabReport' | 'Prescription' | 'Consultation' | 'Vaccination' | 'Allergy';

export type HealthRecordAttachment = {
  kind: 'image' | 'pdf';
  fileName: string;
  thumbnailUrl: string;
};

export type HealthRecord = {
  id: string;
  title: string;
  type: HealthRecordType;
  createdAt: string;
  tags: string[];
  attachment?: HealthRecordAttachment;
};

export type HealthRecordFilter = {
  query: string;
  type: HealthRecordType | 'All';
};

export type HealthRecordGroup = {
  id: string;
  label: string;
  records: HealthRecord[];
};

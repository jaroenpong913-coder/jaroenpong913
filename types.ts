export enum Status {
  WAITING = 'รอรับงาน', // Waiting
  IN_PROGRESS = 'กำลังดำเนินการ', // In Progress
  COMPLETED = 'เสร็จสิ้น', // Completed
}

export enum Urgency {
  LOW = 'ต่ำ',
  MEDIUM = 'ปานกลาง',
  HIGH = 'สูง',
}

export interface MaintenanceRequest {
  id: string;
  requesterName: string;
  department: string;
  deviceArea: string;
  details: string;
  urgency: Urgency;
  status: Status;
  createdAt: string; // ISO Date string
  assignedTechnician?: string;
  updatedAt: string;
}

export interface Stats {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  avgTime: string; // Mocked for display
}
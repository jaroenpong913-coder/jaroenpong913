import { MaintenanceRequest, Status, Urgency } from '../types';

const STORAGE_KEY = 'maintenance_requests_db';

// Mock initial data to populate the view if empty
const INITIAL_DATA: MaintenanceRequest[] = [
  {
    id: 'REQ-1001',
    requesterName: 'สมชาย ใจดี',
    department: 'IT',
    deviceArea: 'ห้อง Server A',
    details: 'แอร์มีน้ำรั่วลงพื้นจำนวนมาก',
    urgency: Urgency.HIGH,
    status: Status.WAITING,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'REQ-1002',
    requesterName: 'สมศรี มีทรัพย์',
    department: 'HR',
    deviceArea: 'ห้องประชุม 2',
    details: 'หลอดภาพโปรเจคเตอร์กระพริบ',
    urgency: Urgency.MEDIUM,
    status: Status.IN_PROGRESS,
    assignedTechnician: 'เจริญพงษ์',
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    updatedAt: new Date(Date.now() - 40000000).toISOString(),
  },
  {
    id: 'REQ-1003',
    requesterName: 'มานะ อดทน',
    department: 'Sales',
    deviceArea: 'เคาน์เตอร์ต้อนรับ',
    details: 'ประตูอัตโนมัติค้าง ปิดไม่ได้',
    urgency: Urgency.LOW,
    status: Status.COMPLETED,
    assignedTechnician: 'อาทิตย์',
    createdAt: new Date(Date.now() - 100000000).toISOString(),
    updatedAt: new Date(Date.now() - 90000000).toISOString(),
  }
];

// Helper to simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const dataService = {
  // Get all requests
  getRequests: async (): Promise<MaintenanceRequest[]> => {
    await delay(300); // Simulate network latency
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
      return INITIAL_DATA;
    }
    return JSON.parse(data);
  },

  // Add a new request
  createRequest: async (request: Omit<MaintenanceRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<MaintenanceRequest> => {
    await delay(500);
    const newRequest: MaintenanceRequest = {
      ...request,
      id: `REQ-${Math.floor(1000 + Math.random() * 9000)}`,
      status: Status.WAITING,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const currentData = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const newData = [newRequest, ...currentData];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    return newRequest;
  },

  // Update a request (Status, Technician, etc.)
  updateRequest: async (id: string, updates: Partial<MaintenanceRequest>): Promise<void> => {
    await delay(300);
    const currentData: MaintenanceRequest[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const updatedData = currentData.map(req => 
      req.id === id ? { ...req, ...updates, updatedAt: new Date().toISOString() } : req
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
  },

  // Calculate KPIs
  getStats: async () => {
    const requests = await dataService.getRequests();
    const total = requests.length;
    const pending = requests.filter(r => r.status === Status.WAITING).length;
    const inProgress = requests.filter(r => r.status === Status.IN_PROGRESS).length;
    const completed = requests.filter(r => r.status === Status.COMPLETED).length;

    return {
      total,
      pending,
      inProgress,
      completed,
      avgTime: '24 ชม.', // Mock average time
    };
  }
};
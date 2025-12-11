import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Users, 
  CheckCircle2, 
  Clock, 
  Filter, 
  MoreHorizontal,
  UserCog,
  ShieldAlert,
  Save,
  Plus,
  Download
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { dataService } from '../services/dataService';
import { MaintenanceRequest, Status, Urgency, Stats } from '../types';

export const AdminView: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authData, setAuthData] = useState({ username: '', password: '' });
  const [authError, setAuthError] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterUrgency, setFilterUrgency] = useState<string>('All');
  
  // State for available technicians
  const [technicians, setTechnicians] = useState<string[]>(['เจริญพงษ์', 'อาทิตย์', 'อธิชาติ']);

  // Load data only if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadDashboardData();
    }
  }, [isAuthenticated]);

  const loadDashboardData = async () => {
    setLoading(true);
    const [reqData, statsData] = await Promise.all([
      dataService.getRequests(),
      dataService.getStats()
    ]);
    setRequests(reqData);
    setStats(statsData);
    setLoading(false);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (authData.username === 'jaroenpong' && authData.password === 'Pong@2565') {
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }
  };

  const handleStatusChange = async (id: string, newStatus: Status) => {
    await dataService.updateRequest(id, { status: newStatus });
    loadDashboardData();
  };

  const handleAssignTech = async (id: string, technician: string) => {
    if (!technician) return;
    await dataService.updateRequest(id, { assignedTechnician: technician });
    loadDashboardData();
  };

  const handleAddTechnician = (reqId: string) => {
    const name = window.prompt("ระบุชื่อช่างที่ต้องการเพิ่ม:");
    if (name && name.trim()) {
      const newName = name.trim();
      if (!technicians.includes(newName)) {
        setTechnicians(prev => [...prev, newName]);
      }
      handleAssignTech(reqId, newName);
    }
  };

  const handleExportCSV = () => {
    // Define CSV headers
    const headers = ['ID', 'Requester', 'Department', 'Area', 'Details', 'Urgency', 'Status', 'Technician', 'Created At'];
    
    // Map data to CSV format
    const csvContent = [
      headers.join(','),
      ...requests.map(req => [
        req.id,
        `"${req.requesterName}"`, // Quote strings to handle commas
        `"${req.department}"`,
        `"${req.deviceArea}"`,
        `"${req.details.replace(/"/g, '""')}"`,
        req.urgency,
        req.status,
        `"${req.assignedTechnician || ''}"`,
        new Date(req.createdAt).toLocaleDateString('th-TH')
      ].join(','))
    ].join('\n');

    // Create download link
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' }); // Add BOM for Excel Thai support
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `maintenance_report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredRequests = requests.filter(req => {
    const statusMatch = filterStatus === 'All' || req.status === filterStatus;
    const urgencyMatch = filterUrgency === 'All' || req.urgency === filterUrgency;
    return statusMatch && urgencyMatch;
  });

  const chartData = [
    { name: 'รอรับงาน', value: stats?.pending || 0, color: '#94a3b8' },
    { name: 'กำลังทำ', value: stats?.inProgress || 0, color: '#3b82f6' },
    { name: 'เสร็จสิ้น', value: stats?.completed || 0, color: '#22c55e' },
  ];

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
        <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-slate-800 p-6 text-center">
            <ShieldAlert className="w-12 h-12 text-orange-500 mx-auto mb-3" />
            <h2 className="text-2xl font-bold text-white">เข้าสู่ระบบผู้ดูแล (Admin Access)</h2>
            <p className="text-slate-400 text-sm">สำหรับเจ้าหน้าที่และช่างเทคนิคเท่านั้น</p>
          </div>
          <form onSubmit={handleLogin} className="p-8 space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อผู้ใช้งาน (Username)</label>
              <input
                type="text"
                value={authData.username}
                onChange={(e) => setAuthData({...authData, username: e.target.value})}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                placeholder="ระบุชื่อผู้ใช้งาน"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">รหัสผ่าน (Password)</label>
              <input
                type="password"
                value={authData.password}
                onChange={(e) => setAuthData({...authData, password: e.target.value})}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all"
                placeholder="ระบุรหัสผ่าน"
              />
            </div>
            {authError && (
              <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded border border-red-100">
                {authError}
              </div>
            )}
            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-lg transition-colors shadow-lg"
            >
              เข้าสู่ระบบ (Login)
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Data Integration Notice */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">แดชบอร์ดแอดมิน (Admin Dashboard)</h1>
          <p className="text-slate-500 text-sm">จัดการงานซ่อม มอบหมายงาน และติดตามสถานะ</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExportCSV}
            className="flex items-center space-x-2 bg-white text-slate-700 px-4 py-2 rounded-lg border border-slate-200 text-sm hover:bg-slate-50 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>ดาวน์โหลดรายงาน (CSV)</span>
          </button>
          <div className="flex items-center space-x-2 bg-green-50 text-green-700 px-4 py-2 rounded-lg border border-green-100 text-sm">
             <Save className="w-4 h-4" />
             <span>เชื่อมต่อข้อมูล (Simulated)</span>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">งานทั้งหมด</p>
              <p className="text-3xl font-bold text-slate-800">{stats?.total || 0}</p>
            </div>
            <div className="bg-slate-100 p-3 rounded-full">
              <BarChart3 className="w-6 h-6 text-slate-600" />
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">รอรับงาน</p>
              <p className="text-3xl font-bold text-orange-500">{stats?.pending || 0}</p>
            </div>
            <div className="bg-orange-100 p-3 rounded-full">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">กำลังดำเนินการ</p>
              <p className="text-3xl font-bold text-blue-500">{stats?.inProgress || 0}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">เสร็จสิ้น</p>
              <p className="text-3xl font-bold text-green-500">{stats?.completed || 0}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Table Area */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-center">
            <div className="flex items-center text-slate-500">
              <Filter className="w-5 h-5 mr-2" />
              <span className="font-medium">ตัวกรอง (Filters):</span>
            </div>
            <select 
              className="border-slate-300 rounded-md text-sm focus:ring-orange-500 focus:border-orange-500"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="All">ทุกสถานะ</option>
              <option value={Status.WAITING}>{Status.WAITING}</option>
              <option value={Status.IN_PROGRESS}>{Status.IN_PROGRESS}</option>
              <option value={Status.COMPLETED}>{Status.COMPLETED}</option>
            </select>
            <select 
              className="border-slate-300 rounded-md text-sm focus:ring-orange-500 focus:border-orange-500"
              value={filterUrgency}
              onChange={(e) => setFilterUrgency(e.target.value)}
            >
              <option value="All">ทุกระดับความด่วน</option>
              <option value={Urgency.HIGH}>{Urgency.HIGH}</option>
              <option value={Urgency.MEDIUM}>{Urgency.MEDIUM}</option>
              <option value={Urgency.LOW}>{Urgency.LOW}</option>
            </select>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto min-h-[400px]">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">รหัส / ความด่วน</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">ผู้แจ้ง / ปัญหา</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">ช่างผู้รับผิดชอบ</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">สถานะ</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-slate-900">{req.id}</div>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          req.urgency === Urgency.HIGH ? 'bg-red-100 text-red-800' : 
                          req.urgency === Urgency.MEDIUM ? 'bg-orange-100 text-orange-800' : 
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {req.urgency}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-slate-900">{req.requesterName}</div>
                        <div className="text-sm text-slate-500 truncate max-w-[150px]">{req.details}</div>
                        <div className="text-xs text-slate-400 mt-1">{req.department} - {req.deviceArea}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {req.assignedTechnician ? (
                          <div className="flex items-center text-sm text-slate-900">
                            <UserCog className="w-4 h-4 mr-1 text-slate-500" />
                            {req.assignedTechnician}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">ยังไม่ระบุ</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                           req.status === Status.WAITING ? 'bg-gray-100 text-gray-800' :
                           req.status === Status.IN_PROGRESS ? 'bg-blue-100 text-blue-800' :
                           'bg-green-100 text-green-800'
                        }`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex flex-col space-y-2 items-end">
                          {req.status === Status.WAITING && (
                            <button 
                              onClick={() => {
                                handleStatusChange(req.id, Status.IN_PROGRESS);
                                handleAssignTech(req.id, 'คุณ (แอดมิน)');
                              }}
                              className="text-blue-600 hover:text-blue-900 text-xs border border-blue-200 px-2 py-1 rounded bg-blue-50"
                            >
                              รับงาน
                            </button>
                          )}
                          {req.status === Status.IN_PROGRESS && (
                            <button 
                              onClick={() => handleStatusChange(req.id, Status.COMPLETED)}
                              className="text-green-600 hover:text-green-900 text-xs border border-green-200 px-2 py-1 rounded bg-green-50"
                            >
                              ปิดงาน/เสร็จสิ้น
                            </button>
                          )}
                          <div className="relative group">
                            <button className="text-slate-400 hover:text-slate-600">
                              <MoreHorizontal className="w-5 h-5" />
                            </button>
                            {/* Updated Dropdown */}
                            <div className="hidden group-hover:block absolute right-0 z-20 w-48 bg-white shadow-xl rounded-md border border-slate-200 p-2">
                              <p className="text-xs text-slate-400 mb-1 px-2 font-medium">มอบหมายให้:</p>
                              {technicians.map(t => (
                                <button
                                  key={t}
                                  onClick={() => handleAssignTech(req.id, t)}
                                  className="block w-full text-left px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-orange-600 rounded transition-colors"
                                >
                                  {t}
                                </button>
                              ))}
                              <div className="border-t border-slate-100 my-1"></div>
                              <button
                                onClick={() => handleAddTechnician(req.id)}
                                className="flex w-full items-center text-left px-2 py-1.5 text-xs text-orange-600 hover:bg-orange-50 rounded font-medium transition-colors"
                              >
                                <Plus className="w-3 h-3 mr-1" />
                                เพิ่มชื่อช่างใหม่
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredRequests.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-500 text-sm">
                        ไม่พบข้อมูลตามตัวกรองที่เลือก
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar / Visualizations */}
        <div className="lg:col-span-1 space-y-6">
           {/* Status Distribution Chart */}
           <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
             <h3 className="text-lg font-semibold text-slate-800 mb-4">สัดส่วนงานตามสถานะ</h3>
             <div className="h-64 w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie
                     data={chartData}
                     cx="50%"
                     cy="50%"
                     innerRadius={60}
                     outerRadius={80}
                     paddingAngle={5}
                     dataKey="value"
                   >
                     {chartData.map((entry, index) => (
                       <Cell key={`cell-${index}`} fill={entry.color} />
                     ))}
                   </Pie>
                   <RechartsTooltip />
                   <Legend verticalAlign="bottom" height={36}/>
                 </PieChart>
               </ResponsiveContainer>
             </div>
             <div className="text-center text-sm text-slate-500 mt-2">
               แสดงจำนวนงานจำแนกตามสถานะ
             </div>
           </div>

           {/* Quick Actions Panel */}
           <div className="bg-slate-900 text-white p-6 rounded-xl shadow-sm">
             <h3 className="text-lg font-semibold mb-4">บันทึกสำหรับช่าง</h3>
             <p className="text-slate-400 text-sm mb-4">
               อย่าลืมบันทึกรายการอะไหล่ที่เบิกใช้ลงใน Google Sheet หลังจากปิดงานทุกครั้ง
             </p>
             <button className="w-full bg-slate-700 hover:bg-slate-600 text-white text-sm py-2 rounded transition-colors flex items-center justify-center">
               เปิด Google Sheet
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};
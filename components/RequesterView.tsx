import React, { useState, useEffect } from 'react';
import { Send, Clock, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { dataService } from '../services/dataService';
import { MaintenanceRequest, Status, Urgency } from '../types';

export const RequesterView: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [formData, setFormData] = useState({
    requesterName: '',
    department: '',
    deviceArea: '',
    details: '',
    urgency: Urgency.LOW
  });
  const [submitted, setSubmitted] = useState(false);

  // Fetch history on mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    const data = await dataService.getRequests();
    // In a real app, we might filter by the current logged-in user.
    // Here we show all to simulate the "Tracking" requirement effectively for the demo.
    setRequests(data);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await dataService.createRequest(formData);
      setSubmitted(true);
      setFormData({
        requesterName: '',
        department: '',
        deviceArea: '',
        details: '',
        urgency: Urgency.LOW
      });
      await fetchHistory();
      
      // Reset success message after 3 seconds
      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      console.error("Failed to submit", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: Status) => {
    switch (status) {
      case Status.WAITING: return 'bg-gray-100 text-gray-700 border-gray-200';
      case Status.IN_PROGRESS: return 'bg-blue-100 text-blue-700 border-blue-200';
      case Status.COMPLETED: return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: Status) => {
    switch (status) {
      case Status.WAITING: return <Clock className="w-4 h-4 mr-1" />;
      case Status.IN_PROGRESS: return <Loader2 className="w-4 h-4 mr-1 animate-spin" />;
      case Status.COMPLETED: return <CheckCircle className="w-4 h-4 mr-1" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      
      {/* Request Form Section */}
      <section className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
        <div className="bg-slate-900 px-6 py-4 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white flex items-center">
            <Send className="w-5 h-5 mr-2 text-orange-400" />
            แบบฟอร์มแจ้งซ่อม (Request Form)
          </h2>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อผู้แจ้ง (Name)</label>
              <input 
                type="text" 
                name="requesterName"
                required
                value={formData.requesterName}
                onChange={handleChange}
                placeholder="ระบุชื่อ-นามสกุล"
                className="w-full rounded-md border-slate-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm p-2 border"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">แผนก / ตำแหน่ง (Department)</label>
              <select 
                name="department"
                required
                value={formData.department}
                onChange={handleChange}
                className="w-full rounded-md border-slate-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm p-2 border"
              >
                <option value="">เลือกแผนก</option>
                <option value="HR">HR (ทรัพยากรบุคคล)</option>
                <option value="IT">IT (ไอที)</option>
                <option value="Sales">Sales (ฝ่ายขาย)</option>
                <option value="Operations">Operations (ฝ่ายปฏิบัติการ)</option>
                <option value="Management">Management (ฝ่ายบริหาร)</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">อุปกรณ์ / พื้นที่ที่ต้องการซ่อม</label>
              <input 
                type="text" 
                name="deviceArea"
                required
                value={formData.deviceArea}
                onChange={handleChange}
                placeholder="เช่น แอร์ห้องประชุม 302, เครื่องพิมพ์ชั้น 2"
                className="w-full rounded-md border-slate-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm p-2 border"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">รายละเอียดปัญหา (Details)</label>
              <textarea 
                name="details"
                required
                rows={4}
                value={formData.details}
                onChange={handleChange}
                placeholder="อธิบายอาการเสีย หรือปัญหาที่พบ..."
                className="w-full rounded-md border-slate-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 sm:text-sm p-2 border"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-2">ระดับความเร่งด่วน (Urgency)</label>
              <div className="flex items-center space-x-6">
                <label className="flex items-center cursor-pointer">
                  <input 
                    type="radio" 
                    name="urgency" 
                    value={Urgency.LOW}
                    checked={formData.urgency === Urgency.LOW}
                    onChange={handleChange}
                    className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-slate-700">ต่ำ (ทั่วไป)</span>
                </label>
                <label className="flex items-center cursor-pointer">
                  <input 
                    type="radio" 
                    name="urgency" 
                    value={Urgency.MEDIUM}
                    checked={formData.urgency === Urgency.MEDIUM}
                    onChange={handleChange}
                    className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-slate-700">ปานกลาง (กระทบการทำงาน)</span>
                </label>
                <label className="flex items-center cursor-pointer">
                  <input 
                    type="radio" 
                    name="urgency" 
                    value={Urgency.HIGH}
                    checked={formData.urgency === Urgency.HIGH}
                    onChange={handleChange}
                    className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm font-semibold text-red-600">สูง (ฉุกเฉิน)</span>
                </label>
              </div>
            </div>
          </div>
          
          <div className="pt-4 flex items-center justify-between">
            {submitted ? (
              <div className="text-green-600 flex items-center font-medium animate-pulse">
                <CheckCircle className="w-5 h-5 mr-2" />
                ส่งข้อมูลเรียบร้อยแล้ว! (Submitted)
              </div>
            ) : <div></div>}
            
            <button
              type="submit"
              disabled={loading}
              className="inline-flex justify-center items-center px-8 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
                  กำลังส่ง...
                </>
              ) : (
                'ส่งคำขอแจ้งซ่อม (Submit)'
              )}
            </button>
          </div>
        </form>
      </section>

      {/* History Table Section */}
      <section className="bg-white rounded-xl shadow-md border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-800">รายการแจ้งซ่อมของคุณ (History)</h3>
          <span className="text-xs text-slate-500 bg-slate-200 px-2 py-1 rounded-full">{requests.length} รายการ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">รหัส / วันที่แจ้ง</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">รายละเอียด / สถานที่</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">สถานะ</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center">
                      <AlertCircle className="w-8 h-8 mb-2 opacity-50" />
                      <p>ไม่พบประวัติการแจ้งซ่อม</p>
                    </div>
                  </td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-900">{req.id}</div>
                      <div className="text-xs text-slate-500">{new Date(req.createdAt).toLocaleDateString('th-TH')}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-900 font-medium">{req.deviceArea}</div>
                      <div className="text-sm text-slate-500 truncate max-w-xs">{req.details}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border items-center ${getStatusColor(req.status)}`}>
                        {getStatusIcon(req.status)}
                        {req.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
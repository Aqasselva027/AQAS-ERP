import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { TaskWorkflowSkeleton } from '../components/skeletons';
import { TaskItem } from '../types';
import { 
  CheckSquare, 
  Search, 
  Filter, 
  Plus, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Calendar, 
  User, 
  Building2, 
  IndianRupee, 
  Radio, 
  FileCheck, 
  RefreshCw, 
  ChevronRight, 
  Edit, 
  X,
  MapPin,
  Phone
} from 'lucide-react';

export const TasksWorkflow: React.FC = () => {
  const { token, permissions, user } = useAuth();

  // Tasks State
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [assignees, setAssignees] = useState<string[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);

  // Task Action Modals
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Form states
  const [qaCompletionData, setQaCompletionData] = useState({
    qaDate: new Date().toISOString().split('T')[0],
    equipmentDetails: '',
    reportNo: '',
    remarks: '',
  });

  const [newTaskData, setNewTaskData] = useState({
    instituteName: '',
    city: '',
    district: '',
    enquiries: 'Annual Quality Assurance (QA) Radiation Testing',
    department: 'QA TEAM',
    taskAssignee: 'Sudhakar',
    contactPerson: '',
    contactNo: '',
    equipmentDetails: '',
  });

  const [editTaskData, setEditTaskData] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchTasks = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const query = new URLSearchParams();
      query.set('page', String(page));
      query.set('limit', '25');
      if (search) query.set('search', search);
      if (selectedAssignee) query.set('assignee', selectedAssignee);
      if (selectedStatus) query.set('status', selectedStatus);
      if (selectedDept) query.set('department', selectedDept);

      const res = await fetch(`/api/tasks?${query.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data.tasks || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.assignees) setAssignees(data.assignees);
        if (data.departments) setDepartments(data.departments);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [page, selectedAssignee, selectedStatus, selectedDept, token]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTasks();
  };

  const handleOpenCompleteModal = (task: TaskItem) => {
    setSelectedTask(task);
    setQaCompletionData({
      qaDate: new Date().toISOString().split('T')[0],
      equipmentDetails: task.equipmentDetails || 'Diagnostic X-Ray Unit',
      reportNo: `CJR-${Date.now().toString().slice(-5)}`,
      remarks: 'Parameters verified within AERB permissible tolerances: Collimator alignment, Output repeatability, Beam alignment.',
    });
    setIsCompleteModalOpen(true);
  };

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/tasks/${selectedTask.id}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(qaCompletionData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: `Task ${selectedTask.taskCode} successfully marked as WORK DONE!` });
        fetchTasks();
        setIsCompleteModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to complete task' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newTaskData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: 'New operational task scheduled successfully!' });
        fetchTasks();
        setIsCreateModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to create task' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleOpenEditModal = (task: TaskItem) => {
    setSelectedTask(task);
    setEditTaskData({
      taskStatus: task.taskStatus,
      taskAssignee: task.taskAssignee,
      department: task.department,
      paymentStatus: task.paymentStatus,
      enquiries: task.enquiries,
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/tasks/${selectedTask.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editTaskData)
      });
      if (res.ok) {
        setFeedback({ type: 'success', message: `Task ${selectedTask.taskCode} updated successfully!` });
        fetchTasks();
        setIsEditModalOpen(false);
      } else {
        const err = await res.json();
        setFeedback({ type: 'error', message: err.error || 'Failed to update task' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'WORK DONE':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'IN PROGRESS':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const getPaymentBadge = (pay: string) => {
    switch (pay) {
      case 'PAID':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'ADVANCE':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'PENDING':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  return (
    <div id="tasks-workflow-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-150">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-teal-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-teal-800 text-teal-200 text-xs font-semibold border border-teal-700">
                FIELD & OPERATIONAL DISPATCH
              </span>
              <span className="text-xs text-teal-300">Active Pipeline: {total.toLocaleString()} Tasks</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">QA Inspections & Service Tasks Workflow</h1>
            <p className="text-xs text-teal-200 mt-1 max-w-2xl">
              Real-time task tracking, engineer dispatch, field verification, eLORA renewal requests, and payment settlement pipeline.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchTasks}
              className="p-2 text-teal-200 hover:text-white hover:bg-teal-700/50 rounded-lg transition-colors cursor-pointer"
              title="Refresh Pipeline"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {permissions?.tasks?.create && (
              <button
                id="btn-schedule-task"
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-400 text-teal-950 hover:bg-teal-300 font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Schedule New Task</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Toast Feedback */}
      {feedback && (
        <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
          feedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          {feedback.type === 'success' ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search task code, institute, city, district, or assignee..."
            className="w-full pl-9 pr-20 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 bg-teal-700 text-white rounded text-xs font-semibold hover:bg-teal-800 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800 focus:ring-1 focus:ring-teal-600 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="SCHEDULED">SCHEDULED</option>
            <option value="IN PROGRESS">IN PROGRESS</option>
            <option value="WORK DONE">WORK DONE</option>
            <option value="PENDING">PENDING</option>
          </select>

          <select
            value={selectedAssignee}
            onChange={(e) => {
              setSelectedAssignee(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800 focus:ring-1 focus:ring-teal-600 focus:outline-none max-w-[150px] truncate"
          >
            <option value="">All Engineers / Staff ({assignees.length})</option>
            {assignees.map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>

          <select
            value={selectedDept}
            onChange={(e) => {
              setSelectedDept(e.target.value);
              setPage(1);
            }}
            className="border border-gray-300 rounded-lg px-2.5 py-2 bg-white text-gray-800 focus:ring-1 focus:ring-teal-600 focus:outline-none max-w-[140px] truncate"
          >
            <option value="">All Depts</option>
            {departments.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Task List / Cards */}
      {loading ? (
        <TaskWorkflowSkeleton count={5} />
      ) : tasks.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-xl border border-gray-200">
          <CheckSquare className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-800">No tasks found matching your filters</p>
          <p className="text-xs text-gray-500 mt-1">Try changing your search term or reset status/assignee filters.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-teal-400 hover:shadow-xs transition-all p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    {task.taskCode}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getStatusBadge(task.taskStatus)}`}>
                    {task.taskStatus}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${getPaymentBadge(task.paymentStatus)}`}>
                    Pay: {task.paymentStatus}
                  </span>
                  <span className="text-[11px] text-gray-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{task.date || 'Active'}</span>
                  </span>
                </div>

                <h3 className="text-sm font-bold text-gray-900">
                  {task.instituteRegCodeDistrict}
                </h3>

                <p className="text-xs text-gray-600 flex items-center gap-1.5">
                  <span className="font-semibold text-gray-700">Enquiry:</span> {task.enquiries}
                </p>

                <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap pt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    <span>{task.city || task.district}</span>
                  </span>

                  <span className="flex items-center gap-1 font-semibold text-gray-700">
                    <User className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Assignee: {task.taskAssignee}</span>
                    <span className="text-[10px] text-gray-400">({task.department})</span>
                  </span>

                  {task.equipmentDetails && (
                    <span className="text-[11px] text-gray-500 truncate max-w-xs">
                      • Eqp: {task.equipmentDetails}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                {task.taskStatus !== 'WORK DONE' && (
                  <button
                    id={`btn-complete-${task.id}`}
                    onClick={() => handleOpenCompleteModal(task)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs transition-colors cursor-pointer"
                  >
                    <FileCheck className="w-3.5 h-3.5" />
                    <span>Log QA Done</span>
                  </button>
                )}

                <button
                  onClick={() => handleOpenEditModal(task)}
                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors"
                  title="Edit Status / Assignee"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-gray-200 text-xs text-gray-600">
        <div>
          Showing page <span className="font-bold">{page}</span> of <span className="font-bold">{totalPages}</span> ({total.toLocaleString()} total tasks)
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3 py-1.5 rounded-lg border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 font-medium"
          >
            Previous
          </button>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1.5 rounded-lg border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 font-medium"
          >
            Next
          </button>
        </div>
      </div>

      {/* Complete Task Modal */}
      {isCompleteModalOpen && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">Record Field QA Completion</h3>
                <p className="text-xs text-gray-500">{selectedTask.instituteRegCodeDistrict} ({selectedTask.taskCode})</p>
              </div>
              <button onClick={() => setIsCompleteModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCompleteSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">QA Inspection Date *</label>
                <input
                  type="date"
                  required
                  value={qaCompletionData.qaDate}
                  onChange={(e) => setQaCompletionData({ ...qaCompletionData, qaDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Equipment Inspected *</label>
                <input
                  type="text"
                  required
                  value={qaCompletionData.equipmentDetails}
                  onChange={(e) => setQaCompletionData({ ...qaCompletionData, equipmentDetails: e.target.value })}
                  placeholder="e.g. Siemens Multix Fixed 500mA"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Generated CJR / Report Number</label>
                <input
                  type="text"
                  value={qaCompletionData.reportNo}
                  onChange={(e) => setQaCompletionData({ ...qaCompletionData, reportNo: e.target.value })}
                  placeholder="e.g. CJR-2026-441"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">AERB Radiation Verification Remarks</label>
                <textarea
                  rows={3}
                  value={qaCompletionData.remarks}
                  onChange={(e) => setQaCompletionData({ ...qaCompletionData, remarks: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCompleteModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold shadow-xs transition-colors"
                >
                  {submitting ? 'Confirming...' : 'Mark as WORK DONE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Task Modal */}
      {isEditModalOpen && selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Update Task Status & Assignee</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateTask} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Status</label>
                <select
                  value={editTaskData.taskStatus}
                  onChange={(e) => setEditTaskData({ ...editTaskData, taskStatus: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  <option value="SCHEDULED">SCHEDULED</option>
                  <option value="IN PROGRESS">IN PROGRESS</option>
                  <option value="WORK DONE">WORK DONE</option>
                  <option value="PENDING">PENDING</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Assignee</label>
                <select
                  value={editTaskData.taskAssignee}
                  onChange={(e) => setEditTaskData({ ...editTaskData, taskAssignee: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  {assignees.map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Payment Status</label>
                <select
                  value={editTaskData.paymentStatus}
                  onChange={(e) => setEditTaskData({ ...editTaskData, paymentStatus: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="PAID">PAID</option>
                  <option value="ADVANCE">ADVANCE</option>
                  <option value="NOT REQUIRED">NOT REQUIRED</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule New Task Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900">Schedule Operational Task</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Hospital / Diagnostic Center Name *</label>
                <input
                  type="text"
                  required
                  value={newTaskData.instituteName}
                  onChange={(e) => setNewTaskData({ ...newTaskData, instituteName: e.target.value })}
                  placeholder="e.g. Apex Diagnostic & Scans"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">City / Town</label>
                  <input
                    type="text"
                    value={newTaskData.city}
                    onChange={(e) => setNewTaskData({ ...newTaskData, city: e.target.value })}
                    placeholder="e.g. Madurai"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">District</label>
                  <input
                    type="text"
                    value={newTaskData.district}
                    onChange={(e) => setNewTaskData({ ...newTaskData, district: e.target.value })}
                    placeholder="e.g. Madurai"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Enquiry / Task Requirement *</label>
                <input
                  type="text"
                  required
                  value={newTaskData.enquiries}
                  onChange={(e) => setNewTaskData({ ...newTaskData, enquiries: e.target.value })}
                  placeholder="e.g. Annual QA Radiation Inspection & Collimator Testing"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Department</label>
                  <select
                    value={newTaskData.department}
                    onChange={(e) => setNewTaskData({ ...newTaskData, department: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="QA TEAM">QA TEAM</option>
                    <option value="ELoraServices">ELoraServices</option>
                    <option value="SERVICE TEAM">SERVICE TEAM</option>
                    <option value="ACCOUNTS">ACCOUNTS</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Assignee</label>
                  <select
                    value={newTaskData.taskAssignee}
                    onChange={(e) => setNewTaskData({ ...newTaskData, taskAssignee: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="Sudhakar">Sudhakar (Field Engineer)</option>
                    <option value="Agilan">Agilan (Field Engineer)</option>
                    <option value="Gokul">Gokul (Field Engineer)</option>
                    <option value="Gayathri">Gayathri (eLORA Lead)</option>
                    <option value="Sujithra">Sujithra (QA / CJR Lead)</option>
                    <option value="Kirubha">Kirubha (Support)</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-lg font-bold"
                >
                  {submitting ? 'Creating...' : 'Schedule Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

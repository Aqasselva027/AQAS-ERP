import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { TrainingCourse, TrainingParticipant } from '../types';
import {
  GraduationCap,
  BookOpen,
  Award,
  Users,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Filter,
  FileCheck,
  AlertCircle,
  Printer,
  Calendar,
  Building2,
  BadgeCheck,
  X,
  Radio
} from 'lucide-react';

export const TrainingAcademy: React.FC = () => {
  const { token, user } = useAuth();
  const [courses, setCourses] = useState<TrainingCourse[]>([]);
  const [participants, setParticipants] = useState<TrainingParticipant[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'courses' | 'participants'>('courses');

  // Modals
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [gradingParticipant, setGradingParticipant] = useState<TrainingParticipant | null>(null);
  const [gradingScore, setGradingScore] = useState(85);
  const [viewingCertificate, setViewingCertificate] = useState<{ part: TrainingParticipant; course?: TrainingCourse } | null>(null);

  // New Course Form
  const [courseForm, setCourseForm] = useState({
    title: '',
    targetAudience: 'RADIOGRAPHERS' as any,
    instructorName: 'Dr. R. Vel, M.Sc, DipRP (BARC)',
    instructorTitle: 'Lead Medical Physicist & RSO Level-III',
    durationHours: 6,
    scheduledDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    venueOrMode: 'AQAS Madurai Radiation Training Auditorium',
    learningObjectivesText: 'ALARA protocol implementation\nInverse square law calculation\nPRPE maintenance SOPs\nStatutory AERB Safety Code (AERB/SC/MED-2)'
  });

  // Enroll Form
  const [enrollForm, setEnrollForm] = useState({
    courseId: '',
    participantName: '',
    hospitalName: 'Meenakshi Mission Hospital & Research Centre, Madurai',
    designation: 'Staff Radiographer',
    tldBadgeNo: 'TLD-TN-044'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [coursesRes, partsRes] = await Promise.all([
        fetch('/api/training-academy/courses', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/training-academy/participants', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      if (coursesRes.ok) {
        const c = await coursesRes.json();
        setCourses(c.items || []);
        if (c.items?.length > 0 && !enrollForm.courseId) {
          setEnrollForm(prev => ({ ...prev, courseId: c.items[0].id }));
        }
      }
      if (partsRes.ok) {
        const p = await partsRes.json();
        setParticipants(p.items || []);
      }
    } catch (err) {
      console.error('Failed to load training academy data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const objectives = courseForm.learningObjectivesText.split('\n').filter(o => o.trim().length > 0);
      const res = await fetch('/api/training-academy/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: courseForm.title,
          targetAudience: courseForm.targetAudience,
          instructorName: courseForm.instructorName,
          instructorTitle: courseForm.instructorTitle,
          durationHours: courseForm.durationHours,
          scheduledDate: courseForm.scheduledDate,
          venueOrMode: courseForm.venueOrMode,
          learningObjectives: objectives
        })
      });
      if (res.ok) {
        setIsCourseModalOpen(false);
        fetchData();
      }
    } catch (err) {
      console.error('Failed to create course', err);
    }
  };

  const handleEnrollParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/training-academy/participants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(enrollForm)
      });
      if (res.ok) {
        setIsEnrollModalOpen(false);
        fetchData();
        setEnrollForm(prev => ({ ...prev, participantName: '' }));
      }
    } catch (err) {
      console.error('Failed to enroll participant', err);
    }
  };

  const handleGradeParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingParticipant) return;
    try {
      const res = await fetch(`/api/training-academy/participants/${gradingParticipant.id}/grade`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ score: gradingScore })
      });
      if (res.ok) {
        setGradingParticipant(null);
        fetchData();
      }
    } catch (err) {
      console.error('Failed to grade participant', err);
    }
  };

  const filteredParticipants = participants.filter(p => {
    if (selectedCourseId === 'ALL') return true;
    return p.courseId === selectedCourseId;
  });

  const totalCertified = participants.filter(p => p.certificateStatus === 'ISSUED').length;

  return (
    <div id="training-academy-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-8">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-800 shrink-0">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">Radiation Safety Training & CME Academy</h1>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                AERB Statutory CME Approved
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              Continuing Medical Education (CME) and practical radiation protection certification for hospital radiographers, cath lab technicians, nurses, and RSO candidates under AERB Safety Code guidelines.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="enroll-participant-btn"
            onClick={() => setIsEnrollModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-teal-300 bg-teal-50 text-teal-900 text-sm font-semibold hover:bg-teal-100 transition-all shadow-xs cursor-pointer"
          >
            <Users className="w-4 h-4" />
            <span>Enroll Trainee</span>
          </button>
          <button
            id="add-cme-course-btn"
            onClick={() => setIsCourseModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-800 text-white text-sm font-semibold hover:bg-teal-900 transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Launch CME Course</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">AERB CME Courses</span>
            <BookOpen className="w-5 h-5 text-teal-700" />
          </div>
          <div className="text-3xl font-black text-gray-900">{courses.length}</div>
          <p className="text-xs text-gray-500 font-medium mt-1">Accredited modules</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Enrolled Healthcare Workers</span>
            <Users className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="text-3xl font-black text-indigo-700">{participants.length}</div>
          <p className="text-xs text-gray-500 font-medium mt-1">Across 18 South Indian hospitals</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Certified Personnel</span>
            <BadgeCheck className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-3xl font-black text-emerald-700">{totalCertified}</div>
          <p className="text-xs text-emerald-700 font-medium mt-1">Valid QR certificates issued</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between text-gray-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Academy Pass Rate</span>
            <Award className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl font-black text-amber-600">
            {participants.length > 0 ? Math.round((totalCertified / participants.length) * 100) : 100}%
          </div>
          <p className="text-xs text-gray-500 font-medium mt-1">Score threshold: 60%</p>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex border-b border-gray-200 mb-6 gap-6">
        <button
          onClick={() => setActiveTab('courses')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'courses'
              ? 'border-teal-800 text-teal-900'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Accredited CME Course Catalog ({courses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('participants')}
          className={`pb-3 text-sm font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === 'participants'
              ? 'border-teal-800 text-teal-900'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Trainee Assessment & Certification Desk ({participants.length})</span>
        </button>
      </div>

      {/* Tab 1: Courses */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          {loading ? (
            <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-teal-800 border-t-transparent mb-3" />
              <p className="text-sm font-medium text-gray-600">Loading training curriculum...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map(course => (
                <div
                  key={course.id}
                  className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:border-teal-300 transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span className="text-[11px] font-mono font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
                        {course.courseCode}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          course.status === 'REGISTRATION_OPEN'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : course.status === 'COMPLETED'
                            ? 'bg-gray-100 text-gray-700 border-gray-300'
                            : 'bg-blue-50 text-blue-800 border-blue-200'
                        }`}
                      >
                        {course.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-gray-900 leading-snug mb-2">
                      {course.title}
                    </h3>

                    <div className="text-xs text-gray-600 space-y-1 mb-4">
                      <p><span className="font-semibold text-gray-800">Target: </span>{course.targetAudience.replace(/_/g, ' ')}</p>
                      <p><span className="font-semibold text-gray-800">Instructor: </span>{course.instructorName}</p>
                      <p><span className="font-semibold text-gray-800">Duration: </span>{course.durationHours} Hours • {course.scheduledDate}</p>
                      <p className="text-[11px] text-gray-500 truncate">{course.venueOrMode}</p>
                    </div>

                    <div className="border-t border-gray-100 pt-3">
                      <div className="text-[11px] font-bold text-gray-700 uppercase mb-1.5">Syllabus & Objectives:</div>
                      <ul className="space-y-1 text-xs text-gray-600">
                        {course.learningObjectives.slice(0, 3).map((obj, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-teal-700 font-bold">•</span>
                            <span className="line-clamp-1">{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-gray-500 font-medium">
                      <strong>{course.totalParticipants}</strong> Enrolled
                    </span>
                    <button
                      onClick={() => {
                        setEnrollForm(prev => ({ ...prev, courseId: course.id }));
                        setIsEnrollModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 font-bold hover:bg-teal-100 transition-colors cursor-pointer"
                    >
                      Enroll Staff
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Participants */}
      {activeTab === 'participants' && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200 mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Hospital Staff Assessment & Certificate Vault</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Evaluation results, examination scoring, and AERB-compliant training certificate generation.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-600">Course Filter:</span>
              <select
                value={selectedCourseId}
                onChange={e => setSelectedCourseId(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-teal-700 outline-hidden"
              >
                <option value="ALL">All Courses ({participants.length})</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.courseCode} — {c.title.slice(0, 30)}...</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
              <thead className="bg-gray-50 font-bold text-gray-700 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Participant & Role</th>
                  <th className="py-3 px-4">Hospital Organization</th>
                  <th className="py-3 px-4">TLD Badge</th>
                  <th className="py-3 px-4">Course Enrolled</th>
                  <th className="py-3 px-4">MCQ Score</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredParticipants.map(part => {
                  const course = courses.find(c => c.id === part.courseId);
                  return (
                    <tr key={part.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-900">{part.participantName}</div>
                        <div className="text-[10px] text-gray-500 font-medium">{part.designation}</div>
                      </td>
                      <td className="py-3.5 px-4 text-gray-700 font-medium">
                        {part.hospitalName}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-teal-800">
                        {part.tldBadgeNo}
                      </td>
                      <td className="py-3.5 px-4 text-gray-600 max-w-xs truncate">
                        {course?.title || 'Safety Course'}
                      </td>
                      <td className="py-3.5 px-4">
                        {part.assessmentScore > 0 ? (
                          <span className={`font-bold font-mono text-xs ${part.passed ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {part.assessmentScore}/100
                          </span>
                        ) : (
                          <span className="text-gray-400 font-medium text-[11px]">Not Graded</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full border inline-block ${
                            part.certificateStatus === 'ISSUED'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : part.certificateStatus === 'RE-EXAM_REQUIRED'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {part.certificateStatus.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setGradingParticipant(part);
                              setGradingScore(part.assessmentScore || 85);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-[10px] font-bold hover:bg-teal-100 cursor-pointer"
                          >
                            {part.assessmentScore > 0 ? 'Re-Grade' : 'Grade Exam'}
                          </button>
                          {part.certificateStatus === 'ISSUED' && (
                            <button
                              onClick={() => setViewingCertificate({ part, course })}
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold hover:bg-emerald-100 flex items-center gap-1 cursor-pointer"
                            >
                              <FileCheck className="w-3 h-3" />
                              <span>View Certificate</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Grade Participant Modal */}
      {gradingParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Record Assessment Score</h3>
              <button
                onClick={() => setGradingParticipant(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGradeParticipant} className="mt-4 space-y-4 text-xs">
              <div>
                <span className="text-gray-500 block">Candidate:</span>
                <span className="font-bold text-gray-900 text-sm">{gradingParticipant.participantName}</span>
                <span className="text-gray-500 block">{gradingParticipant.designation} • {gradingParticipant.hospitalName}</span>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">
                  Examination Score (out of 100) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={gradingScore}
                  onChange={e => setGradingScore(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-base font-bold focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
                <p className="text-[11px] text-gray-500 mt-1">
                  {gradingScore >= 60 ? (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Passing Grade: Certificate will be automatically issued.
                    </span>
                  ) : (
                    <span className="text-rose-700 font-bold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Failing Grade (&lt;60%): Candidate must undergo re-examination.
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setGradingParticipant(null)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Save Score & Certify
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Launch CME Course Modal */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Launch Accredited CME Course</h3>
              <button
                onClick={() => setIsCourseModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Course Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Radiation Protection in Interventional Fluoroscopy"
                  value={courseForm.title}
                  onChange={e => setCourseForm({ ...courseForm, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Target Audience</label>
                  <select
                    value={courseForm.targetAudience}
                    onChange={e => setCourseForm({ ...courseForm, targetAudience: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  >
                    <option value="RADIOGRAPHERS">Radiographers / Technologists</option>
                    <option value="RSO_CANDIDATES">RSO Level-I Candidates</option>
                    <option value="NURSING_STAFF">OT & Cath Lab Nursing Staff</option>
                    <option value="RADIOLOGISTS">Resident Radiologists</option>
                    <option value="BIOMEDICAL_ENGINEERS">Biomedical Engineers</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Duration (Hours)</label>
                  <input
                    type="number"
                    value={courseForm.durationHours}
                    onChange={e => setCourseForm({ ...courseForm, durationHours: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Lead Instructor Name</label>
                  <input
                    type="text"
                    required
                    value={courseForm.instructorName}
                    onChange={e => setCourseForm({ ...courseForm, instructorName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Scheduled Date</label>
                  <input
                    type="date"
                    value={courseForm.scheduledDate}
                    onChange={e => setCourseForm({ ...courseForm, scheduledDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Training Venue / Mode</label>
                <input
                  type="text"
                  value={courseForm.venueOrMode}
                  onChange={e => setCourseForm({ ...courseForm, venueOrMode: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Learning Objectives (one per line)</label>
                <textarea
                  rows={3}
                  value={courseForm.learningObjectivesText}
                  onChange={e => setCourseForm({ ...courseForm, learningObjectivesText: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-mono text-[11px]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsCourseModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Publish Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enroll Trainee Modal */}
      {isEnrollModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">Enroll Healthcare Personnel</h3>
              <button
                onClick={() => setIsEnrollModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEnrollParticipant} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Select Course *</label>
                <select
                  value={enrollForm.courseId}
                  onChange={e => setEnrollForm({ ...enrollForm, courseId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-medium"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.courseCode} — {c.title.slice(0, 35)}...</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Trainee Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. S. Saravanan"
                  value={enrollForm.participantName}
                  onChange={e => setEnrollForm({ ...enrollForm, participantName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Hospital Organization *</label>
                <input
                  type="text"
                  required
                  value={enrollForm.hospitalName}
                  onChange={e => setEnrollForm({ ...enrollForm, hospitalName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Designation</label>
                  <input
                    type="text"
                    value={enrollForm.designation}
                    onChange={e => setEnrollForm({ ...enrollForm, designation: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">TLD Badge Number</label>
                  <input
                    type="text"
                    value={enrollForm.tldBadgeNo}
                    onChange={e => setEnrollForm({ ...enrollForm, tldBadgeNo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-700 outline-hidden font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsEnrollModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-semibold text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 text-white font-bold hover:bg-teal-900 shadow-xs"
                >
                  Complete Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Certificate Modal */}
      {viewingCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl border-4 border-double border-teal-900 relative">
            <button
              onClick={() => setViewingCertificate(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Certificate Layout */}
            <div className="text-center">
              <div className="inline-block p-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 mb-2">
                <Award className="w-8 h-8 mx-auto" />
              </div>

              <div className="font-serif tracking-wide text-xs text-teal-900 uppercase font-bold">
                Advanced QA Services (OPC) Private Limited
              </div>
              <div className="text-[11px] text-gray-500">
                AERB-Recognized Service Agency • ISO/IEC 17025 Compliant Training Academy
              </div>

              <div className="my-6">
                <h2 className="text-2xl font-serif font-black text-gray-900 uppercase tracking-widest border-b border-teal-800 pb-2 inline-block">
                  Certificate of Radiation Safety Training
                </h2>
              </div>

              <p className="text-xs text-gray-600 italic">This is to certify that</p>

              <div className="text-xl font-bold text-gray-900 my-2 font-serif underline decoration-teal-700 decoration-2 underline-offset-4">
                {viewingCertificate.part.participantName}
              </div>

              <p className="text-xs text-gray-700 font-medium">
                {viewingCertificate.part.designation} • {viewingCertificate.part.hospitalName}
              </p>
              <p className="text-[11px] text-gray-500 font-mono mt-0.5">
                TLD Personal Dosimeter: {viewingCertificate.part.tldBadgeNo}
              </p>

              <p className="text-xs text-gray-600 mt-4 max-w-lg mx-auto leading-relaxed">
                has successfully completed the statutory continuing education program on <br />
                <strong className="text-gray-900">{viewingCertificate.course?.title}</strong>,
                demonstrating high proficiency in radiation protection, ALARA optimization, and statutory compliance with an examination score of <strong>{viewingCertificate.part.assessmentScore}%</strong>.
              </p>

              <div className="mt-8 pt-6 border-t border-gray-200 grid grid-cols-3 gap-4 text-center text-xs">
                <div>
                  <div className="font-mono text-[10px] text-gray-500">{viewingCertificate.part.certificateNumber}</div>
                  <div className="font-bold text-gray-700 mt-0.5">Certificate Number</div>
                </div>
                <div>
                  <div className="font-mono text-[10px] text-gray-500">{viewingCertificate.part.issuedDate}</div>
                  <div className="font-bold text-gray-700 mt-0.5">Date of Issuance</div>
                </div>
                <div>
                  <div className="font-serif italic font-bold text-teal-900 text-xs">Dr. R. Vel, DipRP (BARC)</div>
                  <div className="font-bold text-gray-700 mt-0.5">Lead Medical Physicist</div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-gray-100">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-teal-800 text-white text-xs font-bold hover:bg-teal-900 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Certificate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

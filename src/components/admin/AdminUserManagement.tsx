import React, { useState } from 'react';
import {
  TeacherProfile,
  UserRole,
  RemediationProgram,
  Student,
  SessionRecord,
  SYSTEM_ROLES,
  getRoleDefinition,
  formatRoleTitle,
} from '../../types';
import { storage } from '../../services/storage';
import { TeacherPositionSelect } from '../BookingSchedulePicker';
import {
  Users,
  UserPlus,
  Edit3,
  KeyRound,
  ShieldCheck,
  Power,
  Search,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  X,
  Shield,
  UserCheck,
  Filter,
  Trash2,
  Plus,
  GraduationCap,
  Clock,
  Briefcase,
  Award,
  Eye,
  RefreshCw,
  FileText,
  Check,
} from 'lucide-react';

interface AdminUserManagementProps {
  currentAdmin: TeacherProfile;
  teachers: TeacherProfile[];
  programs: RemediationProgram[];
  students?: Student[];
  sessions?: SessionRecord[];
  onRefresh: () => void;
}

export const AdminUserManagement: React.FC<AdminUserManagementProps> = ({
  currentAdmin,
  teachers,
  programs,
  students = [],
  sessions = [],
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roleChangeFeedback, setRoleChangeFeedback] = useState<{ email: string; message: string } | null>(null);
  const [teachersList, setTeachersList] = useState<TeacherProfile[]>(teachers);
  const [isManualSyncing, setIsManualSyncing] = useState(false);

  // Dedicated Quick Role Modal
  const [roleModalTeacher, setRoleModalTeacher] = useState<TeacherProfile | null>(null);

  // Inspect Activity & Student Roster Modal
  const [inspectActivity, setInspectActivity] = useState<{
    teacher: TeacherProfile;
    tab: 'students' | 'sessions';
  } | null>(null);

  React.useEffect(() => {
    setTeachersList(teachers);
  }, [teachers]);

  // Add Teacher Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newTitle, setNewTitle] = useState('Teacher I');
  const [newRole, setNewRole] = useState<UserRole>('teacher');
  const [newPassword, setNewPassword] = useState('deped2025');
  const [newAssignedSubjects, setNewAssignedSubjects] = useState<string[]>([]);
  const [newSubjectInput, setNewSubjectInput] = useState('');
  const [addFeedback, setAddFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Edit Teacher Modal
  const [editTeacher, setEditTeacher] = useState<TeacherProfile | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editDepartment, setEditDepartment] = useState('Technology and Livelihood Education (TLE)');
  const [editRole, setEditRole] = useState<UserRole>('teacher');
  const [editAccountStatus, setEditAccountStatus] = useState<'Active' | 'Inactive'>('Active');
  const [editNewPassword, setEditNewPassword] = useState('');
  const [editAssignedSubjects, setEditAssignedSubjects] = useState<string[]>([]);
  const [editSubjectInput, setEditSubjectInput] = useState('');
  const [editFeedback, setEditFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Reset Password Modal
  const [resetTeacher, setResetTeacher] = useState<TeacherProfile | null>(null);
  const [resetPasswordInput, setResetPasswordInput] = useState('');
  const [resetFeedback, setResetFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  
  // Toggle Status Password Prompt
  const [toggleTeacher, setToggleTeacher] = useState<TeacherProfile | null>(null);
  const [togglePasswordInput, setTogglePasswordInput] = useState('');
  const [toggleFeedback, setToggleFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Delete Teacher Password Prompt Modal
  const [deleteTeacher, setDeleteTeacher] = useState<TeacherProfile | null>(null);
  const [deletePasswordInput, setDeletePasswordInput] = useState('');
  const [deleteFeedback, setDeleteFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Assign Subject Modal
  const [assignSubjectsTeacher, setAssignSubjectsTeacher] = useState<TeacherProfile | null>(null);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [assignSubjectInput, setAssignSubjectInput] = useState('');
  const [assignFeedback, setAssignFeedback] = useState<string | null>(null);

  // Filter teachers
  const filteredTeachers = teachersList.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.title.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = roleFilter === 'all' || (t.role || 'teacher') === roleFilter;
    const matchesStatus = statusFilter === 'all' || (t.accountStatus || 'Active') === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Handle Add Teacher
  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !newName || !newPassword) {
      setAddFeedback({ type: 'error', message: 'Please fill in all required fields.' });
      return;
    }

    try {
      const res = await storage.adminCreateTeacher(currentAdmin.email, {
        name: newName.trim(),
        email: newEmail.trim().toLowerCase(),
        title: newTitle.trim(),
        role: newRole,
        passwordHash: newPassword.trim(),
        isPasswordSet: true,
        accountStatus: 'Active',
        schoolName: 'Ramon Magsaysay (Cubao) High School',
        division: 'SDO Quezon City • TLE Department',
        region: 'National Capital Region (NCR)',
        academicYear: '2025-2026',
        department: 'Technology and Livelihood Education (TLE)',
        assignedSubjects: newAssignedSubjects,
        reportsSubmissionStatus: 'Submitted',
      });

      if (res.success) {
        setAddFeedback({ type: 'success', message: res.message });
        await onRefresh();
        setTimeout(() => {
          setIsAddModalOpen(false);
          setNewName('');
          setNewEmail('');
          setNewPassword('deped2025');
          setNewAssignedSubjects([]);
          setAddFeedback(null);
        }, 1200);
      } else {
        setAddFeedback({ type: 'error', message: res.message });
      }
    } catch (err: any) {
      setAddFeedback({ type: 'error', message: err?.message || 'Error creating teacher account.' });
    }
  };

  // Open Edit Modal
  const openEditModal = (t: TeacherProfile) => {
    setEditTeacher(t);
    setEditName(t.name || '');
    setEditEmail(t.email || '');
    setEditTitle(t.title || 'Teacher I');
    setEditDepartment(t.department || 'Technology and Livelihood Education (TLE)');
    setEditRole(t.role || 'teacher');
    setEditAccountStatus(t.accountStatus === 'Inactive' ? 'Inactive' : 'Active');
    setEditNewPassword('');
    setEditAssignedSubjects(t.assignedSubjects || []);
    setEditSubjectInput('');
    setEditFeedback(null);
  };

  // Handle Update Teacher
  const handleSaveEditTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTeacher) return;

    if (!editName.trim() || !editEmail.trim()) {
      setEditFeedback({ type: 'error', message: 'Teacher name and email are required.' });
      return;
    }

    if (editNewPassword.trim() && editNewPassword.trim().length < 4) {
      setEditFeedback({ type: 'error', message: 'New password must be at least 4 characters long.' });
      return;
    }

    try {
      const cleanNewEmail = editEmail.trim().toLowerCase();
      const updatedSubjects = ['teacher', 'head_teacher', 'coordinator'].includes(editRole) ? editAssignedSubjects : [];

      // Optimistic UI update
      setTeachersList((prev) =>
        prev.map((item) =>
          item.email.toLowerCase() === editTeacher.email.toLowerCase()
            ? {
                ...item,
                name: editName.trim(),
                email: editTeacher.email.toLowerCase() === 'admin@projectsmile' ? item.email : cleanNewEmail,
                title: editTitle.trim(),
                department: editDepartment.trim() || 'Technology and Livelihood Education (TLE)',
                role: editRole,
                roleTitle: formatRoleTitle(editRole),
                accountStatus: editTeacher.email.toLowerCase() === 'admin@projectsmile' ? 'Active' : editAccountStatus,
                assignedSubjects: updatedSubjects,
              }
            : item
        )
      );

      if (editTeacher.role !== editRole && cleanNewEmail === editTeacher.email.toLowerCase()) {
        await storage.adminUpdateUserRole(currentAdmin.email, editTeacher.email, editRole);
      }

      const res = await storage.adminUpdateTeacher(currentAdmin.email, editTeacher.email, {
        name: editName.trim(),
        email: editTeacher.email.toLowerCase() === 'admin@projectsmile' ? editTeacher.email : cleanNewEmail,
        title: editTitle.trim(),
        department: editDepartment.trim() || 'Technology and Livelihood Education (TLE)',
        role: editRole,
        accountStatus: editTeacher.email.toLowerCase() === 'admin@projectsmile' ? 'Active' : editAccountStatus,
        assignedSubjects: updatedSubjects,
        ...(editNewPassword.trim() ? { newPassword: editNewPassword.trim() } : {}),
      });

      if (res.success) {
        setEditFeedback({ type: 'success', message: res.message || 'Teacher profile updated successfully.' });
        await onRefresh();
        setTimeout(() => {
          setEditTeacher(null);
          setEditNewPassword('');
          setEditFeedback(null);
        }, 900);
      } else {
        setEditFeedback({ type: 'error', message: res.message || 'Failed to update teacher profile.' });
      }
    } catch (err: any) {
      setEditFeedback({ type: 'error', message: err?.message || 'Error updating teacher profile.' });
    }
  };

  // Handle Toggle Status
  const handleToggleStatusPrompt = (t: TeacherProfile) => {
    setToggleTeacher(t);
    setTogglePasswordInput('');
    setToggleFeedback(null);
  };

  // Handle Delete Teacher Prompt
  const handleDeleteTeacherPrompt = (t: TeacherProfile) => {
    setDeleteTeacher(t);
    setDeletePasswordInput('');
    setDeleteFeedback(null);
  };

  const handleExecuteDeleteTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteTeacher) return;

    try {
      const targetEmailLower = deleteTeacher.email.toLowerCase();
      const res = await storage.adminDeleteTeacherWithPassword(
        currentAdmin.email,
        deletePasswordInput,
        deleteTeacher.email
      );

      if (res.success) {
        // Immediately remove from local UI state
        setTeachersList((prev) => prev.filter((item) => item.email.toLowerCase() !== targetEmailLower));
        setDeleteFeedback({ type: 'success', message: res.message });
        await onRefresh();
        setTimeout(() => {
          setDeleteTeacher(null);
          setDeletePasswordInput('');
          setDeleteFeedback(null);
        }, 900);
      } else {
        setDeleteFeedback({ type: 'error', message: res.message });
      }
    } catch (err: any) {
      setDeleteFeedback({ type: 'error', message: err?.message || 'Error deleting account.' });
    }
  };

  const handleExecuteToggleStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toggleTeacher) return;

    const nextStatus = toggleTeacher.accountStatus === 'Inactive' ? 'Active' : 'Inactive';
    const targetEmailLower = toggleTeacher.email.toLowerCase();

    try {
      const res = await storage.adminToggleAccountStatus(
        currentAdmin.email,
        togglePasswordInput,
        toggleTeacher.email,
        nextStatus
      );

      if (res.success) {
        setTeachersList((prev) =>
          prev.map((item) =>
            item.email.toLowerCase() === targetEmailLower ? { ...item, accountStatus: nextStatus } : item
          )
        );
        setToggleFeedback({ type: 'success', message: res.message });
        await onRefresh();
        setTimeout(() => {
          setToggleTeacher(null);
          setTogglePasswordInput('');
          setToggleFeedback(null);
        }, 900);
      } else {
        setToggleFeedback({ type: 'error', message: res.message });
      }
    } catch (err: any) {
      setToggleFeedback({ type: 'error', message: err?.message || 'Error updating status.' });
    }
  };

  // Handle Reset Password
  const handleExecuteResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTeacher || !resetPasswordInput) return;

    try {
      const res = await storage.adminResetTeacherPassword(
        currentAdmin.email,
        resetTeacher.email,
        resetPasswordInput.trim()
      );

      if (res.success) {
        setResetFeedback({ type: 'success', message: res.message });
        await onRefresh();
        setTimeout(() => {
          setResetTeacher(null);
          setResetPasswordInput('');
          setResetFeedback(null);
        }, 1200);
      } else {
        setResetFeedback({ type: 'error', message: res.message });
      }
    } catch (err: any) {
      setResetFeedback({ type: 'error', message: err?.message || 'Error resetting password.' });
    }
  };

  // Direct Role Change
  const handleDirectRoleChange = async (targetTeacher: TeacherProfile, nextRole: UserRole) => {
    // 1. Optimistic UI update so the dropdown changes immediately with zero lag or snapping back
    setTeachersList((prev) =>
      prev.map((item) =>
        item.email.toLowerCase() === targetTeacher.email.toLowerCase()
          ? { ...item, role: nextRole, roleTitle: formatRoleTitle(nextRole) }
          : item
      )
    );

    try {
      const res = await storage.adminUpdateUserRole(currentAdmin.email, targetTeacher.email, nextRole);
      setRoleChangeFeedback({
        email: targetTeacher.email,
        message: `ROLE updated to ${formatRoleTitle(nextRole)}!`,
      });
      // 2. Authoritative background sync
      await onRefresh();
      setTimeout(() => setRoleChangeFeedback(null), 3500);
    } catch (err: any) {
      console.error('Role update error', err);
      await onRefresh();
    }
  };

  // Open Assign Subjects Modal
  const openAssignSubjects = (t: TeacherProfile) => {
    if (['admin', 'school_head'].includes(t.role || '')) {
      return;
    }
    setAssignSubjectsTeacher(t);
    setSelectedSubjects(
      t.role === 'head_teacher'
        ? storage.getHeadTeacherSpecializations(t)
        : storage.getTeacherEffectiveSubjects(t, students, sessions)
    );
    setAssignSubjectInput('');
    setAssignFeedback(null);
  };

  // Save Assigned Subjects
  const handleSaveAssignedSubjects = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignSubjectsTeacher) return;

    const res = storage.adminAssignTeacherSubjects(
      currentAdmin.email,
      assignSubjectsTeacher.email,
      selectedSubjects
    );

    if (res.success) {
      setAssignFeedback('Assigned subject areas updated.');
      onRefresh();
      setTimeout(() => {
        setAssignSubjectsTeacher(null);
        setAssignFeedback(null);
      }, 1000);
    } else {
      setAssignFeedback(res.message);
    }
  };

  const handleAddAssignSubject = (subjToAdd?: string) => {
    const raw = (subjToAdd !== undefined ? subjToAdd : assignSubjectInput).trim();
    if (!raw) return;
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    setSelectedSubjects((prev) => {
      const next = [...prev];
      for (const p of parts) {
        if (!next.includes(p)) next.push(p);
      }
      return next;
    });
    if (subjToAdd === undefined) {
      setAssignSubjectInput('');
    }
  };

  const handleRemoveAssignSubject = (subj: string) => {
    setSelectedSubjects((prev) => prev.filter((s) => s !== subj));
  };

  const toggleSubjectSelection = (subj: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subj) ? prev.filter((s) => s !== subj) : [...prev, subj]
    );
  };

  const handleAddNewSubject = (subjToAdd?: string) => {
    const raw = (subjToAdd !== undefined ? subjToAdd : newSubjectInput).trim();
    if (!raw) return;
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    setNewAssignedSubjects((prev) => {
      const next = [...prev];
      for (const p of parts) {
        if (!next.includes(p)) next.push(p);
      }
      return next;
    });
    if (subjToAdd === undefined) {
      setNewSubjectInput('');
    }
  };

  const handleRemoveNewSubject = (subj: string) => {
    setNewAssignedSubjects((prev) => prev.filter((s) => s !== subj));
  };

  const handleAddEditSubject = (subjToAdd?: string) => {
    const raw = (subjToAdd !== undefined ? subjToAdd : editSubjectInput).trim();
    if (!raw) return;
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    setEditAssignedSubjects((prev) => {
      const next = [...prev];
      for (const p of parts) {
        if (!next.includes(p)) next.push(p);
      }
      return next;
    });
    if (subjToAdd === undefined) {
      setEditSubjectInput('');
    }
  };

  const handleRemoveEditSubject = (subj: string) => {
    setEditAssignedSubjects((prev) => prev.filter((s) => s !== subj));
  };

  return (
    <div className="space-y-6">
      {/* Header & Add Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-700" />
            User & Faculty Account Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage teacher profiles, access credentials, account activation, and assigned subject areas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold rounded-xl text-xs transition flex items-center gap-2 shadow-sm cursor-pointer active:scale-95 shrink-0"
        >
          <UserPlus className="w-4 h-4 text-yellow-300" />
          ADD NEW ACCOUNT
        </button>
      </div>

      {/* Identified Database Roles Overview Cards */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              ROLE ({teachers.length} Accounts Registered)
            </h3>
            <p className="text-[11px] text-slate-500">
              Each faculty account in the database is categorized into one of five official DepEd system roles. Click a card to filter accounts.
            </p>
          </div>
          {roleFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setRoleFilter('all')}
              className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer underline flex items-center gap-1 self-start sm:self-auto"
            >
              Show All Roles
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {SYSTEM_ROLES.map((r) => {
            const count = teachers.filter((t) => (t.role || 'teacher') === r.id).length;
            const isSelected = roleFilter === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRoleFilter(roleFilter === r.id ? 'all' : r.id)}
                className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'ring-2 ring-emerald-600 bg-emerald-50/70 border-emerald-300 shadow-xs'
                    : 'bg-slate-50/80 hover:bg-slate-100/90 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-1 w-full">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${r.badgeClass}`}>
                    {r.code}
                  </span>
                  <span className="text-xs font-black text-slate-800 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                    {count}
                  </span>
                </div>
                <div className="mt-2.5">
                  <p className="text-xs font-bold text-slate-900 leading-tight">{r.label}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5 capitalize">{r.accessLevel} Level</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="relative w-full sm:flex-1 sm:min-w-[240px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, DepEd email, or title..."
            className="w-full pl-10 pr-4 py-2 min-h-[40px] sm:min-h-0 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
            <Filter className="w-3.5 h-3.5 text-slate-400" /> ROLE:
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 min-h-[40px] sm:min-h-0 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">All Roles</option>
            <option value="teacher">TEACHER (Classroom)</option>
            <option value="admin">ADMIN (System Admin)</option>
            <option value="head_teacher">HEAD TEACHER (Dept Head)</option>
            <option value="school_head">SCHOOL HEAD (Principal)</option>
            <option value="coordinator">COORDINATOR (Master Teacher)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 min-h-[40px] sm:min-h-0 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Real-time Faculty Monitoring & Sync Notice */}
      <div className="p-3 bg-emerald-50/80 border border-emerald-200/90 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-emerald-950">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <p className="font-semibold text-[11px]">
            <strong>Live Teacher Synchronization:</strong> Enrolled students ({students.length} total) and logged sessions ({sessions.length} total) across all faculty accounts are continuously synchronized and reflected on the Admin Console for comprehensive monitoring.
          </p>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <button
            type="button"
            onClick={async () => {
              setIsManualSyncing(true);
              await onRefresh();
              setTimeout(() => setIsManualSyncing(false), 800);
            }}
            disabled={isManualSyncing}
            className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-900 font-bold text-[11px] flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
            title="Force immediate synchronization from database"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-700 ${isManualSyncing ? 'animate-spin' : ''}`} />
            {isManualSyncing ? 'Syncing...' : 'Sync Database'}
          </button>
          <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-200/80 text-emerald-900 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
            LIVE MONITORING ACTIVE
          </span>
        </div>
      </div>

      {/* Teachers Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-5 py-3.5">Faculty Member</th>
                <th className="px-4 py-3.5 text-center">ROLE</th>
                <th className="px-4 py-3.5">DepEd Position / Title</th>
                <th className="px-4 py-3.5">Assigned Subject Areas</th>
                <th className="px-3 py-3.5 text-center">Enrolled Students</th>
                <th className="px-3 py-3.5 text-center">Logged Sessions</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredTeachers.map((t) => {
                const isActive = t.accountStatus !== 'Inactive';
                const tEmailNorm = (t.email || '').toLowerCase().trim();
                const teacherStudents = (students || []).filter((s) => {
                  const sEmail = (s.teacherEmail || (s as any).teacher_email || '').toLowerCase().trim();
                  return Boolean(sEmail && (sEmail === tEmailNorm || storage.isSameTeacherEmail(sEmail, tEmailNorm)));
                });
                const teacherStudentIds = new Set(teacherStudents.map((s) => String(s.id)));
                const teacherStudentCount = teacherStudents.length;
                const teacherSessions = (sessions || []).filter((sess) => {
                  const sessEmail = (sess.teacherEmail || (sess as any).teacher_email || '').toLowerCase().trim();
                  if (sessEmail && (sessEmail === tEmailNorm || storage.isSameTeacherEmail(sessEmail, tEmailNorm))) return true;
                  return Boolean(sess.studentId && teacherStudentIds.has(String(sess.studentId)));
                });
                const teacherSessionCount = teacherSessions.length;
                const roleDef = getRoleDefinition(t.role);
                const isSchoolWideAdmin = ['admin', 'school_head'].includes(t.role || '');
                const isHeadTeacherRow = t.role === 'head_teacher';
                const htSupervisedData = isHeadTeacherRow
                  ? storage.getHeadTeacherSupervisedData(t, teachersList, students, sessions)
                  : null;
                const effectiveTeacherSubjects = isHeadTeacherRow
                  ? storage.getHeadTeacherSpecializations(t)
                  : storage.getTeacherEffectiveSubjects(t, students, sessions);

                return (
                  <tr key={t.email} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 font-black flex items-center justify-center text-xs shrink-0">
                          {t.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .substring(0, 2)
                            .toUpperCase()}
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900">{t.name}</p>
                          <p className="text-[11px] text-slate-500 font-mono">{t.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* ROLE Column */}
                    <td className="px-4 py-4 text-center">
                      <div className="space-y-1.5 inline-block min-w-[145px] text-left">
                        <div className="flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() => setRoleModalTeacher(t)}
                            title="Click to change ROLE"
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-xs cursor-pointer hover:opacity-80 transition ${roleDef.badgeClass}`}
                          >
                            {roleDef.code}
                          </button>
                          <span className="text-[9px] text-slate-400 font-bold uppercase">
                            {roleDef.accessLevel}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 pt-0.5">
                          <select
                            aria-label={`Change ROLE for ${t.name}`}
                            value={t.role || 'teacher'}
                            onChange={(e) => handleDirectRoleChange(t, e.target.value as UserRole)}
                            className="text-[11px] font-bold bg-white hover:bg-emerald-50/50 text-slate-800 border-2 border-emerald-600 rounded-lg px-2 py-1.5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 flex-1 transition shadow-xs"
                          >
                            <option value="teacher">TEACHER</option>
                            <option value="admin">ADMIN</option>
                            <option value="head_teacher">HEAD TEACHER</option>
                            <option value="school_head">SCHOOL HEAD</option>
                            <option value="coordinator">COORDINATOR</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => setRoleModalTeacher(t)}
                            title="Open Role Selection Panel"
                            className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 transition cursor-pointer shrink-0"
                          >
                            <Shield className="w-3.5 h-3.5 text-emerald-700" />
                          </button>
                        </div>
                        {roleChangeFeedback?.email === t.email && (
                          <div className="p-1 rounded bg-emerald-50 border border-emerald-200 animate-in fade-in">
                            <p className="text-[10px] text-emerald-800 font-bold text-center">{roleChangeFeedback.message}</p>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Dedicated DepEd Position / Title Column */}
                    <td className="px-4 py-4">
                      <p className="text-xs font-semibold text-slate-700">{t.title || 'Teacher I'}</p>
                      <p className="text-[10px] text-slate-400 capitalize">{roleDef.accessLevel} Scope</p>
                    </td>

                    <td className="px-4 py-4">
                      {isSchoolWideAdmin ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium italic">
                          <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          Institutional Oversight
                        </span>
                      ) : isHeadTeacherRow ? (
                        <div className="space-y-1 max-w-xs">
                          <span className="text-[9px] font-black uppercase tracking-wider text-indigo-700 block">
                            Supervised Specialization ({htSupervisedData?.supervisedTeachers.length || 0} Teachers):
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {effectiveTeacherSubjects.map((subj) => (
                              <span
                                key={subj}
                                className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-900 text-[10px] font-bold border border-indigo-200"
                              >
                                {subj}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {effectiveTeacherSubjects.length > 0 ? (
                            effectiveTeacherSubjects.map((subj) => (
                              <span
                                key={subj}
                                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold border border-slate-200"
                              >
                                {subj}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">None assigned</span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Enrolled Students (Synchronized to Admin) */}
                    <td className="px-3 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => setInspectActivity({ teacher: t, tab: 'students' })}
                        title={
                          isHeadTeacherRow
                            ? `Click to view ${htSupervisedData?.supervisedStudents.length || 0} monitored students under ${t.name}'s specialization`
                            : `Click to view all ${teacherStudentCount} enrolled students for ${t.name}`
                        }
                        className="inline-flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition cursor-pointer group shadow-2xs w-full max-w-[130px]"
                      >
                        <span className="flex items-center gap-1 font-black text-xs group-hover:underline">
                          <GraduationCap className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          {isHeadTeacherRow
                            ? `${htSupervisedData?.supervisedStudents.length || 0} Monitored`
                            : `${teacherStudentCount} Enrolled`}
                        </span>
                        <span className="text-[9px] text-emerald-600 font-semibold group-hover:underline flex items-center gap-0.5">
                          <Eye className="w-2.5 h-2.5" /> Inspect Roster
                        </span>
                      </button>
                      {isHeadTeacherRow && htSupervisedData && (
                        <span
                          className="text-[9px] text-indigo-700 font-bold block mt-1"
                          title="Monitored strictly under this Head Teacher's Subject / Specialization"
                        >
                          ({htSupervisedData.supervisedTeachers.length} teachers in specialization)
                        </span>
                      )}
                      {isSchoolWideAdmin && (
                        <span className="text-[9px] text-indigo-700 font-bold block mt-1" title="Supervisory oversight over all school-wide students">
                          ({students.length} school-wide)
                        </span>
                      )}
                    </td>

                    {/* Logged Sessions (Synchronized to Admin) */}
                    <td className="px-3 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => setInspectActivity({ teacher: t, tab: 'sessions' })}
                        title={
                          isHeadTeacherRow
                            ? `Click to view ${htSupervisedData?.supervisedSessions.length || 0} monitored sessions under ${t.name}'s specialization`
                            : `Click to view all ${teacherSessionCount} logged sessions for ${t.name}`
                        }
                        className="inline-flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition cursor-pointer group shadow-2xs w-full max-w-[130px]"
                      >
                        <span className="flex items-center gap-1 font-black text-xs group-hover:underline">
                          <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          {isHeadTeacherRow
                            ? `${htSupervisedData?.supervisedSessions.length || 0} Monitored`
                            : `${teacherSessionCount} Logged`}
                        </span>
                        <span className="text-[9px] text-amber-700 font-semibold group-hover:underline flex items-center gap-0.5">
                          <Eye className="w-2.5 h-2.5" /> View Activity
                        </span>
                      </button>
                      {isHeadTeacherRow && htSupervisedData && (
                        <span
                          className="text-[9px] text-indigo-700 font-bold block mt-1"
                          title="Sessions strictly under this Head Teacher's Subject / Specialization"
                        >
                          (in specialization)
                        </span>
                      )}
                      {isSchoolWideAdmin && (
                        <span className="text-[9px] text-indigo-700 font-bold block mt-1" title="Supervisory oversight over all school-wide sessions">
                          ({sessions.length} school-wide)
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {!['admin', 'school_head'].includes(t.role || '') && (
                          <button
                            type="button"
                            onClick={() => openAssignSubjects(t)}
                            title={
                              t.role === 'head_teacher'
                                ? 'Assign Supervised Subject / Specialization'
                                : 'Assign Learning Areas / Specialization'
                            }
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-emerald-50 hover:text-emerald-800 transition cursor-pointer"
                          >
                            <BookOpen className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditModal(t)}
                          title="Edit Teacher Info"
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-800 transition cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setResetTeacher(t);
                            setResetPasswordInput('');
                            setResetFeedback(null);
                          }}
                          title="Reset Password"
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-amber-50 hover:text-amber-800 transition cursor-pointer"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>

                        {t.email.toLowerCase() !== currentAdmin.email.toLowerCase() &&
                          t.email.toLowerCase() !== 'admin@projectsmile' && (
                            <button
                              type="button"
                              onClick={() => handleDeleteTeacherPrompt(t)}
                              title="Delete Account Permanently"
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 hover:text-rose-800 transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}

                        {t.email.toLowerCase() !== currentAdmin.email.toLowerCase() &&
                          t.email.toLowerCase() !== 'admin@projectsmile' && (
                            <button
                              type="button"
                              onClick={() => handleToggleStatusPrompt(t)}
                              title={isActive ? 'Deactivate Account' : 'Activate Account'}
                              className={`p-1.5 rounded-lg transition cursor-pointer ${
                                isActive
                                  ? 'text-rose-600 hover:bg-rose-50 hover:text-rose-800'
                                  : 'text-emerald-600 hover:bg-emerald-50 hover:text-emerald-800'
                              }`}
                            >
                              <Power className="w-4 h-4" />
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredTeachers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-xs text-slate-400">
                    No faculty accounts matched your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Suggested User Roles & Permissions Matrix */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
        <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          DepEd Role Matrix & Access Permissions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 text-xs space-y-1">
            <div className="flex items-center justify-between font-black text-purple-950">
              <span>ADMIN</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-200 text-purple-900">FULL ACCESS</span>
            </div>
            <p className="text-[11px] text-purple-800">
              Manage system settings, faculty accounts, roles, schedules, audit trail, and database backup/restore.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs space-y-1">
            <div className="flex items-center justify-between font-black text-blue-950">
              <span>SCHOOL HEAD</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-200 text-blue-900">EXECUTIVE OVERSIGHT</span>
            </div>
            <p className="text-[11px] text-blue-800">
              Institutional executive oversight, program evaluation, Department Head narrative reviews, and DepEd compliance.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs space-y-1">
            <div className="flex items-center justify-between font-black text-indigo-950">
              <span>HEAD TEACHER</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-200 text-indigo-900">INSTRUCTIONAL LEAD</span>
            </div>
            <p className="text-[11px] text-indigo-800">
              Supervise department teachers, review remediation logs, evaluate session MOVs, and generate narrative reports.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs space-y-1">
            <div className="flex items-center justify-between font-black text-amber-950">
              <span>COORDINATOR</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">PROGRAMS & FACULTY</span>
            </div>
            <p className="text-[11px] text-amber-800">
              Curriculum setup, learning area assignments, diagnostic rubric libraries, and weekly remediation alignment.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-1">
            <div className="flex items-center justify-between font-black text-emerald-950">
              <span>TEACHER</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-900">STUDENTS & SESSIONS</span>
            </div>
            <p className="text-[11px] text-emerald-800">
              Enroll students, conduct daily anecdotal remediation logs, upload assessment MOVs, and track progress charts.
            </p>
          </div>
        </div>
      </div>

      {/* --- ADD TEACHER MODAL --- */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-emerald-700" />
                Register New Faculty Account
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTeacher} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Teacher Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Corazon V. Santos"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">DepEd Email *</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="name@depedqc.ph"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Initial Password *</label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <TeacherPositionSelect
                    label="Position / Title"
                    value={newTitle}
                    onChange={(val) => setNewTitle(val)}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">ROLE *</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="teacher">TEACHER (Classroom & Subject Teacher)</option>
                    <option value="admin">ADMIN (System & ICT Administrator)</option>
                    <option value="head_teacher">HEAD TEACHER (Department Head)</option>
                    <option value="school_head">SCHOOL HEAD (Principal / Executive)</option>
                    <option value="coordinator">COORDINATOR (Remediation Coordinator)</option>
                  </select>
                </div>
              </div>

              {/* Subject Area / Specialization assignments */}
              {['teacher', 'head_teacher', 'coordinator'].includes(newRole) ? (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {newRole === 'head_teacher'
                      ? 'Supervised Subject / Specialization(s) *'
                      : 'Assigned Subject / Specialization(s)'}
                  </label>
                  {newRole === 'head_teacher' && (
                    <p className="text-[11px] text-indigo-700 font-medium mb-1.5">
                      This Head Teacher account will monitor ONLY teachers whose subject/specialization matches these areas.
                    </p>
                  )}
                  <div className="space-y-2.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newSubjectInput}
                        onChange={(e) => setNewSubjectInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddNewSubject();
                          }
                        }}
                        placeholder="e.g. ICT - Technical Drafting, TLE, Science, Mathematics"
                        className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddNewSubject()}
                        className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shrink-0 cursor-pointer shadow-sm active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </button>
                    </div>

                    {/* Quick specialization presets */}
                    <div className="flex flex-wrap gap-1">
                      {[
                        'Technology and Livelihood Education (TLE)',
                        'ICT - Computer Systems Servicing',
                        'ICT - Computer Programming',
                        'ICT - Technical Drafting',
                        'TLE-7',
                        'TLE 8- ICT / AFA Exploratory',
                        'Home Economics',
                        'Industrial Arts',
                        'Science',
                        'Mathematics',
                        'English',
                        'Filipino',
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleAddNewSubject(preset)}
                          className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-800 border border-slate-200 text-[10px] font-bold transition cursor-pointer"
                        >
                          + {preset}
                        </button>
                      ))}
                    </div>

                    {/* List of currently assigned subjects */}
                    <div className="min-h-[44px] p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap gap-1.5 items-center">
                      {newAssignedSubjects.length === 0 ? (
                        <span className="text-xs text-slate-400 italic">No subject/specialization added yet. Click a preset or type above to add.</span>
                      ) : (
                        newAssignedSubjects.map((subj) => (
                          <span
                            key={subj}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-300 text-slate-800 rounded-lg text-xs font-semibold shadow-xs"
                          >
                            <span>{subj}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveNewSubject(subj)}
                              className="text-slate-400 hover:text-rose-600 rounded-full p-0.5 transition cursor-pointer"
                              title="Remove subject"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-medium flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>
                    System Administrators and School Heads exercise school-wide institutional oversight across all departments.
                  </span>
                </div>
              )}

              {addFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    addFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {addFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{addFeedback.message}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold rounded-xl transition shadow-md cursor-pointer"
                >
                  Save Teacher Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT TEACHER MODAL --- */}
      {editTeacher && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-blue-700" />
                Edit Teacher Information
              </h3>
              <button
                type="button"
                onClick={() => setEditTeacher(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditTeacher} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Teacher Name *</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    DepEd Email / Username {editTeacher.email.toLowerCase() === 'admin@projectsmile' ? '(System Admin)' : '*'}
                  </label>
                  <input
                    type="text"
                    required
                    disabled={editTeacher.email.toLowerCase() === 'admin@projectsmile'}
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className={`w-full px-3.5 py-2.5 border border-slate-200 rounded-xl font-mono ${
                      editTeacher.email.toLowerCase() === 'admin@projectsmile'
                        ? 'bg-slate-100 text-slate-500 cursor-not-allowed'
                        : 'bg-slate-50 text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none'
                    }`}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">ROLE *</label>
                  <select
                    value={editRole}
                    disabled={editTeacher.email.toLowerCase() === 'admin@projectsmile'}
                    onChange={(e) => setEditRole(e.target.value as UserRole)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:opacity-60"
                  >
                    <option value="teacher">TEACHER (Classroom & Subject Teacher)</option>
                    <option value="admin">ADMIN (System & ICT Administrator)</option>
                    <option value="head_teacher">HEAD TEACHER (Department Head)</option>
                    <option value="school_head">SCHOOL HEAD (Principal / Executive)</option>
                    <option value="coordinator">COORDINATOR (Remediation Coordinator)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <TeacherPositionSelect
                    label="Position / Title"
                    value={editTitle}
                    onChange={(val) => setEditTitle(val)}
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={editDepartment}
                    onChange={(e) => setEditDepartment(e.target.value)}
                    placeholder="Technology and Livelihood Education (TLE)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Account Status</label>
                  <select
                    value={editAccountStatus}
                    disabled={editTeacher.email.toLowerCase() === 'admin@projectsmile'}
                    onChange={(e) => setEditAccountStatus(e.target.value as 'Active' | 'Inactive')}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none disabled:opacity-60"
                  >
                    <option value="Active">Active (Allowed to Sign In)</option>
                    <option value="Inactive">Deactivated (Blocked from Sign In)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">New Password (Optional)</label>
                  <input
                    type="text"
                    value={editNewPassword}
                    onChange={(e) => setEditNewPassword(e.target.value)}
                    placeholder="Leave blank to keep current password"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {['teacher', 'head_teacher', 'coordinator'].includes(editRole) ? (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {editRole === 'head_teacher'
                      ? 'Supervised Subject / Specialization(s) *'
                      : 'Assigned Subject / Specialization(s)'}
                  </label>
                  {editRole === 'head_teacher' && (
                    <p className="text-[11px] text-indigo-700 font-medium mb-1.5">
                      This Head Teacher account will monitor ONLY teachers whose subject/specialization matches these areas.
                    </p>
                  )}
                  <div className="space-y-2.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editSubjectInput}
                        onChange={(e) => setEditSubjectInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddEditSubject();
                          }
                        }}
                        placeholder="e.g. ICT - Technical Drafting, TLE, Science, Mathematics"
                        className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddEditSubject()}
                        className="px-4 py-2.5 bg-blue-700 hover:bg-blue-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shrink-0 cursor-pointer shadow-sm active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </button>
                    </div>

                    {/* Quick specialization presets */}
                    <div className="flex flex-wrap gap-1">
                      {[
                        'Technology and Livelihood Education (TLE)',
                        'ICT - Computer Systems Servicing',
                        'ICT - Computer Programming',
                        'ICT - Technical Drafting',
                        'TLE-7',
                        'TLE 8- ICT / AFA Exploratory',
                        'Home Economics',
                        'Industrial Arts',
                        'Science',
                        'Mathematics',
                        'English',
                        'Filipino',
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleAddEditSubject(preset)}
                          className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-800 border border-slate-200 text-[10px] font-bold transition cursor-pointer"
                        >
                          + {preset}
                        </button>
                      ))}
                    </div>

                    {/* List of currently assigned subjects */}
                    <div className="min-h-[44px] p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap gap-1.5 items-center">
                      {editAssignedSubjects.length === 0 ? (
                        <span className="text-xs text-slate-400 italic">No subject/specialization assigned yet. Click a preset or type above to add.</span>
                      ) : (
                        editAssignedSubjects.map((subj) => (
                          <span
                            key={subj}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-300 text-slate-800 rounded-lg text-xs font-semibold shadow-xs"
                          >
                            <span>{subj}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveEditSubject(subj)}
                              className="text-slate-400 hover:text-rose-600 rounded-full p-0.5 transition cursor-pointer"
                              title="Remove subject"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-medium flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>
                    System Administrators and School Heads exercise school-wide institutional oversight across all departments.
                  </span>
                </div>
              )}

              {editFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    editFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {editFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{editFeedback.message}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTeacher(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-700 hover:bg-blue-600 text-white font-extrabold rounded-xl transition shadow-md cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- RESET PASSWORD MODAL --- */}
      {resetTeacher && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-amber-600" />
                Reset Teacher Password
              </h3>
              <button
                type="button"
                onClick={() => setResetTeacher(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteResetPassword} className="space-y-4 text-xs">
              <p className="text-slate-600">
                You are resetting the password for <strong>{resetTeacher.name}</strong> ({resetTeacher.email}).
              </p>

              <div>
                <label className="block font-bold text-slate-700 mb-1">New Temporary Password *</label>
                <input
                  type="text"
                  required
                  minLength={4}
                  value={resetPasswordInput}
                  onChange={(e) => setResetPasswordInput(e.target.value)}
                  placeholder="e.g. deped2026"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-mono focus:ring-2 focus:ring-amber-500 focus:outline-none"
                />
              </div>

              {resetFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    resetFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {resetFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{resetFeedback.message}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTeacher(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-extrabold rounded-xl transition shadow-md cursor-pointer"
                >
                  Confirm Password Reset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- TOGGLE STATUS MODAL --- */}
      {toggleTeacher && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                Confirm Account Action
              </h3>
              <button
                type="button"
                onClick={() => setToggleTeacher(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteToggleStatus} className="space-y-4 text-xs">
              <p className="text-slate-600">
                You are <strong>{toggleTeacher.accountStatus === 'Active' ? 'deactivating' : 'activating'}</strong> the account for <strong>{toggleTeacher.name}</strong> ({toggleTeacher.email}). 
                Please confirm this account status change.
              </p>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Admin Password (Optional for Authenticated Admin)</label>
                <input
                  type="password"
                  value={togglePasswordInput}
                  onChange={(e) => setTogglePasswordInput(e.target.value)}
                  placeholder="Enter admin password (e.g. admin2025) or click Confirm"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <p className="text-[11px] text-slate-400 mt-1">Default administrator password: <code className="text-emerald-700 font-bold">admin2025</code> (or click Confirm directly as logged-in admin)</p>
              </div>

              {toggleFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    toggleFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {toggleFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{toggleFeedback.message}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { setToggleTeacher(null); setTogglePasswordInput(''); setToggleFeedback(null); }}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 ${toggleTeacher.accountStatus === 'Active' ? 'bg-rose-700 hover:bg-rose-600' : 'bg-emerald-700 hover:bg-emerald-600'} text-white font-extrabold rounded-xl transition shadow-md cursor-pointer`}
                >
                  Confirm {toggleTeacher.accountStatus === 'Active' ? 'Deactivation' : 'Activation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- PERMANENT DELETE TEACHER MODAL --- */}
      {deleteTeacher && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-rose-700 flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-rose-600" />
                Permanently Delete Account
              </h3>
              <button
                type="button"
                onClick={() => {
                  setDeleteTeacher(null);
                  setDeletePasswordInput('');
                  setDeleteFeedback(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteDeleteTeacher} className="space-y-4 text-xs">
              <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-1.5 text-slate-700">
                <p className="font-bold text-rose-900">
                  Are you sure you want to permanently delete this account?
                </p>
                <p>
                  Target Account: <strong>{deleteTeacher.name}</strong> ({deleteTeacher.email})
                </p>
                <p className="text-[11px] text-rose-700 font-medium">
                  • This will permanently erase the user credentials from the system.<br />
                  • The teacher must register again to have an account and gain access.
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Admin Password (Optional for Authenticated Admin)</label>
                <input
                  type="password"
                  autoFocus
                  value={deletePasswordInput}
                  onChange={(e) => setDeletePasswordInput(e.target.value)}
                  placeholder="Enter admin password (e.g. admin2025) or click Confirm"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 font-mono focus:ring-2 focus:ring-rose-500 focus:outline-none"
                />
                <p className="text-[11px] text-slate-400 mt-1">Default administrator password: <code className="text-rose-700 font-bold">admin2025</code> (or click Confirm directly as logged-in admin)</p>
              </div>

              {deleteFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                    deleteFeedback.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {deleteFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{deleteFeedback.message}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setDeleteTeacher(null);
                    setDeletePasswordInput('');
                    setDeleteFeedback(null);
                  }}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-rose-700 hover:bg-rose-600 text-white font-extrabold rounded-xl transition shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  Permanently Delete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {assignSubjectsTeacher && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-700" />
                Assign Subject Area(s)
              </h3>
              <button
                type="button"
                onClick={() => setAssignSubjectsTeacher(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAssignedSubjects} className="space-y-4 text-xs">
              <p className="text-slate-600">
                {assignSubjectsTeacher.role === 'head_teacher' ? (
                  <>
                    Configure the <strong>Supervised Subject / Specialization(s)</strong> for Head Teacher{' '}
                    <strong>{assignSubjectsTeacher.name}</strong>. This Head Teacher will monitor <strong>only</strong> teachers under these specializations:
                  </>
                ) : (
                  <>
                    Manage learning and subject specializations handled by <strong>{assignSubjectsTeacher.name}</strong>:
                  </>
                )}
              </p>

              <div className="space-y-2.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={assignSubjectInput}
                    onChange={(e) => setAssignSubjectInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddAssignSubject();
                      }
                    }}
                    placeholder="e.g. ICT - Technical Drafting, TLE, Science, Mathematics"
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddAssignSubject()}
                    className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shrink-0 cursor-pointer shadow-sm active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>

                {/* Quick specialization presets */}
                <div className="flex flex-wrap gap-1">
                  {[
                    'Technology and Livelihood Education (TLE)',
                    'ICT - Computer Systems Servicing',
                    'ICT - Computer Programming',
                    'ICT - Technical Drafting',
                    'TLE-7',
                    'TLE 8- ICT / AFA Exploratory',
                    'Home Economics',
                    'Industrial Arts',
                    'Science',
                    'Mathematics',
                    'English',
                    'Filipino',
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleAddAssignSubject(preset)}
                      className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-800 border border-slate-200 text-[10px] font-bold transition cursor-pointer"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>

                {/* List of currently assigned subjects */}
                <div className="min-h-[44px] p-2.5 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap gap-1.5 items-center">
                  {selectedSubjects.length === 0 ? (
                    <span className="text-xs text-slate-400 italic">No subject areas assigned yet. Click a preset or type above to add.</span>
                  ) : (
                    selectedSubjects.map((subj) => (
                      <span
                        key={subj}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-slate-300 text-slate-800 rounded-lg text-xs font-semibold shadow-xs"
                      >
                        <span>{subj}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAssignSubject(subj)}
                          className="text-slate-400 hover:text-rose-600 rounded-full p-0.5 transition cursor-pointer"
                          title="Remove subject"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {assignFeedback && (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{assignFeedback}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignSubjectsTeacher(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold rounded-xl transition shadow-md cursor-pointer"
                >
                  Save Subject Assignments
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- QUICK CHANGE ROLE MODAL --- */}
      {roleModalTeacher && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 font-black flex items-center justify-center text-sm shrink-0">
                  <Shield className="w-5 h-5 text-emerald-700" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Change ROLE</h3>
                  <p className="text-xs text-slate-500">
                    Select official system role for <strong>{roleModalTeacher.name}</strong> ({roleModalTeacher.email})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRoleModalTeacher(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Select DepEd Account Role</p>
              {SYSTEM_ROLES.map((r) => {
                const isCurrent = (roleModalTeacher.role || 'teacher') === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleDirectRoleChange(roleModalTeacher, r.id)}
                    className={`w-full p-3.5 rounded-2xl border text-left transition cursor-pointer flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-emerald-50/90 border-emerald-400 ring-2 ring-emerald-600/30 shadow-xs'
                        : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-xs shrink-0 ${r.badgeClass}`}>
                        {r.code}
                      </span>
                      <div>
                        <p className="text-xs font-extrabold text-slate-900">{r.label}</p>
                        <p className="text-[10px] text-slate-500 line-clamp-1">{r.description}</p>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">{r.accessLevel}</span>
                      {isCurrent ? (
                        <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">
                          ✓
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 text-[10px] font-bold">
                          Select
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 italic">Changes synchronize across admin and teacher portals immediately.</span>
              <button
                type="button"
                onClick={() => setRoleModalTeacher(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- INSPECT TEACHER ACTIVITY & ROSTER MODAL --- */}
      {inspectActivity && (() => {
        const t = inspectActivity.teacher;
        const tEmailNorm = (t.email || '').toLowerCase().trim();
        const isHT = t.role === 'head_teacher';
        const htData = isHT
          ? storage.getHeadTeacherSupervisedData(t, teachersList, students, sessions)
          : null;
        const teacherStudents = isHT
          ? htData?.supervisedStudents || []
          : (students || []).filter((s) => {
              const sEmail = (s.teacherEmail || (s as any).teacher_email || '').toLowerCase().trim();
              return Boolean(sEmail && (sEmail === tEmailNorm || storage.isSameTeacherEmail(sEmail, tEmailNorm)));
            });
        const teacherStudentIds = new Set(teacherStudents.map((s) => String(s.id)));
        const teacherSessions = isHT
          ? htData?.supervisedSessions || []
          : (sessions || []).filter((sess) => {
              const sessEmail = (sess.teacherEmail || (sess as any).teacher_email || '').toLowerCase().trim();
              if (sessEmail && (sessEmail === tEmailNorm || storage.isSameTeacherEmail(sessEmail, tEmailNorm))) return true;
              return Boolean(sess.studentId && teacherStudentIds.has(String(sess.studentId)));
            });
        const roleDef = getRoleDefinition(t.role);

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full p-6 border border-slate-200 space-y-5 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 font-black flex items-center justify-center text-sm shrink-0">
                    {t.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-base font-extrabold text-slate-900">{t.name}</h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-xs ${roleDef.badgeClass}`}>
                        {roleDef.code}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">{t.title || 'Teacher I'}</span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{t.email} • {t.schoolName || 'Ramon Magsaysay (Cubao) High School'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" /> Print Dossier
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectActivity(null)}
                    className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setInspectActivity({ ...inspectActivity, tab: 'students' })}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
                    inspectActivity.tab === 'students'
                      ? 'bg-emerald-800 text-yellow-300 shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Enrolled Learners ({teacherStudents.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInspectActivity({ ...inspectActivity, tab: 'sessions' })}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
                    inspectActivity.tab === 'sessions'
                      ? 'bg-emerald-800 text-yellow-300 shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>Logged Sessions ({teacherSessions.length})</span>
                </button>
              </div>

              {/* Tab 1: Enrolled Students */}
              {inspectActivity.tab === 'students' && (
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {teacherStudents.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                      <GraduationCap className="w-10 h-10 mx-auto text-slate-300" />
                      <p className="font-bold text-slate-600">No learners enrolled by this teacher yet.</p>
                      <p className="text-[11px] text-slate-400">When this faculty member enrolls learners from their account, the roster will sync here automatically.</p>
                    </div>
                  ) : (
                    <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                          <tr>
                            <th className="px-4 py-3">Learner Name</th>
                            <th className="px-3 py-3">Grade & Section</th>
                            <th className="px-3 py-3">Learning Area</th>
                            <th className="px-3 py-3">Program</th>
                            <th className="px-3 py-3 text-center">Baseline</th>
                            <th className="px-3 py-3 text-center">Status</th>
                            <th className="px-3 py-3 text-right">Enrolled Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {teacherStudents.map((s) => (
                            <tr key={s.id} className="hover:bg-slate-50/70 transition">
                              <td className="px-4 py-3 font-bold text-slate-900">
                                {s.lastName}, {s.firstName} {s.middleInitial || ''}
                              </td>
                              <td className="px-3 py-3 text-slate-600">{s.gradeLevel} - {s.section}</td>
                              <td className="px-3 py-3 text-slate-700">{s.subject}</td>
                              <td className="px-3 py-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  s.programType === 'Skills Enhancement'
                                    ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                                }`}>
                                  {s.programType}
                                </span>
                              </td>
                              <td className="px-3 py-3 text-center font-mono font-bold text-slate-800">{s.baselineScore}%</td>
                              <td className="px-3 py-3 text-center">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  s.status === 'Mastered / Promoted'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : s.status === 'Progressing'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}>
                                  {s.status}
                                </span>
                              </td>
                              <td className="px-3 py-3 text-right text-slate-500 font-mono text-[11px]">{s.enrolledDate}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: Logged Sessions */}
              {inspectActivity.tab === 'sessions' && (
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {teacherSessions.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                      <Clock className="w-10 h-10 mx-auto text-slate-300" />
                      <p className="font-bold text-slate-600">No remediation sessions logged by this teacher yet.</p>
                      <p className="text-[11px] text-slate-400">When sessions are conducted and recorded by this faculty member, they appear here live.</p>
                    </div>
                  ) : (
                    <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px]">
                          <tr>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Learner Name</th>
                            <th className="px-3 py-3">Focus Competency</th>
                            <th className="px-3 py-3">Activity & Intervention</th>
                            <th className="px-3 py-3 text-center">Score / Mastery</th>
                            <th className="px-3 py-3 text-center">MOVs</th>
                            <th className="px-4 py-3">Teacher Remarks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-medium">
                          {teacherSessions.map((sess) => (
                            <tr key={sess.id} className="hover:bg-slate-50/70 transition">
                              <td className="px-4 py-3 font-mono text-slate-600 text-[11px] whitespace-nowrap">{sess.date}</td>
                              <td className="px-4 py-3 font-bold text-slate-900">{sess.studentName}</td>
                              <td className="px-3 py-3 text-slate-700 max-w-xs truncate">{sess.focusCompetency}</td>
                              <td className="px-3 py-3 text-[11px] text-slate-600">
                                <div>{sess.activityType}</div>
                                <div className="text-[10px] text-slate-400 italic">{sess.intervention}</div>
                              </td>
                              <td className="px-3 py-3 text-center">
                                <span className="font-bold font-mono text-xs">{sess.score}%</span>
                                <span className="text-[9px] text-slate-500 block">({sess.rawScore || 0}/{sess.totalItems || 20})</span>
                              </td>
                              <td className="px-3 py-3 text-center">
                                {sess.movs && sess.movs.length > 0 ? (
                                  <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                                    {sess.movs.length} MOV
                                  </span>
                                ) : (
                                  <span className="text-slate-400 text-[10px]">—</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-slate-600 max-w-xs truncate text-[11px]">{sess.remarks}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between shrink-0">
                <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Synchronized live from Project S.M.I.L.E. Database
                </span>
                <button
                  type="button"
                  onClick={() => setInspectActivity(null)}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-extrabold rounded-xl text-xs transition cursor-pointer shadow-xs"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

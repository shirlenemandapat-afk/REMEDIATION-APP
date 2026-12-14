import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { TeacherProfile, UserRole, formatRoleTitle, getRoleDefinition, AdditionalSignatory } from '../types';
import { storage } from '../services/storage';
import { isSupabaseConfigured } from '../services/supabase';
import { SchoolLogo } from './SchoolLogo';
import { TeacherPositionSelect } from './BookingSchedulePicker';
import {
  LogOut,
  User,
  Key,
  Edit3,
  X,
  Check,
  Shield,
  ShieldCheck,
  Building2,
  Award,
  FileSignature,
  School,
  Sparkles,
  Info,
  RotateCcw,
  Database,
  Cloud,
  UserCheck,
  RefreshCw,
  Plus,
  Trash2,
  UserPlus,
  PenLine,
  Menu,
  Filter,
  ChevronDown,
} from 'lucide-react';

interface NavbarProps {
  teacher: TeacherProfile;
  onUpdateTeacher: (updated: TeacherProfile) => void;
  onLogout: () => void;
  selectedSection: string;
  onSelectSection: (section: string) => void;
  sectionsList: string[];
  onOpenSupabaseModal?: () => void;
  onManualSync?: () => void;
  isSyncing?: boolean;
  onToggleMobileSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  teacher,
  onUpdateTeacher,
  onLogout,
  selectedSection,
  onSelectSection,
  sectionsList,
  onOpenSupabaseModal,
  onManualSync,
  isSyncing,
  onToggleMobileSidebar,
}) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [activeTab, setActiveTab] = useState<'signatories' | 'teacher' | 'school'>('signatories');
  const isAdmin = teacher.role === 'admin' || (teacher.email || '').toLowerCase().trim() === 'admin@projectsmile';
  const isHeadTeacher = teacher.role === 'head_teacher';
  const isSchoolHead = teacher.role === 'school_head';

  // Teacher info
  const [editName, setEditName] = useState(teacher.name);
  const [editTitle, setEditTitle] = useState(teacher.title);
  const [editRole, setEditRole] = useState<UserRole>(teacher.role || 'teacher');
  const [editDepartment, setEditDepartment] = useState(teacher.department || 'Technology and Livelihood Education (TLE)');
  const [editSchool, setEditSchool] = useState(teacher.schoolName || 'Ramon Magsaysay (Cubao) High School');
  const [editDivision, setEditDivision] = useState(teacher.division || 'SDO Quezon City • TLE Department');
  const [editAcademicYear, setEditAcademicYear] = useState(teacher.academicYear || '2025-2026');

  // Official Signatories (Head Teacher & Master Teacher removed per user specification)
  const [editPrincipalName, setEditPrincipalName] = useState(
    teacher.principalName || 'Dr. Maria Luisa T. Ramos'
  );
  const [editPrincipalPosition, setEditPrincipalPosition] = useState(
    teacher.principalPosition || 'Secondary School Principal IV'
  );

  // Higher Supervisory Signatories (For School Head / Principal Reports & Endorsements)
  const [editPrincipalRoleLabel, setEditPrincipalRoleLabel] = useState<string>(
    teacher.principalRoleLabel || 'APPROVED BY:'
  );
  const [editSupervisorSignatories, setEditSupervisorSignatories] = useState<AdditionalSignatory[]>(() => {
    if (teacher.supervisorSignatories && Array.isArray(teacher.supervisorSignatories)) {
      return teacher.supervisorSignatories;
    }
    try {
      const saved = localStorage.getItem('smile_schoolhead_additional_signatories');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  const [newPassword, setNewPassword] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  // Sync state whenever teacher profile changes or modal opens
  const syncStateFromTeacher = () => {
    setEditName(teacher.name);
    setEditTitle(teacher.title);
    setEditRole(teacher.role || 'teacher');
    setEditDepartment(teacher.department || 'Technology and Livelihood Education (TLE)');
    setEditSchool(teacher.schoolName || 'Ramon Magsaysay (Cubao) High School');
    setEditDivision(teacher.division || 'SDO Quezon City • TLE Department');
    setEditAcademicYear(teacher.academicYear || '2025-2026');

    setEditPrincipalName(teacher.principalName || 'Dr. Maria Luisa T. Ramos');
    setEditPrincipalPosition(
      teacher.principalPosition || 'Secondary School Principal IV'
    );

    setEditPrincipalRoleLabel(teacher.principalRoleLabel || 'APPROVED BY:');
    if (teacher.supervisorSignatories && Array.isArray(teacher.supervisorSignatories)) {
      setEditSupervisorSignatories(teacher.supervisorSignatories);
    } else {
      try {
        const saved = localStorage.getItem('smile_schoolhead_additional_signatories');
        if (saved) setEditSupervisorSignatories(JSON.parse(saved));
        else setEditSupervisorSignatories([]);
      } catch (e) {
        setEditSupervisorSignatories([]);
      }
    }

    setNewPassword('');
    setSaveSuccess('');
  };

  // Listen to open-profile-signatories custom event dispatched from anywhere
  useEffect(() => {
    const handleOpenSignatoriesEvent = (e: any) => {
      const tab = e?.detail?.tab || 'signatories';
      setActiveTab(tab);
      syncStateFromTeacher();
      setShowProfileModal(true);
    };

    window.addEventListener('smile:open-profile-signatories', handleOpenSignatoriesEvent);
    return () => {
      window.removeEventListener('smile:open-profile-signatories', handleOpenSignatoriesEvent);
    };
  }, [teacher]);

  const SUPERVISOR_PRESETS = [
    {
      roleLabel: 'Noted by:',
      name: 'DR. REBECCA T. ROXAS',
      title: 'Public Schools District Supervisor (District IV)',
      office: 'SDO Quezon City',
      tag: 'District Supervisor (PSDS)',
    },
    {
      roleLabel: 'Noted by:',
      name: 'DR. HEIDI B. MACAHILIG',
      title: 'Education Program Supervisor - EPP/TLE',
      office: 'SDO Quezon City',
      tag: 'Education Program Supervisor (EPS)',
    },
    {
      roleLabel: 'Approved by:',
      name: 'CARLEEN S. SEDILLA, CESO V',
      title: 'Schools Division Superintendent',
      office: 'Schools Division Office - Quezon City',
      tag: 'Division Superintendent (SDS)',
    },
    {
      roleLabel: 'Recommending Approval:',
      name: 'BRIAN E. ILAN, EdD, CESE',
      title: 'Assistant Schools Division Superintendent',
      office: 'Schools Division Office - Quezon City',
      tag: 'Asst. Superintendent (ASDS)',
    },
  ];

  const handleAddSupervisorPreset = (preset: typeof SUPERVISOR_PRESETS[0]) => {
    const newSig: AdditionalSignatory = {
      id: `sig_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      roleLabel: preset.roleLabel,
      name: preset.name,
      title: preset.title,
      office: preset.office,
    };
    setEditSupervisorSignatories((prev) => [...prev, newSig]);
  };

  const handleAddCustomSupervisor = () => {
    const newSig: AdditionalSignatory = {
      id: `sig_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      roleLabel: 'Noted by:',
      name: '',
      title: '',
      office: 'SDO Quezon City',
    };
    setEditSupervisorSignatories((prev) => [...prev, newSig]);
  };

  const handleUpdateSupervisor = (id: string, field: keyof AdditionalSignatory, val: string) => {
    setEditSupervisorSignatories((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: val } : s))
    );
  };

  const handleRemoveSupervisor = (id: string) => {
    setEditSupervisorSignatories((prev) => prev.filter((s) => s.id !== id));
  };

  const handleOpenModal = () => {
    syncStateFromTeacher();
    setShowProfileModal(true);
  };

  const handleResetToRMCHSDefaults = () => {
    setEditPrincipalName('Dr. Maria Luisa T. Ramos');
    setEditPrincipalPosition('Secondary School Principal IV');
    setEditSupervisorSignatories([]);
    setEditPrincipalRoleLabel('APPROVED BY:');
    setEditDepartment('Technology and Livelihood Education (TLE)');
    setEditSchool('Ramon Magsaysay (Cubao) High School');
    setEditDivision('SDO Quezon City • TLE Department');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveRole = editRole || teacher.role || 'teacher';
    const updated: TeacherProfile = {
      ...teacher,
      name: editName.trim() || teacher.name,
      title: editTitle.trim() || teacher.title,
      role: effectiveRole,
      roleTitle: formatRoleTitle(effectiveRole),
      department: editDepartment.trim() || 'Technology and Livelihood Education (TLE)',
      schoolName: editSchool.trim() || 'Ramon Magsaysay (Cubao) High School',
      division: editDivision.trim() || 'SDO Quezon City • TLE Department',
      academicYear: editAcademicYear.trim() || '2025-2026',

      // Updated Signatories
      principalName: editPrincipalName.trim() || 'Dr. Maria Luisa T. Ramos',
      principalPosition: editPrincipalPosition.trim() || 'Secondary School Principal IV',

      // Higher Supervisory Signatories (For School Head / Principal Reports & Endorsements)
      principalRoleLabel: editPrincipalRoleLabel.trim() || 'APPROVED BY:',
      supervisorSignatories: editSupervisorSignatories,
    };

    if (newPassword && newPassword.length >= 4) {
      updated.passwordHash = newPassword.trim();
      updated.isPasswordSet = true;
      (updated as any).passwordCustomized = true;
      if (updated.email) {
        storage.resetPasswordAsync(updated.email, newPassword.trim()).catch(() => {});
      }
    }

    storage.saveTeacherProfile(updated);
    if (updated.email) {
      storage.adminUpdateUserRole(updated.email, updated.email, effectiveRole).catch(() => {});
    }

    try {
      localStorage.setItem('smile_schoolhead_additional_signatories', JSON.stringify(editSupervisorSignatories));
      localStorage.setItem('smile_schoolhead_principal_label', editPrincipalRoleLabel.trim());
      window.dispatchEvent(
        new CustomEvent('smile:signatories-updated', {
          detail: {
            supervisorSignatories: editSupervisorSignatories,
            principalRoleLabel: editPrincipalRoleLabel.trim(),
          },
        })
      );
    } catch (e) {}

    onUpdateTeacher(updated);
    setSaveSuccess('Teacher profile & official signatories updated successfully!');
    setTimeout(() => {
      setSaveSuccess('');
      setShowProfileModal(false);
    }, 1200);
  };

  return (
    <header className="bg-emerald-950/95 backdrop-blur-md text-white sticky top-0 z-40 shadow-xl border-b border-emerald-900 transition-all shrink-0 print:hidden">
      {/* Top Gold Institutional Accent Stripe */}
      <div className="h-1 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 w-full" />

      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 py-1.5 sm:py-2 min-h-[52px]">
          
          {/* Official RMCHS TLE Department Logo & Header Title */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
            {/* Mobile Sidebar Toggle Button */}
            {onToggleMobileSidebar && (
              <button
                type="button"
                onClick={onToggleMobileSidebar}
                aria-label="Open Dashboard Navigation Menu"
                title="Toggle Dashboard Navigation Menu"
                className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-emerald-900/90 text-amber-300 hover:text-white border border-emerald-700/80 transition cursor-pointer shrink-0 active:scale-95"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <SchoolLogo size="xs" className="sm:w-12 sm:h-12" />

            <div className="min-w-0 flex-1">
              {/* Mobile Compact Stacked Title */}
              <div className="flex flex-col sm:hidden leading-none">
                <h1 className="font-extrabold text-[11px] tracking-wide uppercase text-yellow-300 font-serif whitespace-nowrap">
                  RMCHS
                </h1>
                <span className="text-[10px] font-black text-amber-300/95 tracking-wider whitespace-nowrap mt-0.5">
                  S.M.I.L.E.
                </span>
              </div>

              {/* Desktop / Tablet Full Title */}
              <div className="hidden sm:flex items-center gap-2 flex-wrap">
                <h1 className="font-extrabold text-sm md:text-base tracking-wide uppercase text-yellow-300 drop-shadow-xs font-serif truncate">
                  RAMON MAGSAYSAY (CUBAO) HIGH SCHOOL
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-400/20 text-amber-300 border border-amber-400/40 shadow-xs shrink-0">
                  PROJECT S.M.I.L.E.
                </span>
              </div>

              {/* SMILE subtitle */}
              <p className="text-[10px] sm:text-[11px] text-amber-200/90 font-medium tracking-wide truncate hidden sm:block leading-tight">
                Student Monitoring and Intervention for Learning Enhancement
              </p>
            </div>
          </div>

          {/* Section Selector & Profile Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Filter by Grade & Section (Compact Pill Selector) */}
            {!isAdmin && !isHeadTeacher && !isSchoolHead && (
              <div className="flex items-center gap-1 bg-emerald-900/90 px-2 py-1 min-h-[38px] rounded-xl border border-emerald-700/80 shadow-xs hover:border-amber-400/50 transition">
                <Filter className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="text-[11px] text-amber-200 font-bold whitespace-nowrap hidden sm:inline">Section:</span>
                <select
                  id="navbar-section-select"
                  aria-label="Filter by Class or Section"
                  value={selectedSection}
                  onChange={(e) => onSelectSection(e.target.value)}
                  className="bg-transparent text-xs font-extrabold text-white focus:outline-none cursor-pointer pr-0.5 py-0.5 truncate max-w-[78px] sm:max-w-[140px]"
                >
                  <option value="ALL" className="bg-emerald-950 text-white font-bold">
                    All ({sectionsList.length})
                  </option>
                  {sectionsList.map((sec) => (
                    <option key={sec} value={sec} className="bg-emerald-950 text-white font-bold">
                      {sec}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Supabase Live Cloud Sync Button (Supervisory / Executive / Admin) */}
            {(isAdmin || isHeadTeacher || isSchoolHead) && onManualSync && (
              <button
                type="button"
                onClick={onManualSync}
                disabled={isSyncing}
                aria-label="Sync Cloud Records"
                title="Synchronize records across devices with Supabase"
                className="flex items-center justify-center gap-1.5 px-2.5 py-1 min-h-[38px] min-w-[38px] rounded-xl bg-emerald-900/90 hover:bg-emerald-800 text-emerald-200 hover:text-yellow-300 border border-emerald-700/80 transition shadow-xs cursor-pointer text-xs font-bold"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isSyncing ? 'animate-spin' : ''}`} />
                <span className="hidden md:inline">{isSyncing ? 'Syncing...' : 'Sync Cloud'}</span>
              </button>
            )}

            {/* Teacher Profile Avatar Button with Cleaner Popover Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProfileDropdown((prev) => !prev)}
                aria-label="Account Menu & Settings"
                className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1 min-h-[38px] rounded-xl text-white text-xs font-semibold border transition shadow-xs cursor-pointer ${
                  teacher.role === 'admin' || teacher.email === 'admin@projectsmile'
                    ? 'bg-purple-950/90 hover:bg-purple-900 border-purple-500/70 hover:border-amber-400'
                    : teacher.role === 'school_head'
                    ? 'bg-blue-950/90 hover:bg-blue-900 border-blue-500/70 hover:border-amber-400'
                    : 'bg-emerald-900/90 hover:bg-emerald-800 border-emerald-700/80 hover:border-amber-400/60'
                }`}
                title="Teacher Account Menu & Settings"
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs shadow-xs shrink-0 ${
                  teacher.role === 'admin' || teacher.email === 'admin@projectsmile'
                    ? 'bg-amber-400 text-purple-950'
                    : teacher.role === 'school_head'
                    ? 'bg-yellow-300 text-blue-950'
                    : 'bg-amber-500 text-emerald-950'
                }`}>
                  {teacher.name ? teacher.name.charAt(0) : 'T'}
                </div>
                <div className="text-left hidden lg:block max-w-[130px] truncate leading-tight">
                  <p className="font-bold text-xs truncate">{teacher.name}</p>
                  <p className="text-[10px] text-amber-200/90 truncate">{formatRoleTitle(teacher.role)}</p>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-amber-300 transition-transform shrink-0 ${showProfileDropdown ? 'rotate-180' : ''}`} />
              </button>

              {/* Cleaner Teacher Profile Dropdown Menu */}
              {showProfileDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowProfileDropdown(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-[calc(100vw-1.5rem)] max-w-[18rem] sm:w-72 bg-white text-slate-800 rounded-2xl shadow-2xl border border-emerald-100 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 p-2.5 space-y-2">
                    {/* Header Banner inside Dropdown */}
                    <div className="p-3 bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-white rounded-xl space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-amber-400 text-emerald-950 font-black flex items-center justify-center text-sm shadow-md shrink-0">
                          {teacher.name ? teacher.name.charAt(0) : 'T'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-extrabold text-xs text-white truncate">{teacher.name}</p>
                          <p className="text-[10px] text-amber-200/90 truncate">{teacher.title}</p>
                        </div>
                      </div>
                      <div className="pt-1.5 flex items-center justify-between gap-1 border-t border-emerald-800/80 text-[10px]">
                        <span className="font-mono text-emerald-200/90 truncate">{teacher.email}</span>
                        <span className={`px-1.5 py-0.2 rounded font-black uppercase text-[9px] shrink-0 ${
                          teacher.role === 'admin'
                            ? 'bg-amber-400 text-purple-950'
                            : teacher.role === 'head_teacher'
                            ? 'bg-indigo-300 text-indigo-950'
                            : teacher.role === 'school_head'
                            ? 'bg-blue-300 text-blue-950'
                            : 'bg-emerald-300 text-emerald-950'
                        }`}>
                          {formatRoleTitle(teacher.role)}
                        </span>
                      </div>
                    </div>

                    {/* Menu Options List */}
                    <div className="space-y-1 text-xs font-bold text-slate-700">
                      <button
                        type="button"
                        onClick={() => {
                          setShowProfileDropdown(false);
                          handleOpenModal();
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-950 flex items-center gap-2.5 transition cursor-pointer"
                      >
                        <PenLine className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span>Edit Profile & Official Signatories</span>
                      </button>

                      {onManualSync && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowProfileDropdown(false);
                            onManualSync();
                          }}
                          disabled={isSyncing}
                          className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-950 flex items-center gap-2.5 transition cursor-pointer"
                        >
                          <RefreshCw className={`w-4 h-4 text-amber-600 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
                          <span>{isSyncing ? 'Syncing Records...' : 'Manual Cloud Sync'}</span>
                        </button>
                      )}

                      {isAdmin && onOpenSupabaseModal && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowProfileDropdown(false);
                            onOpenSupabaseModal();
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-950 flex items-center gap-2.5 transition cursor-pointer"
                        >
                          <Database className="w-4 h-4 text-purple-700 shrink-0" />
                          <span>Supabase Database Hub</span>
                        </button>
                      )}

                      <div className="pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setShowProfileDropdown(false);
                            onLogout();
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-700 flex items-center gap-2.5 transition cursor-pointer font-bold"
                        >
                          <LogOut className="w-4 h-4 text-rose-600 shrink-0" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Teacher Profile & Official Signatories Modal */}
      {showProfileModal && createPortal(
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white text-slate-800 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-emerald-100 animate-in fade-in zoom-in-95 duration-150 my-auto max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-950 p-4 sm:p-5 text-white flex items-center justify-between border-b-2 border-amber-400 shrink-0">
              <div className="flex items-center gap-3">
                <SchoolLogo size="sm" showShadow={false} />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-base sm:text-lg text-yellow-300">
                      Teacher Profile & Signatories
                    </h3>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-amber-400 text-emerald-950 rounded-full">
                      Settings
                    </span>
                  </div>
                  <p className="text-xs text-emerald-200">
                    Configure teacher information and approving signatories for all official DepEd reports
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50 px-4 pt-2 gap-2 text-xs font-bold overflow-x-auto shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('signatories')}
                className={`pb-2.5 px-3 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'signatories'
                    ? 'border-emerald-700 text-emerald-900 font-extrabold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileSignature className="w-4 h-4 text-amber-600" />
                <span>Official Report Signatories</span>
                <span className="text-[10px] bg-amber-100 text-amber-900 px-1.5 py-0.2 rounded-full font-black">
                  New
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('teacher')}
                className={`pb-2.5 px-3 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'teacher'
                    ? 'border-emerald-700 text-emerald-900 font-extrabold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <User className="w-4 h-4 text-emerald-700" />
                <span>Teacher & Account</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('school')}
                className={`pb-2.5 px-3 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'school'
                    ? 'border-emerald-700 text-emerald-900 font-extrabold'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <School className="w-4 h-4 text-emerald-700" />
                <span>School & Department</span>
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1">
              {saveSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  {saveSuccess}
                </div>
              )}

              {/* TAB 1: OFFICIAL REPORT SIGNATORIES */}
              {activeTab === 'signatories' && (
                <div className="space-y-4">
                  <div className="p-3.5 bg-amber-50/70 border border-amber-300/80 rounded-xl text-xs text-amber-950 flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Official DepEd Report Signatories</p>
                      <p className="text-[11px] text-amber-900 leading-relaxed mt-0.5">
                        These signatory names and designations will automatically be populated across all printed Accomplishment Reports, Individual Student Anecdotal Records, and Parent Communication Letters.
                      </p>
                    </div>
                  </div>

                  {/* School Principal / School Head (Official Approving Authority) */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/90 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-emerald-700" />
                        School Principal / School Head (Approved & Certified By)
                      </label>
                      <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded-md">
                        School Head
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Principal Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={editPrincipalName}
                          onChange={(e) => setEditPrincipalName(e.target.value)}
                          placeholder="e.g. Dr. Maria Luisa T. Ramos"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                          Principal Official Position / Title
                        </label>
                        <input
                          type="text"
                          required
                          value={editPrincipalPosition}
                          onChange={(e) => setEditPrincipalPosition(e.target.value)}
                          placeholder="e.g. Secondary School Principal IV"
                          className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Higher Supervisory Signatories (For School Head / Principal Reports & Endorsements) */}
                  <div className="bg-blue-50/70 p-4 rounded-xl border border-blue-200/90 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-blue-900" />
                        <label className="text-xs font-extrabold text-blue-950">
                          Higher Supervisory Signatories (For School Head / Principal Reports)
                        </label>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                        {editSupervisorSignatories.length === 0
                          ? 'Principal-Only (Default)'
                          : `Principal + ${editSupervisorSignatories.length} Supervisory Authorities`}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      In the School Head dashboard, only the Principal’s name appears on official institutional reports by default. You can add higher supervisory endorsement signatories (e.g., District Supervisor, Education Program Supervisor, Schools Division Superintendent) below.
                    </p>

                    {/* Principal Endorsement Role Header */}
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Principal Endorsement Role Label
                      </label>
                      <select
                        value={editPrincipalRoleLabel}
                        onChange={(e) => setEditPrincipalRoleLabel(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      >
                        <option value="APPROVED BY:">APPROVED BY: (Standard DepEd Approval)</option>
                        <option value="Approved by:">Approved by:</option>
                        <option value="Certified Correct & Submitted by:">Certified Correct & Submitted by:</option>
                        <option value="Approved & Certified by:">Approved & Certified by:</option>
                      </select>
                    </div>

                    {/* Added Supervisory Signatories List */}
                    {editSupervisorSignatories.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-blue-200/70">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-800">
                            Configured Supervisory Endorsers ({editSupervisorSignatories.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditSupervisorSignatories([])}
                            className="text-[10px] font-semibold text-red-600 hover:text-red-800 transition cursor-pointer"
                          >
                            Remove All (Keep Principal Only)
                          </button>
                        </div>

                        <div className="space-y-2">
                          {editSupervisorSignatories.map((sig) => (
                            <div
                              key={sig.id}
                              className="p-3 bg-white rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                            >
                              <div className="sm:col-span-3">
                                <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                                  Role Header
                                </label>
                                <input
                                  type="text"
                                  value={sig.roleLabel}
                                  onChange={(e) => handleUpdateSupervisor(sig.id, 'roleLabel', e.target.value)}
                                  placeholder="e.g. Noted by:"
                                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800"
                                />
                              </div>
                              <div className="sm:col-span-4">
                                <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                                  Signatory Full Name
                                </label>
                                <input
                                  type="text"
                                  value={sig.name}
                                  onChange={(e) => handleUpdateSupervisor(sig.id, 'name', e.target.value)}
                                  placeholder="e.g. DR. REBECCA T. ROXAS"
                                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-slate-900"
                                />
                              </div>
                              <div className="sm:col-span-4">
                                <label className="text-[10px] font-semibold text-slate-500 block mb-0.5">
                                  Designation & Office
                                </label>
                                <input
                                  type="text"
                                  value={sig.title}
                                  onChange={(e) => handleUpdateSupervisor(sig.id, 'title', e.target.value)}
                                  placeholder="e.g. Public Schools District Supervisor"
                                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-700"
                                />
                              </div>
                              <div className="sm:col-span-1 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSupervisor(sig.id)}
                                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                  title="Remove this signatory"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Quick Add Presets & Custom Buttons */}
                    <div className="space-y-1.5 pt-2 border-t border-blue-200/70">
                      <span className="text-[10px] font-bold text-slate-600 block uppercase tracking-wider">
                        Add Supervisory Signatory (SDO Quezon City Authorities):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {SUPERVISOR_PRESETS.map((preset) => (
                          <button
                            key={preset.tag}
                            type="button"
                            onClick={() => handleAddSupervisorPreset(preset)}
                            className="px-2.5 py-1 bg-white hover:bg-blue-100 border border-blue-300 text-blue-950 text-[11px] font-semibold rounded-lg flex items-center gap-1 transition cursor-pointer shadow-xs"
                          >
                            <Plus className="w-3 h-3 text-blue-700" />
                            <span>{preset.tag}</span>
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={handleAddCustomSupervisor}
                          className="px-2.5 py-1 bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 text-[11px] font-semibold rounded-lg flex items-center gap-1 transition cursor-pointer shadow-xs"
                        >
                          <UserPlus className="w-3 h-3 text-amber-700" />
                          <span>+ Custom Signatory</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Reset Defaults Button */}
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={handleResetToRMCHSDefaults}
                      className="text-xs text-slate-600 hover:text-emerald-800 flex items-center gap-1 font-semibold transition cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                      Reset to Official DepEd RMCHS Signatories
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: TEACHER & ACCOUNT */}
              {activeTab === 'teacher' && (
                <div className="space-y-4">
                  {/* Account Switcher & Role Badge */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${
                        teacher.role === 'admin' || teacher.email === 'admin@projectsmile'
                          ? 'bg-purple-900 text-yellow-300'
                          : 'bg-emerald-800 text-white'
                      }`}>
                        {teacher.name ? teacher.name.charAt(0) : 'T'}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-slate-800">{teacher.name}</p>
                          <span className={`px-2 py-0.5 text-[9px] font-black rounded uppercase border ${getRoleDefinition(teacher.role).badgeClass}`}>
                            {getRoleDefinition(teacher.role).code}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-mono">{teacher.email}</p>
                      </div>
                    </div>

                    {(teacher.email === 'admin@projectsmile' || teacher.role === 'admin') && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const p = storage.switchActiveAccount('shirlene.mandapat@depedqc.ph');
                            onUpdateTeacher(p);
                            setEditName(p.name);
                            setEditTitle(p.title);
                            setSaveSuccess('Switched to Shirlene M. Mandapat (Teacher / Coordinator) account.');
                          }}
                          className="px-2.5 py-1.5 text-[11px] font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition shadow-xs cursor-pointer flex items-center gap-1"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          Switch to Teacher View
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Registered DepEd Email Address
                    </label>
                    <input
                      type="text"
                      disabled
                      value={teacher.email}
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 cursor-not-allowed font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Teacher Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="e.g. Shirlene M. Mandapat"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <TeacherPositionSelect
                      label="Position / Faculty Rank"
                      required
                      value={editTitle}
                      onChange={(val) => setEditTitle(val)}
                    />
                  </div>

                  {/* Official Account Role in Database */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-700" />
                        <label className="text-xs font-extrabold text-slate-800">
                          ROLE
                        </label>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-xs ${getRoleDefinition(editRole).badgeClass}`}>
                        {getRoleDefinition(editRole).code}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="px-3 py-2 bg-white border border-slate-200 rounded-xl flex items-center justify-between shadow-xs">
                        <span className="text-xs font-bold text-slate-700">
                          {getRoleDefinition(editRole).label}
                        </span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded">
                          {getRoleDefinition(editRole).accessLevel} Access
                        </span>
                      </div>
                      <select
                        aria-label="ROLE in Database"
                        value={editRole}
                        onChange={(e) => setEditRole(e.target.value as UserRole)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600 cursor-pointer shadow-xs"
                      >
                        <option value="teacher">TEACHER (Classroom & Subject)</option>
                        <option value="admin">ADMIN (System & ICT Administrator)</option>
                        <option value="head_teacher">HEAD TEACHER (Department Head)</option>
                        <option value="school_head">SCHOOL HEAD (Principal / School Head)</option>
                        <option value="coordinator">COORDINATOR (Remediation Coordinator)</option>
                      </select>
                    </div>

                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {getRoleDefinition(editRole).description}
                    </p>

                    <div className="pt-1 flex flex-wrap gap-1">
                      {getRoleDefinition(editRole).permissions.map((perm) => (
                        <span key={perm} className="text-[9px] font-mono px-2 py-0.5 bg-slate-200/80 text-slate-700 rounded-md">
                          ✓ {perm.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200">
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <Key className="w-3.5 h-3.5 text-amber-600" />
                      Change Account Password (Optional)
                    </label>
                    <input
                      type="password"
                      placeholder="Leave blank to keep current password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      Minimum 4 characters required if updating password.
                    </p>
                  </div>

                  {isAdmin && onOpenSupabaseModal && (
                    <div className="pt-3 border-t border-slate-200">
                      <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Database className="w-4 h-4 text-emerald-700 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-slate-800">Supabase Cloud Database</p>
                            <p className="text-[11px] text-slate-500">Configure cloud database URL, keys, and sync across laptops.</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setShowProfileModal(false);
                            onOpenSupabaseModal();
                          }}
                          className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
                        >
                          Open Database Hub
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: SCHOOL & DEPARTMENT */}
              {activeTab === 'school' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Department / Area <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editDepartment}
                      onChange={(e) => setEditDepartment(e.target.value)}
                      placeholder="e.g. Technology and Livelihood Education (TLE)"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      School Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editSchool}
                      onChange={(e) => setEditSchool(e.target.value)}
                      placeholder="e.g. Ramon Magsaysay (Cubao) High School"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Division / SDO <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={editDivision}
                        onChange={(e) => setEditDivision(e.target.value)}
                        placeholder="e.g. SDO Quezon City • TLE Department"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Academic Year <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={editAcademicYear}
                        onChange={(e) => setEditAcademicYear(e.target.value)}
                        placeholder="e.g. 2025-2026"
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2 pt-4 border-t border-slate-200">
                <span className="text-xs text-slate-500 font-medium hidden sm:inline">
                  All changes will be saved to your local profile.
                </span>
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setShowProfileModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-yellow-300 rounded-xl text-xs font-extrabold transition shadow-md border border-emerald-900 cursor-pointer flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4 text-amber-400" />
                    Save Changes & Signatories
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
};

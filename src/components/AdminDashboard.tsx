import React, { useState, useEffect } from 'react';
import {
  TeacherProfile,
  Student,
  SessionRecord,
  RemediationProgram,
  RemediationClass,
  SystemAnnouncement,
  SystemSettings,
} from '../types';
import { storage } from '../services/storage';
import { SchoolLogo } from './SchoolLogo';
import { AdminDashboardOverview } from './admin/AdminDashboardOverview';
import { AdminUserManagement } from './admin/AdminUserManagement';
import { AdminProgramManagement } from './admin/AdminProgramManagement';
import { AdminStudentMonitoring } from './admin/AdminStudentMonitoring';
import { AdminTeacherReports } from './admin/AdminTeacherReports';
import { AdminAnalyticsReports } from './admin/AdminAnalyticsReports';
import { AdminAnnouncementManagement } from './admin/AdminAnnouncementManagement';
import { AdminSystemSettings } from './admin/AdminSystemSettings';

import {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  FileCheck2,
  TrendingUp,
  Bell,
  Settings,
  ShieldCheck,
  FileSpreadsheet,
  Printer,
  RefreshCw,
  Building2,
} from 'lucide-react';

export type AdminActiveTab =
  | 'overview'
  | 'users'
  | 'programs'
  | 'students'
  | 'reports'
  | 'analytics'
  | 'announcements'
  | 'settings';

interface AdminDashboardProps {
  currentAdmin: TeacherProfile;
  students: Student[];
  sessions: SessionRecord[];
  onRefreshData: () => void;
  onSelectStudent?: (student: Student) => void;
  onOpenSupabaseModal?: () => void;
  onNavigateSchoolHead?: () => void;
  activeSubTab?: AdminActiveTab;
  onSelectSubTab?: (tab: AdminActiveTab) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentAdmin,
  students,
  sessions,
  onRefreshData,
  onSelectStudent,
  onOpenSupabaseModal,
  onNavigateSchoolHead,
  activeSubTab,
  onSelectSubTab,
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState<AdminActiveTab>('overview');
  const activeTab = activeSubTab !== undefined ? activeSubTab : internalActiveTab;
  const setActiveTab = (tab: AdminActiveTab) => {
    setInternalActiveTab(tab);
    if (onSelectSubTab) onSelectSubTab(tab);
  };

  // Local state for loaded entities
  const [teachers, setTeachers] = useState<TeacherProfile[]>(() => storage.getAllTeachers());
  const [liveStudents, setLiveStudents] = useState<Student[]>(() => storage.getAllStudents());
  const [liveSessions, setLiveSessions] = useState<SessionRecord[]>(() => storage.getAllSessions());
  const [programs, setPrograms] = useState<RemediationProgram[]>(() => storage.getPrograms());
  const [classes, setClasses] = useState<RemediationClass[]>(() => storage.getRemediationClasses());
  const [announcements, setAnnouncements] = useState<SystemAnnouncement[]>(() => storage.getAnnouncements());
  const [settings, setSettings] = useState<SystemSettings>(() => storage.getSettings());
  const [auditLogs, setAuditLogs] = useState(() => storage.getAuditLogs());

  const [isSyncing, setIsSyncing] = useState(false);

  // Keep admin view updated with complete school records
  useEffect(() => {
    setLiveStudents(storage.getAllStudents());
  }, [students]);

  useEffect(() => {
    setLiveSessions(storage.getAllSessions());
  }, [sessions]);

  const handleRefreshAll = async () => {
    setIsSyncing(true);
    try {
      // 1. Force authoritative sync from server & Supabase for admin view
      await storage.syncFromServer(currentAdmin.email || 'admin@projectsmile');

      // 2. Query full persistent sync dataset to guarantee 100% complete records
      try {
        const res = await fetch('/api/sync/all');
        if (res.ok) {
          const json = await res.json();
          if (json && json.success && json.data) {
            const { students: allStuds, sessions: allSess, auditLogs: allLogs, programs: allProgs, classes: allCls, announcements: allAnc } = json.data;
            if (Array.isArray(allStuds)) {
              storage.overwriteStudents(allStuds);
              setLiveStudents(allStuds);
            }
            if (Array.isArray(allSess)) {
              storage.overwriteSessions(allSess);
              setLiveSessions(allSess);
            }
            if (Array.isArray(allLogs) && allLogs.length > 0) {
              storage.saveAuditLogsDirectly(allLogs);
            }
            if (Array.isArray(allProgs) && allProgs.length > 0) {
              storage.savePrograms(allProgs);
            }
            if (Array.isArray(allCls) && allCls.length > 0) {
              storage.saveRemediationClasses(allCls);
            }
            if (Array.isArray(allAnc) && allAnc.length > 0) {
              storage.saveAnnouncements(allAnc);
            }
          }
        }
      } catch (syncAllErr) {
        console.warn('Sync all fetch notice:', syncAllErr);
      }

      setLiveStudents(storage.getAllStudents());
      setLiveSessions(storage.getAllSessions());

      // 3. Refresh teachers
      const freshTeachers = await storage.fetchAllTeachersFromServer();
      setTeachers(freshTeachers);
      
      // 4. Refresh remaining entities
      setPrograms(storage.getPrograms());
      setClasses(storage.getRemediationClasses());
      setAnnouncements(storage.getAnnouncements());
      setSettings(storage.getSettings());
      setAuditLogs(storage.getAuditLogs());
      
      onRefreshData();
      console.log('Admin dashboard live data synchronized successfully.');
    } catch (error) {
      console.error('Error refreshing admin dashboard:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    handleRefreshAll();
    
    // Set up real-time auto-polling every 8 seconds for responsive teacher activity monitoring
    const interval = setInterval(handleRefreshAll, 8000);

    // Instant event listeners for immediate synchronization across teacher/admin accounts
    const handleImmediateSync = () => {
      setLiveStudents(storage.getAllStudents());
      setLiveSessions(storage.getAllSessions());
      handleRefreshAll();
    };

    window.addEventListener('storage', handleImmediateSync);
    window.addEventListener('deped-data-synced', handleImmediateSync);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleImmediateSync);
      window.removeEventListener('deped-data-synced', handleImmediateSync);
    };
  }, []);

  const navItems = [
    { id: 'overview' as AdminActiveTab, label: 'Dashboard Overview', icon: LayoutDashboard, badge: null },
    { id: 'users' as AdminActiveTab, label: 'User & Faculty Management', icon: Users, badge: teachers.length },
    { id: 'programs' as AdminActiveTab, label: 'Remediation Programs', icon: BookOpen, badge: programs.length },
    { id: 'students' as AdminActiveTab, label: 'Student Progress Monitoring', icon: GraduationCap, badge: null },
    { id: 'reports' as AdminActiveTab, label: 'Teacher Reports & MOVs', icon: FileCheck2, badge: null },
    { id: 'analytics' as AdminActiveTab, label: 'Analytics & Reports', icon: TrendingUp, badge: null },
    { id: 'announcements' as AdminActiveTab, label: 'Announcements', icon: Bell, badge: announcements.length },
    { id: 'settings' as AdminActiveTab, label: 'System Settings', icon: Settings, badge: null },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & DepEd Header */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-950 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-7 shadow-xl border-2 border-emerald-800/80 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6 relative z-10">
          <div className="flex items-center gap-4 min-w-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-black bg-amber-400 text-emerald-950 shadow-xs uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-950 shrink-0" />
                  ADMINISTRATIVE EXECUTIVE CONSOLE
                </span>
                <span className="text-[11px] sm:text-xs text-amber-200 font-semibold">
                  SDO Quezon City • DepEd NCR
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-black text-white font-serif mt-1.5 tracking-tight">
                RMCHS PROJECT S.M.I.L.E. REMEDIATION MANAGEMENT
              </h1>
              <p className="text-xs sm:text-sm text-emerald-200 mt-0.5">
                Central Administration: Users, Remediation Programs, Schedules, Progress Monitoring & DepEd Reports
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-2.5 flex-wrap w-full lg:w-auto">
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={isSyncing}
              className={`px-3 sm:px-4 py-2.5 min-h-[42px] sm:min-h-0 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 sm:gap-2 shadow-sm border border-emerald-800 cursor-pointer ${isSyncing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <RefreshCw className={`w-4 h-4 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
              <span className="truncate">{isSyncing ? 'SYNCING...' : 'FORCE SYNC'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className="px-3 sm:px-4 py-2.5 min-h-[42px] sm:min-h-0 bg-white hover:bg-slate-100 text-emerald-950 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 sm:gap-2 shadow-sm border border-slate-200 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700 shrink-0" />
              <span className="truncate">VIEW ANALYTICS</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 sm:px-4 py-2.5 min-h-[42px] sm:min-h-0 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-extrabold rounded-xl text-xs transition flex items-center justify-center gap-1.5 sm:gap-2 shadow-md border border-amber-300 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-emerald-950 shrink-0" />
              <span className="truncate">PRINT DOSSIER</span>
            </button>
            {onNavigateSchoolHead && (
              <button
                type="button"
                onClick={onNavigateSchoolHead}
                className="px-3 sm:px-4 py-2.5 min-h-[42px] sm:min-h-0 rounded-xl bg-blue-900/90 hover:bg-blue-800 text-yellow-300 font-black text-xs flex items-center justify-center gap-1.5 transition cursor-pointer shadow-xs border border-blue-700 whitespace-nowrap shrink-0"
                title="Inspect School Head / Principal Executive Analytics Portal"
              >
                <Building2 className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="truncate">School Head Portal</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tab Content Panels */}
      <div>
        {activeTab === 'overview' && (
          <AdminDashboardOverview
            currentAdmin={currentAdmin}
            students={liveStudents}
            sessions={liveSessions}
            programs={programs}
            classes={classes}
            teachers={teachers}
            announcements={announcements}
            auditLogs={auditLogs}
            onNavigateTab={(tab) => setActiveTab(tab as AdminActiveTab)}
            onNavigate={(tab) => setActiveTab(tab as AdminActiveTab)}
            onSelectStudent={onSelectStudent}
          />
        )}

        {activeTab === 'users' && (
          <AdminUserManagement
            currentAdmin={currentAdmin}
            teachers={teachers}
            programs={programs}
            students={liveStudents}
            sessions={liveSessions}
            onRefresh={handleRefreshAll}
          />
        )}

        {activeTab === 'programs' && (
          <AdminProgramManagement
            currentAdmin={currentAdmin}
            programs={programs}
            teachers={teachers}
            students={liveStudents}
            sessions={liveSessions}
            onRefresh={handleRefreshAll}
            onSelectStudent={onSelectStudent}
          />
        )}

        {activeTab === 'students' && (
          <AdminStudentMonitoring
            students={liveStudents}
            sessions={liveSessions}
            teachers={teachers}
            onSelectStudent={onSelectStudent}
          />
        )}

        {activeTab === 'reports' && (
          <AdminTeacherReports
            currentAdmin={currentAdmin}
            teachers={teachers}
            sessions={liveSessions}
            students={liveStudents}
            onRefresh={handleRefreshAll}
          />
        )}

        {activeTab === 'analytics' && (
          <AdminAnalyticsReports
            students={liveStudents}
            sessions={liveSessions}
            programs={programs}
            teachers={teachers}
          />
        )}

        {activeTab === 'announcements' && (
          <AdminAnnouncementManagement
            currentAdmin={currentAdmin}
            announcements={announcements}
            onRefresh={handleRefreshAll}
          />
        )}

        {activeTab === 'settings' && (
          <AdminSystemSettings
            currentAdmin={currentAdmin}
            settings={settings}
            onRefresh={handleRefreshAll}
            onOpenSupabaseModal={onOpenSupabaseModal}
          />
        )}
      </div>
    </div>
  );
};

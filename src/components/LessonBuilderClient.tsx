"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import NextImage from "next/image";
import { logoutBrowserSession } from "@/lib/browser-logout";
import SarmadLogo from "@/components/SarmadLogo";
import TeacherWorkspaceChrome from "@/components/TeacherWorkspaceChrome";
import TeacherSidebarControl, { useTeacherSidebarCollapsed } from "@/components/TeacherSidebarControl";
import Heading from "@/components/heading";
import Para from "@/components/Para";
import { Note } from "@/components/Note";
import { Tip } from "@/components/Tip";
import { CodeBlock } from "@/components/CodeBlock";
import MDXTable from "@/components/MDXTable";
import QuizCard from "@/components/QuizCard";
import adminDashboardSample from "@/data/admin-dashboard.sample.json";
import { courseMeta } from "@/data/courseMeta";
import {
  Activity,
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  ClipboardList,
  BookOpen,
  BookOpenCheck,
  Brain,
  Clipboard,
  Code2,
  Compass,
  Cpu,
  CreditCard,
  Database,
  Eye,
  Facebook,
  FileText,
  FolderPlus,
  Globe,
  GraduationCap,
  Home,
  GripVertical,
  Heading2,
  Image as ImageIcon,
  Instagram,
  KeyRound,
  Lightbulb,
  ListChecks,
  LibraryBig,
  LayoutDashboard,
  LogOut,
  Loader2,
  Menu,
  Minus,
  Network,
  Newspaper,
  Palette,
  PlayCircle,
  Quote,
  Save,
  Search,
  Plus,
  Pencil,
  ShieldCheck,
  Sparkles,
  Table2,
  Trash2,
  TriangleAlert,
  Users,
  UserRound,
  UsersRound,
  X,
  Twitter,
  Youtube,
} from "lucide-react";

type CourseOption = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  course_category?: string;
  subject?: string;
};

type BlockType =
  | "heading"
  | "paragraph"
  | "note"
  | "tip"
  | "code"
  | "table"
  | "quiz"
  | "quote"
  | "divider"
  | "image";

type LessonQuizQuestion = {
  question: string;
  options: string[];
  correct: number[];
};

type LessonBlock = {
  id: string;
  type: BlockType;
  title?: string;
  text?: string;
  level?: string;
  align?: "left" | "center" | "right";
  code?: string;
  rows?: string;
  topics?: string;
  learning?: string;
  difficulty?: "Easy" | "Medium" | "Hard";
  duration?: string;
  passScore?: string;
  questions?: string;
  quizItems?: LessonQuizQuestion[];
  audience?: string;
  url?: string;
  alt?: string;
};

type CourseDraft = {
  id: string;
  name: string;
  slug: string;
  description: string;
  folder: string;
  courseCategory: string;
  subject: string;
  domainId: string;
  fieldId: string;
  subtitle: string;
  logo: string;
};

type ContentDomain = {
  id: number;
  domain_name: string;
  description?: string | null;
  keywords?: string | null;
  createdate?: string;
  userid?: string | null;
};

type ContentField = {
  id: number;
  domain_id: number;
  field_name: string;
  description?: string | null;
  createdate?: string;
  userid?: string | null;
};

type ArticleCategory = {
  id: number;
  category_name: string;
  icon: string;
  actiondate?: string;
  userid?: string | null;
};

type ArticleAuthor = {
  id: number;
  first_name: string;
  second_name?: string | null;
  third_name?: string | null;
  title?: string | null;
  expertise?: string[] | null;
  social_links?: { channel: string; url: string }[] | null;
  actiondate?: string;
  userid?: string | null;
};

type ArticleDraft = {
  id: string;
  title: string;
  slug: string;
  category: string;
  authors: string;
  content: string;
  order: string;
  group: string;
};

type LessonMeta = {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  content: string;
  order: number;
  group: string;
  article_category?: string;
  authors?: string[];
  status?: "draft" | "published";
  draftPublished?: boolean;
};

type LessonDraftRecord = {
  id: string;
  course: CourseOption & { folder: string; logo?: string; subtitle?: string };
  article: Omit<ArticleDraft, "authors" | "order"> & { authors: string[]; order: number };
  mdx: string;
  updatedAt: string;
  published: boolean;
};

type CreateResult = {
  ok?: boolean;
  saved?: boolean;
  mdx?: string;
  filePath?: string;
  mdxPath?: string;
  metadataPath?: string;
  categoriesPath?: string;
  mdxMapPath?: string;
  error?: string;
  message?: string;
  lessonUrl?: string;
};

type LessonBuilderClientProps = {
  initialCourses: CourseOption[];
  initialLessons: LessonMeta[];
  initialWorkspace?: AdminWorkspace;
  initialRole?: string;
  workspaceContent?: React.ReactNode;
};

type AdminWorkspace = "home" | "courses" | "users" | "teachers" | "permissions" | "roles" | "blog" | "blog-sites" | "blog-feedback" | "billing";

type AccessUser = {
  id: string;
  email: string;
  fullname: string | null;
  mobile: string | null;
  role: string | null;
  email_verified: boolean;
};

type AccessRole = {
  id: number;
  name: string;
};

type AccessPermission = {
  id: number;
  code: string;
  type: string;
  is_paid: boolean;
};

type AccessModal =
  | { kind: "user"; item: AccessUser }
  | { kind: "role"; item?: AccessRole }
  | { kind: "permission"; item?: AccessPermission }
  | null;

type AdminOverviewData = {
  summary: {
    learners: number;
    courses: number;
    teachers: number;
    monthlyEnrollments: number;
    completionRate: number | null;
    reviewsPending: number | null;
    teacherVerifications: number;
    institutionRequests: number | null;
    verifiedRate: number;
    coursesWithLearnersRate: number;
    unverifiedUsers: number;
    coursesWithoutEnrollments: number;
  };
  activity: { date: string; enrollments: number }[];
  enrollmentActivity: { date: string; enrollments: number }[];
  recentActivity: { name: string; role: string; activity: string; happenedAt: string | null; status: string }[];
};

function AdminOverview({ onOpenCourses, onOpenTeachers }: { onOpenCourses: () => void; onOpenTeachers: () => void }) {
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [error, setError] = useState("");
  const sampleOverview = useMemo<AdminOverviewData>(() => {
    const today = new Date();
    const dailySeries = (series: number[]) => series.map((enrollments, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (series.length - 1 - index));
      return { date: date.toISOString().slice(0, 10), enrollments };
    });
    return {
      summary: adminDashboardSample.summary,
      activity: dailySeries(adminDashboardSample.learningActivity),
      enrollmentActivity: dailySeries(adminDashboardSample.enrollmentActivity),
      recentActivity: adminDashboardSample.recentActivity.map((item) => ({
        name: item.name,
        role: item.role,
        activity: item.activity,
        happenedAt: new Date(today.getTime() - item.minutesAgo * 60 * 1000).toISOString(),
        status: item.status,
      })),
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/overview")
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error ?? "Could not load dashboard data.");
        if (!cancelled) setOverview(payload as AdminOverviewData);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "Could not load dashboard data.");
      });
    return () => { cancelled = true; };
  }, []);

  const isSampleMode = !overview;
  const dashboard = overview ?? sampleOverview;
  const activity = sampleOverview.activity;
  const enrollmentActivity = sampleOverview.enrollmentActivity;
  const recentActivity = sampleOverview.recentActivity;
  const maxDailyEnrollments = Math.max(1, ...enrollmentActivity.map((point) => point.enrollments));
  const maxEnrollments = 12000;
  const chartPoints = activity.map((point, index) => {
    const x = activity.length > 1 ? 42 + (index / (activity.length - 1)) * 526 : 42;
    const y = 142 - (point.enrollments / maxEnrollments) * 112;
    return { ...point, x, y };
  });
  const pointString = chartPoints.map((point) => `${point.x},${point.y}`).join(" ");
  const metrics = [
    { label: "Learners", value: dashboard.summary.learners, trend: "+6.8%", context: "vs. previous 30 days", icon: Users, tone: "bg-blue-100/80 text-blue-700", surface: "border-blue-200/80 bg-blue-50/55" },
    { label: "Courses", value: dashboard.summary.courses, trend: "+4.2%", context: "vs. previous 30 days", icon: BookOpen, tone: "bg-indigo-100/80 text-indigo-700", surface: "border-indigo-200/80 bg-indigo-50/55" },
    { label: "Teachers", value: dashboard.summary.teachers, trend: "+5.0%", context: "vs. previous 30 days", icon: GraduationCap, tone: "bg-teal-100/80 text-teal-700", surface: "border-teal-200/80 bg-teal-50/55" },
    { label: "Completion", value: dashboard.summary.completionRate, trend: "+3 pp", context: "vs. previous 30 days", icon: BadgeCheck, tone: "bg-emerald-100/80 text-emerald-700", surface: "border-emerald-200/80 bg-emerald-50/55" },
  ];

  return (
    <div className="min-h-full bg-[#f8faff] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1500px] space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="mt-1 text-2xl font-bold text-slate-950">Admin overview</h1>
            <p className="mt-1 text-sm text-slate-600">Platform activity at a glance.</p>
          </div>
          <div className="flex items-center gap-2"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">{overview ? "Live totals + sample activity" : "Sample data"}</span><div className="inline-flex h-9 items-center gap-2 rounded-md border border-[#d7e1ee] bg-white px-3 text-xs font-medium text-slate-600"><CalendarDays className="h-4 w-4 text-[#607b9f]" /> Last 30 days <ChevronDown className="h-3.5 w-3.5 text-[#607b9f]" /></div></div>
        </div>

        {error && <p className="text-xs text-amber-700" role="status">Live analytics are unavailable; showing sample dashboard data.</p>}

        <section aria-label="Platform totals" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map(({ label, value, trend, context, icon: Icon, tone, surface }) => (
            <div key={label} className={`flex min-h-[88px] items-center gap-3 rounded-lg border px-4 py-3 shadow-sm ${surface}`}>
              <span className="flex h-full shrink-0 items-center border-r border-slate-300/70 pr-3">
                <span className={`grid h-10 w-10 place-items-center rounded-md ${tone}`}><Icon className="h-5 w-5" /></span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-slate-500">{label}</span>
                <span className="mt-1 block text-2xl font-bold leading-none text-slate-950">{value === null ? "—" : value.toLocaleString()}</span>
                <span className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 border-t border-slate-300/60 pt-2 text-[11px] leading-none">
                  <span className={isSampleMode ? "font-semibold text-emerald-700" : "font-medium text-slate-500"}>{isSampleMode ? `↑ ${trend}` : label === "Completion" ? "Completion not tracked" : "Current platform total"}</span>
                  {isSampleMode && <span className="text-slate-500">{context}</span>}
                </span>
              </span>
            </div>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.85fr)]">
          <div className="rounded-md border border-[#dbe4ef] bg-white p-4 sm:p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div><h2 className="text-base font-semibold text-slate-950">Learning activity</h2><p className="mt-1 text-xs text-slate-500">Sample course interactions across the last 30 days.</p></div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#607b9f]"><span className="h-2 w-2 rounded-full bg-[#373dbb]" />Enrollments</span>
            </div>
            <div className="h-[220px] w-full">
              <svg viewBox="0 0 600 180" role="img" aria-label="Daily enrollment activity chart" className="h-full w-full overflow-visible">
                {[30, 48, 67, 86, 104, 123, 142].map((y) => <line key={y} x1="42" x2="568" y1={y} y2={y} stroke="#e5ebf3" strokeWidth="1" />)}
                {[0, 1, 2, 3, 4, 5, 6].map((tick) => <text key={tick} x="32" y={146 - tick * 18.67} textAnchor="end" className="fill-slate-400" fontSize="10">{Math.round((maxEnrollments * tick) / 6).toLocaleString()}</text>)}
                {chartPoints.length > 1 && <>
                  <polygon points={`42,142 ${pointString} 568,142`} fill="#373dbb" opacity="0.07" />
                  <polyline points={pointString} fill="none" stroke="#373dbb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  {chartPoints.map((point, index) => <circle key={point.date} cx={point.x} cy={point.y} r={index === chartPoints.length - 1 ? 4 : 2.5} fill={index === chartPoints.length - 1 ? "#f59e0b" : "#373dbb"} stroke="white" strokeWidth="1.5" />)}
                </>}
                {chartPoints.filter((_, index) => index === 0 || index === chartPoints.length - 1 || index % 3 === 0).map((point) => <text key={`label-${point.date}`} x={point.x} y="166" textAnchor="middle" className="fill-slate-400" fontSize="10">{new Date(`${point.date.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</text>)}
              </svg>
            </div>
          </div>

          <div id="admin-actions" className="rounded-md border border-[#dbe4ef] bg-white p-4 sm:p-5">
            <div className="mb-3"><h2 className="text-base font-semibold text-slate-950">Needs attention</h2><p className="mt-1 text-xs text-slate-500">Items that may need a follow-up.</p></div>
            <div className="divide-y divide-[#e7edf4]">
              <button type="button" onClick={onOpenCourses} className="flex w-full items-center gap-3 py-3 text-left hover:bg-slate-50">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-amber-50 text-amber-700"><TriangleAlert className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-900">Course reviews pending</span><span className="block text-xs text-slate-500">{isSampleMode ? "Courses awaiting approval" : dashboard.summary.reviewsPending === null ? "Review queue is not tracked" : "Courses awaiting approval"}</span></span>
                <span className="text-sm font-semibold text-slate-700">{dashboard.summary.reviewsPending ?? "—"}</span>{dashboard.summary.reviewsPending !== null && <ArrowUpRight className="h-4 w-4 text-[#607b9f]" />}
              </button>
              <button type="button" onClick={onOpenTeachers} className="flex w-full items-center gap-3 py-3 text-left hover:bg-slate-50">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-blue-50 text-blue-700"><Users className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-900">Teacher verifications</span><span className="block text-xs text-slate-500">New teacher accounts to verify</span></span>
                <span className="text-sm font-semibold text-slate-700">{dashboard.summary.teacherVerifications}</span><ArrowUpRight className="h-4 w-4 text-[#607b9f]" />
              </button>
              <div className="flex items-center gap-3 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[#eaf0fb] text-[#607b9f]"><Globe className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-900">Institution requests</span><span className="block text-xs text-slate-500">{isSampleMode ? "New institution registrations" : dashboard.summary.institutionRequests === null ? "Institution requests are not tracked" : "New institution registrations"}</span></span>
                <span className="text-right text-xs font-semibold leading-5 text-slate-600">{dashboard.summary.institutionRequests ?? "—"}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
        <div className="overflow-hidden rounded-md border border-[#dbe4ef] bg-white">
          <div className="flex items-center justify-between border-b border-[#e7edf4] px-4 py-4 sm:px-5"><div><h2 className="text-base font-semibold text-slate-950">Recent activity</h2><p className="mt-1 text-xs text-slate-500">Sample platform events.</p></div><span className="text-xs font-medium text-[#607b9f]">{recentActivity.length} sample</span></div>
          <div className="hidden grid-cols-[minmax(0,1.1fr)_minmax(0,1.5fr)_minmax(130px,0.8fr)_auto] gap-3 bg-[#eef3fa] px-4 py-2 text-xs font-semibold text-[#526b8b] sm:grid sm:px-5"><span>Person</span><span>Activity</span><span>Date</span><span>Status</span></div>
          {recentActivity.length ? <div className="divide-y divide-[#e7edf4]">
            {recentActivity.map((item, index) => <div key={`${item.name}-${item.happenedAt}-${index}`} className="grid grid-cols-1 items-center gap-2 px-4 py-3 text-sm sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1.5fr)_minmax(130px,0.8fr)_auto] sm:gap-3 sm:px-5">
              <span className="flex min-w-0 items-center gap-2.5"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#e1e9fb] text-[11px] font-semibold text-[#373dbb]">{item.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><span className="min-w-0"><span className="block truncate font-semibold text-slate-800">{item.name}</span><span className="block truncate text-[11px] text-slate-500">{item.role}</span></span></span>
              <span className="flex min-w-0 items-center gap-2 text-slate-700"><Activity className="hidden h-4 w-4 shrink-0 text-[#607b9f] sm:block" /><span className="truncate">{item.activity}</span></span>
              <span className="text-xs text-slate-500">{item.happenedAt ? new Date(item.happenedAt).toLocaleString() : "—"}</span>
              <span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.status === "Pending" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>{item.status}</span>
            </div>)}
          </div> : <div className="px-5 py-8 text-center text-sm text-slate-500">No activity recorded yet.</div>}
        </div>
        <div className="rounded-md border border-[#dbe4ef] bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div><h2 className="text-base font-semibold text-slate-950">Enrollment activity</h2><p className="mt-1 text-xs text-slate-500">Daily course enrollments for the last 30 days.</p></div>
            <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700">Sample</span>
          </div>
          <div className="h-[260px] w-full">
            <svg viewBox="0 0 600 180" role="img" aria-label="Daily course enrollment chart" className="h-full w-full overflow-visible">
              {[30, 67, 104, 142].map((y) => <line key={y} x1="42" x2="568" y1={y} y2={y} stroke="#e5ebf3" strokeWidth="1" />)}
              {[0, 1, 2, 3].map((tick) => <text key={tick} x="32" y={146 - tick * 37} textAnchor="end" className="fill-slate-400" fontSize="10">{Math.round((maxDailyEnrollments * tick) / 3)}</text>)}
              {enrollmentActivity.map((point, index) => {
                const slotWidth = 526 / enrollmentActivity.length;
                const barHeight = (point.enrollments / maxDailyEnrollments) * 110;
                return <rect key={`bar-${point.date}`} x={42 + index * slotWidth + slotWidth * 0.2} y={142 - barHeight} width={slotWidth * 0.62} height={barHeight} rx="2" fill={index === enrollmentActivity.length - 1 ? "#373dbb" : "#8ba0bf"} opacity={index === enrollmentActivity.length - 1 ? 1 : 0.75} />;
              })}
              {enrollmentActivity.filter((_, index) => index === 0 || index === enrollmentActivity.length - 1 || index % 5 === 0).map((point) => <text key={`enrollment-label-${point.date}`} x={42 + (enrollmentActivity.indexOf(point) / Math.max(1, enrollmentActivity.length - 1)) * 526} y="166" textAnchor="middle" className="fill-slate-400" fontSize="10">{new Date(`${point.date.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</text>)}
            </svg>
          </div>
        </div>
        </section>
      </div>
    </div>
  );
}

function AdminCourses({ courses, lessons, onCreateCourse }: { courses: CourseOption[]; lessons: LessonMeta[]; onCreateCourse: () => void }) {
  const [search, setSearch] = useState("");
  const filteredCourses = courses.filter((course) => [course.name, course.description, course.course_category, course.subject].some((value) => String(value ?? "").toLowerCase().includes(search.trim().toLowerCase())));
  const lessonCounts = courses.map((course) => lessons.filter((lesson) => lesson.category_id === course.id).length);
  const totalLessons = lessonCounts.reduce((total, count) => total + count, 0);
  const coursesWithLessons = lessonCounts.filter((count) => count > 0).length;
  const maxLessons = Math.max(1, ...lessonCounts);

  return <div className="min-h-full bg-[#f8faff] p-4 sm:p-6 lg:p-7">
    <div className="mx-auto max-w-[1500px] space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#607b9f]"><BookOpen className="h-4 w-4" />Administration / Catalog management</div>
          <h1 className="mt-1 text-2xl font-bold text-slate-950">Courses</h1>
          <p className="mt-1 text-sm text-slate-600">Review the catalog, curriculum coverage, and course details.</p>
        </div>
        <button type="button" onClick={onCreateCourse} className="inline-flex h-10 items-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white transition hover:bg-[#2e34a8]"><Plus className="h-4 w-4" />Add course</button>
      </div>

      <section className="grid gap-3 sm:grid-cols-3" aria-label="Course catalog summary">
        {[
          { label: "Total courses", value: courses.length, detail: "In the catalog", icon: LibraryBig, tone: "bg-indigo-100/80 text-indigo-700", surface: "border-indigo-200/80 bg-indigo-50/55" },
          { label: "With lessons", value: coursesWithLessons, detail: `${courses.length ? Math.round((coursesWithLessons / courses.length) * 100) : 0}% of catalog`, icon: BookOpenCheck, tone: "bg-emerald-100/80 text-emerald-700", surface: "border-emerald-200/80 bg-emerald-50/55" },
          { label: "Total lessons", value: totalLessons, detail: "Across all courses", icon: FileText, tone: "bg-sky-100/80 text-sky-700", surface: "border-sky-200/80 bg-sky-50/55" },
        ].map(({ label, value, detail, icon: Icon, tone, surface }) => (
          <div key={label} className={`flex items-stretch gap-3 rounded-lg border p-4 shadow-sm ${surface}`}>
            <span className="flex shrink-0 items-center border-r border-slate-300/70 pr-3"><span className={`grid h-10 w-10 place-items-center rounded-md ${tone}`}><Icon className="h-5 w-5" /></span></span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-bold leading-none text-slate-950">{value.toLocaleString()}</p>
              <p className="mt-2 border-t border-slate-300/60 pt-2 text-[11px] text-slate-500">{detail}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#dbe4ef] bg-white p-3">
        <label className="relative min-w-0 flex-1 basis-64"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#607b9f]" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search courses, subjects, or domains" aria-label="Search courses" className="h-10 w-full rounded-md border border-[#d7e1ee] bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" /></label>
        <span className="inline-flex items-center gap-2 px-2 text-xs font-medium text-slate-500"><Activity className="h-4 w-4" />{filteredCourses.length} courses</span>
      </div>

      {filteredCourses.length ? <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Course catalog">
        {filteredCourses.map((course) => {
          const lessonCount = lessons.filter((lesson) => lesson.category_id === course.id).length;
          const metadata = courseMeta[course.id];
          const image = metadata?.logo ?? "/CourseSideBarlogos/python-introduction.svg";
          const title = metadata?.title ?? course.name.replaceAll("_", " ");
          const coverTone = /math/i.test(course.id) ? "#e8ebff" : /python|programming/i.test(course.id) ? "#071827" : "#e6f2ee";
          return <article key={course.id} className="group flex min-h-[270px] min-w-0 flex-col overflow-hidden rounded-lg border border-[#cbd5e1] bg-white p-2 transition-shadow hover:shadow-md">
            <div className="relative h-[104px] w-full shrink-0 overflow-hidden rounded-md" style={{ backgroundColor: coverTone }}>
              <NextImage src={image} alt={`${title} course cover`} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px" className="object-contain transition-transform duration-300 group-hover:scale-[1.02]" />
            </div>
            <div className="flex min-h-[146px] flex-1 flex-col px-2 pb-1 pt-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#373dbb]">{course.course_category || "Course"}</p>
              <h2 className="mt-1 line-clamp-2 min-h-8 text-[13px] font-semibold leading-[1.2] text-[#1e293b]">{title}</h2>
              <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-[#64748b]">{course.description || "Course description has not been added."}</p>
              <div className="mt-2"><div className="mb-1 flex items-center justify-between gap-2 text-[10px] text-[#69798e]"><span>{course.subject || "General"}</span><span>{lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}</span></div><div className="h-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={`${title} curriculum coverage compared to catalog`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((lessonCount / maxLessons) * 100)}><div className="h-full rounded-full bg-[#607b9f]" style={{ width: `${Math.max(lessonCount ? 8 : 0, (lessonCount / maxLessons) * 100)}%` }} /></div></div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1 border-t border-[#edf0f4] pt-2 text-[10px] text-[#69798e]"><span>{lessonCount ? "Curriculum started" : "No lessons yet"}</span><Link href={`/courses/${course.slug}`} className="font-medium text-[#373dbb] hover:underline">Preview course <ArrowUpRight className="inline h-3 w-3" /></Link></div>
            </div>
          </article>;
        })}
      </section> : <div className="rounded-md border border-dashed border-[#cbd6e5] bg-white px-5 py-12 text-center"><span className="mx-auto grid h-10 w-10 place-items-center rounded-md bg-[#eaf0fb] text-[#607b9f]"><Search className="h-5 w-5" /></span><h2 className="mt-3 text-sm font-semibold text-slate-900">No courses found</h2><p className="mt-1 text-xs text-slate-500">Try another title, subject, or domain.</p></div>}
    </div>
  </div>;
}

const tools: {
  type: BlockType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { type: "heading", label: "Heading", icon: Heading2 },
  { type: "paragraph", label: "Paragraph", icon: FileText },
  { type: "note", label: "Note", icon: Lightbulb },
  { type: "tip", label: "Tip", icon: Sparkles },
  { type: "code", label: "CodeBlock", icon: Code2 },
  { type: "table", label: "MDXTable", icon: Table2 },
  { type: "quiz", label: "QuizCard", icon: ListChecks },
  { type: "quote", label: "Quote", icon: Quote },
  { type: "divider", label: "Divider", icon: Minus },
  { type: "image", label: "Image", icon: ImageIcon },
];

const defaultArticleCategories = [
  "Data Structure",
  "Networking",
  "RDBMS",
  "Operating System",
  "Java",
  "iOS",
  "HTML",
  "CSS",
  "Android",
  "Python",
];

const socialChannelOptions = [
  { name: "Facebook", icon: Facebook, color: "text-[#1877f2]" },
  { name: "Twitter", icon: Twitter, color: "text-[#1da1f2]" },
  { name: "Instagram", icon: Instagram, color: "text-[#e1306c]" },
  { name: "Website", icon: Globe, color: "text-[#264f4a]" },
  { name: "YouTube", icon: Youtube, color: "text-[#ff0000]" },
];

const tableRows = [
  "Variable | A symbol that represents a value, such as x or y.",
  "Constant | A fixed number, such as 4, 12, or -3.",
  "Expression | A mathematical phrase, such as 2x + 5.",
].join("\n");

const starterBlocks: LessonBlock[] = [
  { id: "paragraph-1", type: "paragraph", text: "Write the lesson introduction here." },
  { id: "tip-1", type: "tip", text: "Add a useful learning tip for the student." },
];

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function courseCategoryOf(course?: CourseOption | CourseDraft) {
  const explicit = "course_category" in (course ?? {}) ? (course as CourseOption).course_category : (course as CourseDraft | undefined)?.courseCategory;
  if (explicit?.trim()) return explicit.trim();

  const label = `${course?.id ?? ""} ${course?.name ?? ""}`.toLowerCase();
  if (label.includes("python") || label.includes("programming") || label.includes("cloud")) return "Technology";
  if (label.includes("math")) return "Education";
  return "General";
}

function courseSubjectOf(course?: CourseOption | CourseDraft) {
  const explicit = course?.subject;
  if (explicit?.trim()) return explicit.trim();

  const label = `${course?.id ?? ""} ${course?.name ?? ""}`.toLowerCase();
  if (label.includes("python") || label.includes("programming")) return "Programming";
  if (label.includes("cloud")) return "Cloud Computing";
  if (label.includes("math")) return "Mathematics";
  return course?.name?.trim() || "General Subject";
}

function createBlock(type: BlockType): LessonBlock {
  const id = `${type}-${Date.now()}-${Math.round(Math.random() * 1000)}`;
  if (type === "heading") return { id, type, level: "2", text: "New Section" };
  if (type === "paragraph") return { id, type, text: "Write paragraph text here." };
  if (type === "note") return { id, type, text: "Important note for students." };
  if (type === "tip") return { id, type, text: "Helpful tip for this lesson." };
  if (type === "code") return { id, type, code: "print('Hello, world!')" };
  if (type === "table") return { id, type, rows: tableRows };
  if (type === "quiz") {
    return {
      id,
      type,
      title: "Lesson Check",
      difficulty: "Easy",
      duration: "8-12 min",
      passScore: "70",
      questions: "0",
      quizItems: [],
      text: "Check your understanding of this lesson.",
      topics: "Core idea\nPractice",
      learning: "Understand the concept\nApply the concept",
      audience: "Students learning this article",
    };
  }
  if (type === "quote") return { id, type, text: "A useful quote or key idea." };
  if (type === "image") return { id, type, url: "/images/course-default.jpg", alt: "Lesson image" };
  return { id, type };
}

function escapeTemplate(value = "") {
  return value.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
}

function escapeAttr(value = "") {
  return value.replace(/"/g, '\\"');
}

function lines(value = "") {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

function authorDisplayName(author: ArticleAuthor) {
  return [author.title, author.first_name, author.second_name, author.third_name].filter(Boolean).join(" ").trim();
}

function getCategoryIcon(value = "") {
  const label = value.toLowerCase();
  if (label.includes("html") || label.includes("css") || label.includes("ios") || label.includes("android") || label.includes("java")) return "Code";
  if (label.includes("operating")) return "Operating";
  if (label.includes("data structure")) return "Structure";
  if (label.includes("python") || label.includes("program")) return "Code";
  if (label.includes("data") || label.includes("sql")) return "Database";
  if (label.includes("network")) return "Network";
  if (label.includes("math")) return "Calculator";
  if (label.includes("ai") || label.includes("brain")) return "Brain";
  if (label.includes("cloud")) return "Cloud";
  if (label.includes("design")) return "Design";
  return "Book";
}

function CategoryIcon({ icon, className = "h-4 w-4" }: { icon?: string; className?: string }) {
  const icons: Record<string, React.ComponentType<{ className?: string }>> = {
    Book: BookOpen,
    Brain,
    Calculator: ListChecks,
    Cloud: Cpu,
    Code: Code2,
    Database,
    Design: Palette,
    Network,
    Operating: Cpu,
    Structure: ListChecks,
  };
  const Icon = icons[icon || "Book"] ?? BookOpen;
  return <Icon className={className} />;
}

function abbreviateCourseName(value = "") {
  const words = value.replace(/[_-]+/g, " ").split(/\s+/).map((word) => word.replace(/[^a-z0-9]/gi, "")).filter(Boolean);
  const joined = words.join(" ").toLowerCase();
  if (joined.includes("math")) return "MTH";
  if (joined.includes("database")) return "DBS";
  if (joined.includes("network")) return "NET";
  if (joined.includes("technology")) return "TCH";
  if (joined.includes("program")) return "PRG";
  if (words.length > 1) return words.map((word) => word[0]).join("").slice(0, 4).toUpperCase();

  const word = words[0] ?? "Course";
  const consonants = word.replace(/[aeiou]/gi, "");
  return (consonants + word).slice(0, 3).toUpperCase();
}

function createTitleBlock(title = "New Article"): LessonBlock {
  return {
    id: `title-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    type: "heading",
    level: "1",
    align: "center",
    text: title,
  };
}

function starterArticleBlocks(title = "New Article") {
  return [createTitleBlock(title), ...starterBlocks];
}

function titleFromBlocks(blocks: LessonBlock[], fallback = "New Article") {
  const heading = blocks.find((block) => block.type === "heading" && block.level === "1") ?? blocks.find((block) => block.type === "heading");
  return heading?.text?.trim() || fallback;
}

function ensureTitleBlock(blocks: LessonBlock[], title = "New Article") {
  const firstBlock = blocks[0];
  if (firstBlock?.type === "heading" && firstBlock.level === "1") {
    return [{ ...firstBlock, align: firstBlock.align ?? "center" }, ...blocks.slice(1)];
  }
  return [createTitleBlock(title), ...blocks];
}

function nextArticleId(courseName: string, rows: LessonMeta[]) {
  const prefix = abbreviateCourseName(courseName);
  const pattern = new RegExp(`^${prefix}_ARTCL_(\\d+)$`, "i");
  const highest = rows.reduce((max, row) => {
    const match = row.id.match(pattern);
    return match ? Math.max(max, Number(match[1]) || 0) : max;
  }, 0);
  let next = highest + 1;
  let candidate = `${prefix}_ARTCL_${next}`;
  while (rows.some((row) => row.id.toLowerCase() === candidate.toLowerCase())) {
    next += 1;
    candidate = `${prefix}_ARTCL_${next}`;
  }
  return candidate;
}

function parseTableRows(value = "") {
  if (!value.trim()) return [{ operator: "", description: "" }];

  return value.split("\n").map((line) => {
    const [operator = "", ...descriptionParts] = line.split("|");
    return {
      operator,
      description: descriptionParts.join("|"),
    };
  });
}

function stringifyTableRows(rows: { operator: string; description: string }[]) {
  return rows.map((row) => `${row.operator}|${row.description}`).join("\n");
}

function cleanMdxText(value = "") {
  return value.trim().replace(/^\{\s*`|`\s*\}$/g, "").trim();
}

function blockId(type: BlockType, index: number) {
  return `${type}-loaded-${index}`;
}

function parseLoadedMdx(mdx: string): LessonBlock[] {
  const withoutFrontmatter = mdx.replace(/^---[\s\S]*?---\s*/, "");
  const body = withoutFrontmatter
    .split("\n")
    .filter((line) => !line.trim().startsWith("import "))
    .join("\n");
  const blocks: { index: number; block: LessonBlock }[] = [];
  let order = 0;

  function collect(pattern: RegExp, type: BlockType, map: (match: RegExpExecArray, id: string) => LessonBlock) {
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(body))) {
      blocks.push({ index: match.index, block: map(match, blockId(type, order++)) });
    }
  }

  collect(/<Heading\s+level=\{(\d+)\}([^>]*)>([\s\S]*?)<\/Heading>/g, "heading", (match, id) => ({
    id,
    type: "heading",
    level: match[1],
    align: (match[2].match(/align="(left|center|right)"/)?.[1] as LessonBlock["align"]) ?? undefined,
    text: cleanMdxText(match[3]),
  }));
  collect(/<Para>([\s\S]*?)<\/Para>/g, "paragraph", (match, id) => ({ id, type: "paragraph", text: cleanMdxText(match[1]) }));
  collect(/<Note>([\s\S]*?)<\/Note>/g, "note", (match, id) => ({ id, type: "note", text: cleanMdxText(match[1]) }));
  collect(/<Tip>([\s\S]*?)<\/Tip>/g, "tip", (match, id) => ({ id, type: "tip", text: cleanMdxText(match[1]) }));
  collect(/<CodeBlock\s+code=\{`([\s\S]*?)`\}\s*\/>/g, "code", (match, id) => ({ id, type: "code", code: match[1].trim() }));
  collect(/<CodeBlock(?:\s+language="[^"]+")?>\s*\{`([\s\S]*?)`\}\s*<\/CodeBlock>/g, "code", (match, id) => ({ id, type: "code", code: match[1].trim() }));
  collect(/<MDXTable[\s\S]*?rows=\{\[([\s\S]*?)\]\}[\s\S]*?\/>/g, "table", (match, id) => {
    const rows = Array.from(match[1].matchAll(/operator:\s*["']([^"']*)["']\s*,\s*description:\s*["']([^"']*)["']/g))
      .map((row) => `${row[1]} | ${row[2]}`)
      .join("\n");
    return { id, type: "table", rows: rows || tableRows };
  });
  collect(/^>\s?(.+(?:\n>\s?.+)*)/gm, "quote", (match, id) => ({
    id,
    type: "quote",
    text: match[1].split("\n").map((line) => line.replace(/^>\s?/, "")).join("\n").trim(),
  }));
  collect(/^---$/gm, "divider", (_match, id) => ({ id, type: "divider" }));
  collect(/<QuizCard\b([\s\S]*?)\/>/g, "quiz", (match, id) => {
    const source = match[1];
    const readString = (key: string, fallback = "") => {
      const value = source.match(new RegExp(`${key}:\\s*"((?:\\\\.|[^"])*)"`))?.[1];
      return value?.replace(/\\"/g, '"').replace(/\\\\/g, "\\") ?? fallback;
    };
    const readNumber = (key: string, fallback: number) => Number(source.match(new RegExp(`${key}:\\s*(\\d+)`))?.[1] ?? fallback);
    const encodedQuestions = source.match(/questionItemsData="([^"]*)"/)?.[1];
    const encodedAssessmentId = source.match(/assessmentId="([^"]*)"/)?.[1];
    let assessmentId: string | undefined;
    try {
      if (encodedAssessmentId !== undefined) assessmentId = decodeURIComponent(encodedAssessmentId);
    } catch {
      assessmentId = undefined;
    }
    let quizItems: LessonQuizQuestion[] | undefined;
    if (encodedQuestions !== undefined) {
      try {
        const decoded: unknown = JSON.parse(decodeURIComponent(encodedQuestions));
        if (Array.isArray(decoded)) {
          quizItems = decoded.filter((item): item is LessonQuizQuestion =>
            Boolean(item && typeof item.question === "string" && Array.isArray(item.options) && item.options.every((option: unknown) => typeof option === "string") && Array.isArray(item.correct) && item.correct.every((answer: unknown) => typeof answer === "number" && Number.isInteger(answer) && answer >= 0 && answer < item.options.length)),
          );
        }
      } catch {
        quizItems = [];
      }
    }
    const readLines = (key: string) => {
      const value = source.match(new RegExp(`${key}:\\s*(\\[[^\\]]*\\])`))?.[1];
      try {
        return Array.isArray(JSON.parse(value ?? "[]")) ? (JSON.parse(value ?? "[]") as string[]).join("\n") : "";
      } catch {
        return "";
      }
    };
    const difficulty = readString("difficulty", "Easy");
    return {
      id: assessmentId || id,
      type: "quiz",
      title: readString("title", "Lesson Check"),
      difficulty: difficulty === "Hard" || difficulty === "Medium" ? difficulty : "Easy",
      duration: readString("duration", "8-12 min"),
      passScore: String(readNumber("passScore", 70)),
      questions: String(readNumber("questions", quizItems?.length ?? 0)),
      text: readString("description"),
      topics: readLines("topics"),
      learning: readLines("learning"),
      audience: readString("audience", "Students"),
      quizItems,
    };
  });

  return blocks.sort((a, b) => a.index - b.index).map((entry) => entry.block);
}

function blockToMdx(block: LessonBlock) {
  if (block.type === "heading") {
    const align = block.align ? ` align="${block.align}"` : "";
    return `<Heading level={${Number(block.level) || 2}}${align}>${block.text || "New Section"}</Heading>`;
  }
  if (block.type === "paragraph") return `<Para>\n${block.text || ""}\n</Para>`;
  if (block.type === "note") return `<Note>\n${block.text || ""}\n</Note>`;
  if (block.type === "tip") return `<Tip>\n${block.text || ""}\n</Tip>`;
  if (block.type === "code") return `<CodeBlock code={\`${escapeTemplate(block.code)}\`} />`;
  if (block.type === "quote") return `> ${block.text || ""}`;
  if (block.type === "divider") return "---";
  if (block.type === "image") return `![${block.alt || "Lesson image"}](${block.url || ""})`;
  if (block.type === "table") {
    const rows = lines(block.rows).map((line, index) => {
      const [operator = "", description = ""] = line.split("|").map((item) => item.trim());
      return `    { srNo: ${index + 1}, operator: "${escapeAttr(operator)}", description: "${escapeAttr(description)}" }`;
    });
    return `<MDXTable\n  rows={[\n${rows.join(",\n")}\n  ]}\n/>`;
  }

  const topics = JSON.stringify(lines(block.topics));
  const learning = JSON.stringify(lines(block.learning));
  const questionItemsData = block.quizItems === undefined ? "" : `\n  questionItemsData="${encodeURIComponent(JSON.stringify(block.quizItems))}"`;
  const assessmentId = `\n  assessmentId="${encodeURIComponent(block.id)}"`;
  const questionCount = block.quizItems?.length ?? (Number(block.questions) || 10);
  const passScore = Math.min(100, Math.max(0, Number(block.passScore) || 70));
  return `<QuizCard\n  quiz={{\n    title: ${JSON.stringify(block.title || "Lesson Check")},\n    difficulty: ${JSON.stringify(block.difficulty || "Easy")},\n    duration: ${JSON.stringify(block.duration || "8-12 min")},\n    passScore: ${passScore},\n    questions: ${questionCount},\n    description: ${JSON.stringify(block.text || "")},\n    topics: ${topics},\n    learning: ${learning},\n    audience: ${JSON.stringify(block.audience || "Students")}\n  }}${questionItemsData}${assessmentId}\n/>`;
}

function buildMdx(article: ArticleDraft, blocks: LessonBlock[]) {
  const imports = [
    'import Heading from "@/components/heading";',
    'import Para from "@/components/Para";',
    'import { Note } from "@/components/Note";',
    'import { Tip } from "@/components/Tip";',
    'import { CodeBlock } from "@/components/CodeBlock";',
    'import MDXTable from "@/components/MDXTable";',
    'import QuizCard from "@/components/QuizCard";',
  ].join("\n");

  return `${imports}\n\n${blocks.map(blockToMdx).join("\n\n")}\n`;
}

export default function LessonBuilderClient({ initialCourses, initialLessons, initialWorkspace = "home", initialRole, workspaceContent }: LessonBuilderClientProps) {
  const { data: session } = useSession();
  const firstCourse = initialCourses[0];
  const [course, setCourse] = useState<CourseDraft>({
    id: firstCourse?.id ?? "newcourse",
    name: firstCourse?.name ?? "New Course",
    slug: firstCourse?.slug ?? "new-course",
    description: firstCourse?.description ?? "Course description.",
    folder: firstCourse?.id ?? "newcourse",
    courseCategory: courseCategoryOf(firstCourse),
    subject: courseSubjectOf(firstCourse),
    domainId: "",
    fieldId: "",
    subtitle: "Course Articles",
    logo: "/CourseSideBarlogos/python-introduction.svg",
  });
  const [article, setArticle] = useState<ArticleDraft>(() => ({
    id: "new-article",
    title: "New Article",
    slug: "new-article",
    category: "Python",
    authors: "Sarmad Team",
    content: "Short article summary for lessons.json.",
    order: "1",
    group: "Basics",
  }));
  const [blocks, setBlocks] = useState<LessonBlock[]>(() => starterArticleBlocks("New Article"));
  const [selectedId, setSelectedId] = useState(blocks[0].id);
  const [lessonList, setLessonList] = useState<LessonMeta[]>(initialLessons);
  const [lessonDrafts, setLessonDrafts] = useState<LessonDraftRecord[]>([]);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [overwrite, setOverwrite] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingArticle, setLoadingArticle] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [selectedDraftId, setSelectedDraftId] = useState("");
  const [courseSaving, setCourseSaving] = useState(false);
  const [courseError, setCourseError] = useState("");
  const [result, setResult] = useState<CreateResult | null>(null);
  const [activeSection, setActiveSection] = useState<"course" | "subject" | "courseList" | "article" | "editor">("course");
  const [adminWorkspace, setAdminWorkspace] = useState<AdminWorkspace>(initialWorkspace);
  const [, setContentOpen] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [blogsOpen, setBlogsOpen] = useState(initialWorkspace === "blog" || initialWorkspace === "blog-sites" || initialWorkspace === "blog-feedback");
  const [sidebarOpen, setSidebarOpen] = useState(initialWorkspace !== "courses" || session?.user?.role === "teacher");
  const [courseReady, setCourseReady] = useState(Boolean(firstCourse));
  const [courseList, setCourseList] = useState<CourseOption[]>(initialCourses);
  const [selectedCourseCategory, setSelectedCourseCategory] = useState(courseCategoryOf(firstCourse));
  const [selectedSubject, setSelectedSubject] = useState(courseSubjectOf(firstCourse));
  const [selectedDomainId, setSelectedDomainId] = useState("");
  const [selectedFieldId, setSelectedFieldId] = useState("");
  const [contentDomains, setContentDomains] = useState<ContentDomain[]>([]);
  const [contentFields, setContentFields] = useState<ContentField[]>([]);
  const [articleCategories, setArticleCategories] = useState<ArticleCategory[]>([]);
  const [articleAuthors, setArticleAuthors] = useState<ArticleAuthor[]>([]);
  const [taxonomyLoading, setTaxonomyLoading] = useState(false);
  const [taxonomyError, setTaxonomyError] = useState("");
  const [domainModalOpen, setDomainModalOpen] = useState(false);
  const [fieldModalOpen, setFieldModalOpen] = useState(false);
  const [articleCategoryModalOpen, setArticleCategoryModalOpen] = useState(false);
  const [articleAuthorModalOpen, setArticleAuthorModalOpen] = useState(false);
  const [articleCategoryDropdownOpen, setArticleCategoryDropdownOpen] = useState(false);
  const [articleCategorySearch, setArticleCategorySearch] = useState("");
  const [articleAuthorDropdownOpen, setArticleAuthorDropdownOpen] = useState(false);
  const [articleAuthorSearch, setArticleAuthorSearch] = useState("");
  const [domainDraft, setDomainDraft] = useState({ domainName: "", description: "", keywords: "" });
  const [fieldDraft, setFieldDraft] = useState({ fieldName: "", description: "" });
  const [articleCategoryDraft, setArticleCategoryDraft] = useState({ categoryName: "", icon: "Book" });
  const [articleAuthorDraft, setArticleAuthorDraft] = useState({
    firstName: "",
    secondName: "",
    thirdName: "",
    title: "",
    expertise: [] as string[],
    expertiseInput: "",
    socialLinks: [] as { channel: string; url: string }[],
    socialChannel: "Facebook",
    socialUrl: "",
  });
  const [draggedTool, setDraggedTool] = useState<BlockType | null>(null);
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [loadedFilePath, setLoadedFilePath] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<"lesson" | "design">("design");
  const { collapsed: teacherSidebarCollapsed, toggle: toggleTeacherSidebar, setCollapsed: setTeacherSidebarCollapsed } = useTeacherSidebarCollapsed();
  const teacherChromeExpanded = !teacherSidebarCollapsed;
  const [articleMetadataOpen, setArticleMetadataOpen] = useState(true);
  const [lessonSetupOpen, setLessonSetupOpen] = useState(false);
  const [articleContentOpen, setArticleContentOpen] = useState(true);
  const [accessUsers, setAccessUsers] = useState<AccessUser[]>([]);
  const [accessRoles, setAccessRoles] = useState<AccessRole[]>([]);
  const [accessPermissions, setAccessPermissions] = useState<AccessPermission[]>([]);
  const [accessLoading, setAccessLoading] = useState(false);
  const [accessError, setAccessError] = useState("");
  const [accessModal, setAccessModal] = useState<AccessModal>(null);
  const [accessDraft, setAccessDraft] = useState({ fullname: "", mobile: "", name: "", code: "", type: "page", is_paid: false });
  const [accessSearch, setAccessSearch] = useState("");
  const [adminGlobalSearch, setAdminGlobalSearch] = useState("");
  const [accessPage, setAccessPage] = useState(1);

  useEffect(() => {
    if (initialWorkspace !== "courses") return;
    let active = true;
    fetch("/api/admin/lesson-drafts")
      .then(async (response) => {
        const payload = (await response.json()) as { drafts?: LessonDraftRecord[] };
        if (active && response.ok) setLessonDrafts(payload.drafts ?? []);
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [initialWorkspace]);

  const filePath = loadedFilePath || `${course.folder}/${article.slug}.mdx`;
  const displayRole = session?.user?.role ?? initialRole ?? "admin";
  const isCourseWorkspace = adminWorkspace === "courses" && displayRole === "teacher";
  const editingExistingArticle = isCourseWorkspace && activeSection === "editor" && Boolean(loadedFilePath);
  const displayName = session?.user?.email?.split("@")[0] || "Admin User";
  const isTeacherWorkspace = isCourseWorkspace && displayRole === "teacher";
  const isPlatformAdminWorkspace = !isTeacherWorkspace;
  const visibleArticleTitle = titleFromBlocks(blocks, article.title);
  const mdx = useMemo(() => buildMdx({ ...article, title: visibleArticleTitle }, ensureTitleBlock(blocks, visibleArticleTitle)), [article, blocks, visibleArticleTitle]);
  const fallbackDomainRows = useMemo(() => {
    return Array.from(new Set(courseList.map((item) => courseCategoryOf(item)))).sort((a, b) => a.localeCompare(b));
  }, [courseList]);
  const domainRows = useMemo(() => {
    const savedDomains = contentDomains.map((domain) => ({
        id: String(domain.id),
        name: domain.domain_name,
        description: domain.description ?? "",
        keywords: domain.keywords ?? "",
        source: "db" as const,
    }));

    const fallbackDomains = fallbackDomainRows
      .filter((name) => !savedDomains.some((domain) => domain.name.toLowerCase() === name.toLowerCase()))
      .map((name) => ({
      id: "",
      name,
      description: "",
      keywords: "",
      source: "fallback" as const,
    }));

    return [...savedDomains, ...fallbackDomains].sort((a, b) => a.name.localeCompare(b.name));
  }, [contentDomains, fallbackDomainRows]);
  const fallbackSubjectRows = useMemo(() => {
    return Array.from(
      new Set(
        courseList
          .filter((item) => courseCategoryOf(item) === selectedCourseCategory)
          .map((item) => courseSubjectOf(item)),
      ),
    ).sort((a, b) => a.localeCompare(b));
  }, [courseList, selectedCourseCategory]);
  const subjectRows = useMemo(() => {
    const dbFields = selectedDomainId
      ? contentFields.filter((field) => String(field.domain_id) === selectedDomainId)
      : [];

    const savedFields = dbFields.map((field) => ({
        id: String(field.id),
        name: field.field_name,
        description: field.description ?? "",
        source: "db" as const,
    }));

    const fallbackFields = fallbackSubjectRows
      .filter((name) => !savedFields.some((field) => field.name.toLowerCase() === name.toLowerCase()))
      .map((name) => ({
      id: "",
      name,
      description: "",
      source: "fallback" as const,
    }));

    return [...savedFields, ...fallbackFields].sort((a, b) => a.name.localeCompare(b.name));
  }, [contentFields, fallbackSubjectRows, selectedDomainId]);
  const courseRows = useMemo(() => {
    const hasDraft = courseList.some((item) => item.id === course.id);
    const rows = hasDraft || !courseReady
      ? courseList
      : [{ id: course.id, name: course.name, slug: course.slug, description: course.description, course_category: course.courseCategory, subject: course.subject }, ...courseList];
    return rows.filter((item) => courseCategoryOf(item) === selectedCourseCategory && courseSubjectOf(item) === selectedSubject);
  }, [course, courseReady, courseList, selectedCourseCategory, selectedSubject]);
  const articleRows = useMemo(() => {
    const publishedRows = lessonList.filter((item) => item.category_id === course.id);
    const courseDrafts = lessonDrafts.filter((draft) => draft.course.id === course.id);
    const draftKeys = new Set(courseDrafts.map((draft) => draft.article.slug));
    const rows: LessonMeta[] = [
      ...publishedRows.filter((item) => !draftKeys.has(item.slug)).map((item) => ({ ...item, status: "published" as const })),
      ...courseDrafts.map((draft) => ({
        id: draft.article.id,
        title: draft.article.title,
        slug: draft.article.slug,
        category_id: draft.course.id,
        content: draft.article.content,
        order: draft.article.order,
        group: draft.article.group,
        status: "draft" as const,
        draftPublished: draft.published,
      })),
    ];
    return rows.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
  }, [course.id, lessonDrafts, lessonList]);
  const savedCurrentArticle = articleRows.some((row) => row.slug === article.slug);
  const hasArticleBody = blocks.some((block) => block.type !== "heading" && Boolean((block.text || block.code || block.rows || "").trim()));
  const builderProgress = activeSection === "course" ? 25 : activeSection === "subject" ? 50 : activeSection === "courseList" ? 65 : activeSection === "article" ? Math.min(90, 75 + Math.min(articleRows.length, 3) * 5) : 75 + (savedCurrentArticle ? 15 : 0) + (savedCurrentArticle && hasArticleBody ? 10 : 0);
  const builderProgressTone = builderProgress >= 100 ? "bg-emerald-600" : builderProgress >= 75 ? "bg-teal-600" : builderProgress >= 50 ? "bg-amber-500" : "bg-[#607b9f]";
  const articleCategoryRows = useMemo(() => {
    const saved = articleCategories.map((item) => ({ name: item.category_name, icon: item.icon }));
    const fixed = defaultArticleCategories
      .filter((name) => !saved.some((item) => item.name.toLowerCase() === name.toLowerCase()))
      .map((name) => ({ name, icon: getCategoryIcon(name) }));
    return [...fixed, ...saved].sort((a, b) => a.name.localeCompare(b.name));
  }, [articleCategories]);
  const filteredArticleCategoryRows = useMemo(() => {
    const term = articleCategorySearch.trim().toLowerCase();
    if (!term) return articleCategoryRows;
    return articleCategoryRows.filter((item) => item.name.toLowerCase().includes(term));
  }, [articleCategoryRows, articleCategorySearch]);
  const filteredArticleAuthorRows = useMemo(() => {
    const term = articleAuthorSearch.trim().toLowerCase();
    if (!term) return articleAuthors;
    return articleAuthors.filter((author) => [authorDisplayName(author), author.expertise?.join(" ")].some((value) => String(value ?? "").toLowerCase().includes(term)));
  }, [articleAuthors, articleAuthorSearch]);
  const accessPageSize = 8;
  const accessTitle = adminWorkspace === "users" ? "Users" : adminWorkspace === "teachers" ? "Teachers" : adminWorkspace === "roles" ? "Roles" : "Permissions";
  const filteredUsers = useMemo(() => {
    const term = accessSearch.toLowerCase().trim();
    return accessUsers.filter((item) => [item.fullname, item.email, item.mobile, item.role].some((value) => String(value ?? "").toLowerCase().includes(term)));
  }, [accessSearch, accessUsers]);
  const filteredTeachers = useMemo(
    () => filteredUsers.filter((item) => /teacher|instructor/i.test(item.role ?? "")),
    [filteredUsers],
  );
  const filteredRoles = useMemo(() => {
    const term = accessSearch.toLowerCase().trim();
    return accessRoles.filter((item) => [item.name, item.id].some((value) => String(value).toLowerCase().includes(term)));
  }, [accessRoles, accessSearch]);
  const filteredPermissions = useMemo(() => {
    const term = accessSearch.toLowerCase().trim();
    return accessPermissions.filter((item) => [item.code, item.type, item.id, item.is_paid ? "paid" : "free"].some((value) => String(value).toLowerCase().includes(term)));
  }, [accessPermissions, accessSearch]);
  const currentUsers = adminWorkspace === "teachers" ? filteredTeachers : filteredUsers;
  const isUserDirectory = adminWorkspace === "users" || adminWorkspace === "teachers";
  const pagedUsers = currentUsers.slice((accessPage - 1) * accessPageSize, accessPage * accessPageSize);
  const pagedRoles = filteredRoles.slice((accessPage - 1) * accessPageSize, accessPage * accessPageSize);
  const pagedPermissions = filteredPermissions.slice((accessPage - 1) * accessPageSize, accessPage * accessPageSize);
  const accessTotal = adminWorkspace === "users" ? filteredUsers.length : adminWorkspace === "teachers" ? filteredTeachers.length : adminWorkspace === "roles" ? filteredRoles.length : filteredPermissions.length;
  const accessTotalPages = Math.max(1, Math.ceil(accessTotal / accessPageSize));
  const verifiedDirectoryUsers = currentUsers.filter((item) => item.email_verified).length;
  const pendingDirectoryUsers = Math.max(0, currentUsers.length - verifiedDirectoryUsers);
  const directoryVerificationRate = currentUsers.length ? Math.round((verifiedDirectoryUsers / currentUsers.length) * 100) : 0;

  useEffect(() => {
    if (adminWorkspace === "users" || adminWorkspace === "teachers" || adminWorkspace === "roles" || adminWorkspace === "permissions") {
      setAccessPage(1);
      loadAccessData();
    }

    if (adminWorkspace === "courses") {
      loadContentTaxonomy();
    }
  }, [adminWorkspace]);

  useEffect(() => {
    setAccessPage(1);
  }, [accessSearch]);

  useEffect(() => {
    if (accessPage > accessTotalPages) setAccessPage(accessTotalPages);
  }, [accessPage, accessTotalPages]);

  async function loadAccessData() {
    setAccessLoading(true);
    setAccessError("");
    try {
      const response = await fetch("/api/admin/access");
      const payload = (await response.json()) as {
        users?: AccessUser[];
        roles?: AccessRole[];
        permissions?: AccessPermission[];
        error?: string;
      };
      if (!response.ok) {
        setAccessError(payload.error ?? "Failed to load access data.");
        return;
      }
      setAccessUsers(payload.users ?? []);
      setAccessRoles(payload.roles ?? []);
      setAccessPermissions(payload.permissions ?? []);
    } catch (error) {
      setAccessError(error instanceof Error ? error.message : "Failed to load access data.");
    } finally {
      setAccessLoading(false);
    }
  }

  async function loadContentTaxonomy() {
    setTaxonomyLoading(true);
    setTaxonomyError("");
    try {
      const response = await fetch("/api/admin/content-taxonomy");
      const payload = (await response.json()) as {
        domains?: ContentDomain[];
        fields?: ContentField[];
        error?: string;
      };
      if (!response.ok) {
        setTaxonomyError(payload.error ?? "Failed to load domains.");
        return;
      }
      setContentDomains(payload.domains ?? []);
      setContentFields(payload.fields ?? []);
      const articleResponse = await fetch("/api/admin/article-taxonomy");
      const articlePayload = (await articleResponse.json()) as {
        categories?: ArticleCategory[];
        authors?: ArticleAuthor[];
        error?: string;
      };
      if (articleResponse.ok) {
        setArticleCategories(articlePayload.categories ?? []);
        setArticleAuthors(articlePayload.authors ?? []);
      }
    } catch (error) {
      setTaxonomyError(error instanceof Error ? error.message : "Failed to load domains.");
    } finally {
      setTaxonomyLoading(false);
    }
  }

  function openAccessEditor(modal: AccessModal) {
    setAccessModal(modal);
    if (!modal) return;
    if (modal.kind === "user") {
      setAccessDraft({ fullname: modal.item.fullname ?? "", mobile: modal.item.mobile ?? "", name: "", code: "", type: "page", is_paid: false });
    } else if (modal.kind === "role") {
      setAccessDraft({ fullname: "", mobile: "", name: modal.item?.name ?? "", code: "", type: "page", is_paid: false });
    } else {
      setAccessDraft({ fullname: "", mobile: "", name: "", code: modal.item?.code ?? "", type: modal.item?.type ?? "page", is_paid: modal.item?.is_paid ?? false });
    }
  }

  async function saveAccessEditor() {
    if (!accessModal) return;
    setAccessError("");
    const method = accessModal.item ? "PATCH" : "POST";
    const body =
      accessModal.kind === "user"
        ? { kind: "user", id: accessModal.item.id, fullname: accessDraft.fullname, mobile: accessDraft.mobile }
        : accessModal.kind === "role"
          ? { kind: "role", id: accessModal.item?.id, name: accessDraft.name }
          : { kind: "permission", id: accessModal.item?.id, code: accessDraft.code, type: accessDraft.type, is_paid: accessDraft.is_paid };

    try {
      const response = await fetch("/api/admin/access", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        setAccessError(payload.error ?? "Failed to save.");
        return;
      }
      setAccessModal(null);
      await loadAccessData();
    } catch (error) {
      setAccessError(error instanceof Error ? error.message : "Failed to save.");
    }
  }

  function updateCourse<K extends keyof CourseDraft>(field: K, value: CourseDraft[K]) {
    setCourse((current) => ({ ...current, [field]: value }));
  }

  function updateArticle<K extends keyof ArticleDraft>(field: K, value: ArticleDraft[K]) {
    setArticle((current) => ({ ...current, [field]: value }));
    setDraftSaved(false);
    setHasUnsavedChanges(true);
    setResult(null);
  }

  function openWorkspace(workspace: AdminWorkspace) {
    if (workspaceContent) {
      window.location.assign(`/dashboard/admin?workspace=${workspace}`);
      return;
    }
    setAdminWorkspace(workspace);
    setSidebarOpen(isPlatformAdminWorkspace || (!isCourseWorkspace && workspace !== "courses"));
    setAccessSearch("");
    if (workspace === "courses") {
      setAccessOpen(false);
      setActiveSection("course");
    }
  }

  function openTeacherUsers() {
    openWorkspace("teachers");
  }

  function openAdminHome() {
    if (workspaceContent) { window.location.assign("/dashboard/admin"); return; }
    setAdminWorkspace("home");
    setContentOpen(false);
    setAccessOpen(false);
    setUserMenuOpen(false);
    setActiveSection("course");
    setSidebarOpen(true);
  }

  function toggleAccessMenu() {
    setAccessOpen((current) => {
      const next = !current;
      if (next) {
        setContentOpen(false);
        setUserMenuOpen(false);
      }
      return next;
    });
  }

  function openContentMenu() {
    setContentOpen(true);
    setAccessOpen(false);
    setUserMenuOpen(false);
  }

  function openAccessMenu() {
    setAccessOpen(true);
    setUserMenuOpen(false);
  }

  function toggleUserMenu() {
    setUserMenuOpen((current) => {
      const next = !current;
      if (next) {
        setContentOpen(false);
        setAccessOpen(false);
      }
      return next;
    });
  }

  function selectExistingCourse(id: string) {
    const found = courseList.find((item) => item.id === id);
    if (!found) return;
    const category = courseCategoryOf(found);
    const subject = courseSubjectOf(found);
    const matchingDomain = contentDomains.find((domain) => domain.domain_name === category);
    const matchingField = contentFields.find(
      (field) => field.field_name === subject && (!matchingDomain || field.domain_id === matchingDomain.id),
    );
    setCourse((current) => ({
      ...current,
      id: found.id,
      name: found.name,
      slug: found.slug,
      description: found.description ?? "",
      folder: found.id,
      courseCategory: category,
      subject,
      domainId: matchingDomain ? String(matchingDomain.id) : "",
      fieldId: matchingField ? String(matchingField.id) : "",
    }));
    setSelectedCourseCategory(category);
    setSelectedSubject(subject);
    setSelectedDomainId(matchingDomain ? String(matchingDomain.id) : "");
    setSelectedFieldId(matchingField ? String(matchingField.id) : "");
    setCourseReady(true);
    setActiveSection("article");
    setLoadedFilePath("");
  }

  function selectDomain(domain: { id: string; name: string }) {
    setSelectedCourseCategory(domain.name);
    setSelectedDomainId(domain.id);
    setSelectedSubject("");
    setSelectedFieldId("");
    setCourseReady(false);
    setLoadedFilePath("");
    setCourse((current) => ({
      ...current,
      courseCategory: domain.name,
      subject: "",
      domainId: domain.id,
      fieldId: "",
    }));
    setActiveSection("subject");
  }

  function selectSubject(subject: string, fieldId = "") {
    setSelectedSubject(subject);
    setSelectedFieldId(fieldId);
    setCourseReady(false);
    setLoadedFilePath("");
    setCourse((current) => ({
      ...current,
      courseCategory: selectedCourseCategory || current.courseCategory,
      subject,
      domainId: selectedDomainId,
      fieldId,
    }));
    setActiveSection("courseList");
  }

  function startNewCourse() {
    setCourseError("");
    setCourse({
      id: "newcourse",
      name: "New Course",
      slug: "new-course",
      description: "Course description.",
      folder: "newcourse",
      courseCategory: selectedCourseCategory || "Technology",
      subject: selectedSubject || "Programming",
      domainId: selectedDomainId,
      fieldId: selectedFieldId,
      subtitle: "Course Articles",
      logo: "/CourseSideBarlogos/python-introduction.svg",
    });
    setCourseReady(false);
    setActiveSection("course");
    setCourseModalOpen(true);
  }

  function openCreateDomain() {
    setTaxonomyError("");
    setDomainDraft({ domainName: "", description: "", keywords: "" });
    setDomainModalOpen(true);
  }

  function openCreateField() {
    setTaxonomyError("");
    if (!selectedDomainId) {
      setTaxonomyError("Save this domain first, then create fields under it.");
    }
    setFieldDraft({ fieldName: "", description: "" });
    setFieldModalOpen(true);
  }

  function openCreateArticleCategory() {
    setTaxonomyError("");
    const categoryName = articleCategorySearch.trim();
    setArticleCategoryDraft({ categoryName, icon: getCategoryIcon(categoryName) });
    setArticleCategoryDropdownOpen(false);
    setArticleCategorySearch("");
    setArticleCategoryModalOpen(true);
  }

  function openCreateArticleAuthor() {
    setTaxonomyError("");
    setArticleAuthorDropdownOpen(false);
    setArticleAuthorSearch("");
    setArticleAuthorDraft({
      firstName: "",
      secondName: "",
      thirdName: "",
      title: "",
      expertise: [],
      expertiseInput: "",
      socialLinks: [],
      socialChannel: "Facebook",
      socialUrl: "",
    });
    setArticleAuthorModalOpen(true);
  }

  async function createDomain() {
    setTaxonomyLoading(true);
    setTaxonomyError("");
    try {
      const response = await fetch("/api/admin/content-taxonomy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "domain", ...domainDraft }),
      });
      const payload = (await response.json()) as { ok?: boolean; domain?: ContentDomain; error?: string };
      if (!response.ok || !payload.ok || !payload.domain) {
        setTaxonomyError(payload.error ?? "Failed to create domain.");
        return;
      }
      setContentDomains((current) => {
        const exists = current.some((item) => item.id === payload.domain!.id);
        return exists
          ? current.map((item) => (item.id === payload.domain!.id ? payload.domain! : item))
          : [...current, payload.domain!].sort((a, b) => a.domain_name.localeCompare(b.domain_name));
      });
      setDomainModalOpen(false);
    } catch (error) {
      setTaxonomyError(error instanceof Error ? error.message : "Failed to create domain.");
    } finally {
      setTaxonomyLoading(false);
    }
  }

  async function createField() {
    const domainId = selectedDomainId || course.domainId;
    setTaxonomyLoading(true);
    setTaxonomyError("");
    try {
      const response = await fetch("/api/admin/content-taxonomy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "field", domainId, ...fieldDraft }),
      });
      const payload = (await response.json()) as { ok?: boolean; field?: ContentField; error?: string };
      if (!response.ok || !payload.ok || !payload.field) {
        setTaxonomyError(payload.error ?? "Failed to create field.");
        return;
      }
      setContentFields((current) => {
        const exists = current.some((item) => item.id === payload.field!.id);
        return exists
          ? current.map((item) => (item.id === payload.field!.id ? payload.field! : item))
          : [...current, payload.field!].sort((a, b) => a.field_name.localeCompare(b.field_name));
      });
      setFieldModalOpen(false);
    } catch (error) {
      setTaxonomyError(error instanceof Error ? error.message : "Failed to create field.");
    } finally {
      setTaxonomyLoading(false);
    }
  }

  async function createArticleCategory() {
    setTaxonomyLoading(true);
    setTaxonomyError("");
    try {
      const response = await fetch("/api/admin/article-taxonomy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "category", ...articleCategoryDraft }),
      });
      const payload = (await response.json()) as { ok?: boolean; category?: ArticleCategory; error?: string };
      if (!response.ok || !payload.ok || !payload.category) {
        setTaxonomyError(payload.error ?? "Failed to create article category.");
        return;
      }
      setArticleCategories((current) => {
        const exists = current.some((item) => item.id === payload.category!.id);
        return exists
          ? current.map((item) => (item.id === payload.category!.id ? payload.category! : item))
          : [...current, payload.category!].sort((a, b) => a.category_name.localeCompare(b.category_name));
      });
      setArticle((current) => ({ ...current, category: payload.category!.category_name }));
      setDraftSaved(false);
      setHasUnsavedChanges(true);
      setArticleCategoryModalOpen(false);
    } catch (error) {
      setTaxonomyError(error instanceof Error ? error.message : "Failed to create article category.");
    } finally {
      setTaxonomyLoading(false);
    }
  }

  async function createArticleAuthor() {
    setTaxonomyLoading(true);
    setTaxonomyError("");
    try {
      const response = await fetch("/api/admin/article-taxonomy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "author", ...articleAuthorDraft }),
      });
      const payload = (await response.json()) as { ok?: boolean; author?: ArticleAuthor; error?: string };
      if (!response.ok || !payload.ok || !payload.author) {
        setTaxonomyError(payload.error ?? "Failed to create article author.");
        return;
      }
      setArticleAuthors((current) => {
        const exists = current.some((item) => item.id === payload.author!.id);
        return exists
          ? current.map((item) => (item.id === payload.author!.id ? payload.author! : item))
          : [...current, payload.author!].sort((a, b) => authorDisplayName(a).localeCompare(authorDisplayName(b)));
      });
      setArticle((current) => ({ ...current, authors: authorDisplayName(payload.author!) }));
      setDraftSaved(false);
      setHasUnsavedChanges(true);
      setArticleAuthorModalOpen(false);
    } catch (error) {
      setTaxonomyError(error instanceof Error ? error.message : "Failed to create article author.");
    } finally {
      setTaxonomyLoading(false);
    }
  }

  function startNewArticle() {
    setLoadingArticle(false);
    setEditorMode("design");
    setTeacherSidebarCollapsed(true);
    setDraftSaved(false);
    setHasUnsavedChanges(false);
    setSelectedDraftId("");
    const generatedId = nextArticleId(course.name || course.id || selectedSubject, lessonList);
    const nextBlocks = starterArticleBlocks("New Article");
    setArticle({
      id: generatedId,
      title: "New Article",
      slug: slugify(generatedId),
      category: "Python",
      authors: "Sarmad Team",
      content: "Short article summary for lessons.json.",
      order: String(articleRows.length + 1),
      group: "Basics",
    });
    setBlocks(nextBlocks);
    setSelectedId(nextBlocks[0].id);
    setLoadedFilePath("");
    setActiveSection("editor");
    setSidebarOpen(false);
  }

  async function selectArticleRow(item: LessonMeta) {
    setLoadingArticle(true);
    setEditorMode("design");
    setTeacherSidebarCollapsed(true);
    setDraftSaved(item.status === "draft");
    setHasUnsavedChanges(false);
    setArticle({
      id: item.id,
      title: item.title,
      slug: item.slug,
      category: defaultArticleCategories.includes(item.group) ? item.group : "Python",
      authors: lines(article.authors)[0] || "Sarmad Team",
      content: item.content,
      order: String(item.order),
      group: item.group,
    });
    setResult(null);
    setLoadedFilePath("");
    setSelectedDraftId("");
    setActiveSection("editor");
    setSidebarOpen(false);

    try {
      if (item.status === "draft") {
        const params = new URLSearchParams({ courseId: item.category_id, slug: item.slug });
        const response = await fetch(`/api/admin/lesson-drafts?${params.toString()}`);
        const payload = (await response.json()) as { draft?: LessonDraftRecord | null; error?: string };
        if (!response.ok || !payload.draft) {
          setResult({ error: payload.error ?? "This lesson draft could not be loaded." });
          return;
        }
        const draft = payload.draft;
        const loadedBlocks = ensureTitleBlock(parseLoadedMdx(draft.mdx), draft.article.title);
        setArticle({ ...draft.article, authors: draft.article.authors.join(", "), order: String(draft.article.order) });
        setBlocks(loadedBlocks);
        setSelectedId(loadedBlocks[0]?.id ?? "");
        setLoadedFilePath(draft.published ? `${draft.course.id}/${draft.article.slug}.mdx` : "");
        setSelectedDraftId(draft.id);
        setDraftSaved(true);
        setHasUnsavedChanges(false);
        return;
      }

      const params = new URLSearchParams({
        courseId: item.category_id,
        slug: item.slug,
        title: item.title,
        id: item.id,
      });
      const response = await fetch(`/api/admin/lessons?${params.toString()}`);
      const payload = (await response.json()) as CreateResult;
      if (response.ok && payload.mdx) {
        const parsedBlocks = ensureTitleBlock(parseLoadedMdx(payload.mdx), item.title);
        if (parsedBlocks.length > 0) {
          setBlocks(parsedBlocks);
          setSelectedId(parsedBlocks[0].id);
        }
        setLoadedFilePath(payload.filePath ?? "");
        setSelectedDraftId("");
        setDraftSaved(false);
        setHasUnsavedChanges(false);
        setResult(null);
      } else {
        setResult({ error: payload.error ?? "Existing MDX file was not found. Starter content is shown instead." });
      }
    } catch (error) {
      setResult({ error: error instanceof Error ? error.message : "Could not load the selected lesson." });
    } finally {
      setLoadingArticle(false);
    }
  }

  function returnToArticleList() {
    setActiveSection("article");
    setEditorMode("design");
    setTeacherSidebarCollapsed(false);
  }

  async function confirmCourse() {
    const normalizedCourse = {
      ...course,
      id: slugify(course.id || course.name) || "newcourse",
      slug: slugify(course.slug || course.name) || "new-course",
      folder: slugify(course.folder || course.id || course.name) || "newcourse",
      name: course.name.trim() || "New Course",
      description: course.description.trim() || "Course description.",
      courseCategory: course.courseCategory.trim() || "General",
      subject: course.subject.trim() || course.name.trim() || "General Subject",
      domainId: course.domainId,
      fieldId: course.fieldId,
      subtitle: course.subtitle.trim() || "Course Articles",
      logo: course.logo.trim() || "/CourseSideBarlogos/python-introduction.svg",
    };

    setCourseSaving(true);
    setCourseError("");
    setResult(null);
    try {
      const response = await fetch("/api/admin/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(normalizedCourse),
      });
      const payload = (await response.json()) as { ok?: boolean; course?: CourseOption; error?: string };

      if (!response.ok || !payload.ok || !payload.course) {
        setCourseError(payload.error ?? "Failed to create course.");
        return;
      }

      setCourse(normalizedCourse);
      setSelectedCourseCategory(courseCategoryOf(payload.course));
      setSelectedSubject(courseSubjectOf(payload.course));
      setCourseList((current) => {
        const index = current.findIndex((item) => item.id === payload.course!.id);
        if (index >= 0) {
          const copy = [...current];
          copy[index] = payload.course!;
          return copy;
        }
        return [payload.course!, ...current];
      });
      setCourseReady(true);
      setActiveSection("courseList");
      setCourseModalOpen(false);
      setResult({ ok: true, saved: true, categoriesPath: "src/data/categories.json" });
    } catch (error) {
      setCourseError(error instanceof Error ? error.message : "Failed to create course.");
    } finally {
      setCourseSaving(false);
    }
  }

  function addBlock(type: BlockType) {
    const block = createBlock(type);
    setBlocks((current) => [...current, block]);
    setSelectedId(block.id);
    setDraftSaved(false);
    setHasUnsavedChanges(true);
    setResult(null);
  }

  function dropToolIntoBody() {
    if (!draggedTool) return;
    addBlock(draggedTool);
    setDraggedTool(null);
  }

  function updateBlock(id: string, patch: Partial<LessonBlock>) {
    setBlocks((current) => current.map((block) => (block.id === id ? { ...block, ...patch } : block)));
    setDraftSaved(false);
    setHasUnsavedChanges(true);
    setResult(null);
  }

  function moveBlock(id: string, direction: -1 | 1) {
    setBlocks((current) => {
      const index = current.findIndex((block) => block.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const copy = [...current];
      const [item] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, item);
      return copy;
    });
    setDraftSaved(false);
    setHasUnsavedChanges(true);
    setResult(null);
  }

  function deleteBlock(id: string) {
    setBlocks((current) => {
      const next = current.filter((block) => block.id !== id);
      setSelectedId(next[0]?.id ?? "");
      return next;
    });
    setDraftSaved(false);
    setHasUnsavedChanges(true);
    setResult(null);
  }

  function dropOn(targetId: string) {
    if (!draggedId || draggedId === targetId) return;
    setBlocks((current) => {
      const from = current.findIndex((block) => block.id === draggedId);
      const to = current.findIndex((block) => block.id === targetId);
      if (from < 0 || to < 0) return current;
      const copy = [...current];
      const [item] = copy.splice(from, 1);
      copy.splice(to, 0, item);
      return copy;
    });
    setDraftSaved(false);
    setHasUnsavedChanges(true);
    setResult(null);
    setDraggedId(null);
  }

  async function copyMdx() {
    await navigator.clipboard.writeText(mdx);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  async function saveArticleDraft() {
    const resolvedTitle = titleFromBlocks(blocks, article.title).trim();
    const normalizedBlocks = ensureTitleBlock(blocks, resolvedTitle || "New Article");
    const articleForSave: ArticleDraft = {
      ...article,
      title: resolvedTitle || "New Article",
      slug: slugify(article.slug || resolvedTitle) || slugify(article.id) || "new-article",
      order: String(Number(article.order) || 1),
    };

    setSaving(true);
    setResult(null);
    try {
      const response = await fetch("/api/admin/lesson-drafts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course,
          previousId: selectedDraftId || undefined,
          article: {
            ...articleForSave,
            order: Number(articleForSave.order) || 1,
            authors: lines(articleForSave.authors),
          },
          mdx: buildMdx(articleForSave, normalizedBlocks),
        }),
      });
      const payload = (await response.json()) as { ok?: boolean; draft?: LessonDraftRecord; error?: string };
      if (!response.ok || !payload.ok || !payload.draft) {
        setResult({ error: payload.error ?? "Could not save the lesson draft." });
        return;
      }

      setArticle(articleForSave);
      setBlocks(normalizedBlocks);
      setSelectedId(normalizedBlocks[0]?.id ?? "");
      setSelectedDraftId(payload.draft.id);
      setDraftSaved(true);
      setHasUnsavedChanges(false);
      setLessonDrafts((current) => {
        const index = current.findIndex((draft) => draft.id === payload.draft!.id || draft.id === selectedDraftId);
        if (index < 0) return [...current, payload.draft!];
        const next = [...current];
        next[index] = payload.draft!;
        return next;
      });
      setResult({ ok: true, saved: true, message: "Draft saved. It is not visible in the learner library." });
    } catch (error) {
      setResult({ error: error instanceof Error ? error.message : "Could not save the lesson draft." });
    } finally {
      setSaving(false);
    }
  }

  async function createArticle() {
    const resolvedTitle = titleFromBlocks(blocks, article.title);
    if (!resolvedTitle.trim() || resolvedTitle.trim().toLowerCase() === "new article") {
      setEditorMode("design");
      setResult({ error: "Add a meaningful lesson title before publishing." });
      return;
    }
    if (!article.content.trim() || !article.group.trim() || !article.category.trim() || !lines(article.authors).length || !blocks.length) {
      setEditorMode("design");
      setResult({ error: "Complete the summary, group, category, author, and at least one lesson block before publishing." });
      return;
    }
    const incompleteQuiz = blocks.find((block) => block.type === "quiz" && block.quizItems !== undefined && (
      block.quizItems.length === 0 || block.quizItems.some((question) =>
        !question.question.trim() || question.options.filter((option) => option.trim()).length < 2 ||
        !question.correct.some((answer) => Number.isInteger(answer) && Boolean(question.options[answer]?.trim())),
      )
    ));
    if (incompleteQuiz) {
      setEditorMode("design");
      setSelectedId(incompleteQuiz.id);
      setResult({ error: "Complete every authored quiz question, add at least two answer options, and mark a correct answer before publishing." });
      return;
    }
    const normalizedBlocks = ensureTitleBlock(blocks, resolvedTitle);
    const articleForSave: ArticleDraft = {
      ...article,
      title: resolvedTitle,
      slug: slugify(article.slug || resolvedTitle) || slugify(article.id) || "new-article",
      order: String(Number(article.order) || 1),
    };
    const mdxForSave = buildMdx(articleForSave, normalizedBlocks);

    setSaving(true);
    setResult(null);
    try {
      const response = await fetch("/api/admin/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course,
          article: {
            ...articleForSave,
            order: Number(articleForSave.order) || 1,
            authors: lines(articleForSave.authors),
          },
          filePath: loadedFilePath || `${course.folder}/${articleForSave.slug}.mdx`,
          mdx: mdxForSave,
          overwrite: overwrite || editingExistingArticle,
        }),
      });
      const payload = (await response.json()) as CreateResult;
      if (payload.ok) {
        setArticle(articleForSave);
        setBlocks(normalizedBlocks);
        setSelectedId(normalizedBlocks[0]?.id ?? "");
        setLessonList((current) => {
          const nextLesson: LessonMeta = {
            id: articleForSave.id,
            title: articleForSave.title,
            slug: articleForSave.slug,
            category_id: course.id,
            content: articleForSave.content,
            order: Number(articleForSave.order) || 1,
            group: articleForSave.group,
            status: "published",
          };
          const index = current.findIndex((item) => item.category_id === nextLesson.category_id && item.id === nextLesson.id);
          if (index >= 0) {
            const copy = [...current];
            copy[index] = nextLesson;
            return copy;
          }
          return [...current, nextLesson];
        });
        setLessonDrafts((current) => current.filter((draft) => draft.id !== selectedDraftId && !(draft.course.id === course.id && draft.article.slug === articleForSave.slug)));
        setSelectedDraftId("");
        setDraftSaved(false);
        setHasUnsavedChanges(false);
        setLoadedFilePath(`${course.id}/${articleForSave.slug}.mdx`);
      }
      setResult(payload.ok ? {
        ...payload,
        saved: true,
        message: editingExistingArticle ? "Lesson update published. Learners can now see the latest version." : "Lesson published and added to the learner library.",
        lessonUrl: `/lessons/${course.id}/${articleForSave.slug}`,
      } : payload);
    } catch (error) {
      setResult({ error: error instanceof Error ? error.message : "Failed to create article." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={`min-h-screen text-slate-950 ${isPlatformAdminWorkspace ? "bg-[#f8faff]" : isTeacherWorkspace ? "bg-[#f4f7fd]" : isCourseWorkspace ? "bg-slate-50" : "bg-[#eef1fb]"}`}>
      {isTeacherWorkspace && <TeacherSidebarControl collapsed={teacherSidebarCollapsed} onClick={toggleTeacherSidebar} floating centered />}
      {isTeacherWorkspace ? (teacherChromeExpanded ? <TeacherWorkspaceChrome displayName={displayName} current="Lesson builder" detail={activeSection === "editor" ? article.title : undefined} /> : null) : isPlatformAdminWorkspace ? <header className="sticky top-0 z-50 border-b border-[#dbe4ef] bg-white shadow-sm">
        <div className="grid min-h-16 grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="flex min-h-14 items-center gap-3 border-b border-[#dbe4ef] bg-[#eef3fa] px-4 lg:min-h-16 lg:border-b-0 lg:border-r lg:px-5">{!sidebarOpen && <button type="button" onClick={() => setSidebarOpen(true)} aria-label="Open admin navigation" className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-[#607b9f] hover:bg-white"><Menu className="h-4 w-4" /></button>}<SarmadLogo variant="light" /></div>
          <div className="flex min-w-0 items-center gap-3 px-4 py-2 sm:px-6">
            <div className="hidden shrink-0 items-center gap-2 text-sm text-[#607b9f] sm:flex"><Home className="h-4 w-4" /><ChevronRight className="h-3.5 w-3.5 text-slate-300" />{(adminWorkspace === "blog" || adminWorkspace === "blog-sites") && <><span>Blogs</span><ChevronRight className="h-3.5 w-3.5 text-slate-300" /></>}<span className="font-medium text-slate-700">{adminWorkspace === "billing" ? "Billing and pricing" : adminWorkspace === "blog" ? "Blog review" : adminWorkspace === "blog-sites" ? "Site requests" : adminWorkspace === "home" ? "Overview" : adminWorkspace === "courses" ? "Courses" : adminWorkspace === "users" ? "Users" : adminWorkspace === "teachers" ? "Teachers" : adminWorkspace === "roles" ? "Roles" : "Permissions"}</span></div>
            <form onSubmit={(event) => { event.preventDefault(); const term = adminGlobalSearch.trim(); if (term) { openWorkspace("users"); setAccessSearch(term); } }} className="relative ml-auto flex min-w-0 max-w-[420px] flex-1 items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#607b9f]" />
              <input value={adminGlobalSearch} onChange={(event) => setAdminGlobalSearch(event.target.value)} placeholder="Search users by name or email" aria-label="Search users" className="h-9 w-full rounded-md border border-[#d7e1ee] bg-white pl-9 pr-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" />
            </form>
            <button type="button" onClick={() => document.getElementById("admin-actions")?.scrollIntoView({ behavior: "smooth", block: "center" })} aria-label="View admin actions" className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#607b9f] hover:bg-[#eef3fa]"><Bell className="h-[18px] w-[18px]" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-500" /></button>
            <div className="relative shrink-0">
              <button onClick={toggleUserMenu} className="flex items-center gap-1.5 rounded-full p-1 text-left hover:bg-[#f2f6fb]" aria-expanded={userMenuOpen} aria-label="Open admin account menu">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#e1e9fb] text-xs font-semibold text-[#373dbb]">{displayName.split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")}</span><ChevronDown className={`h-4 w-4 text-[#607b9f] transition ${userMenuOpen ? "rotate-180" : ""}`} />
              </button>
              {userMenuOpen && <><button className="fixed inset-0 z-[55] cursor-default" aria-label="Close user menu" onClick={() => setUserMenuOpen(false)} /><div className="absolute right-0 top-[calc(100%+0.5rem)] z-[60] w-44 rounded-md border border-slate-200 bg-white p-2 shadow-lg"><button onClick={() => logoutBrowserSession("/login")} className="flex w-full items-center gap-2 rounded px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"><LogOut className="h-4 w-4" />Log out</button></div></>}
            </div>
          </div>
        </div>
      </header> : <header className={`sticky top-0 z-50 overflow-visible border-b shadow-sm ${isCourseWorkspace ? "border-[#2f4354] bg-[#243848]" : "border-[#dbe4ef] bg-white"}`}>
        <div className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-5">
          {isCourseWorkspace ? <div className="relative min-w-0"><h1 className="text-xl font-black leading-tight text-white">Admin Dashboard</h1><p className="mt-1 text-sm font-semibold text-white/80">Manage content, users, roles, and permissions.</p></div> : <div className="flex min-w-0 items-center gap-4"><SarmadLogo variant="light" /><span className="hidden border-l border-slate-200 pl-4 text-sm font-medium text-[#607b9f] sm:inline">Platform administration</span></div>}
          <div className="relative flex flex-wrap items-center justify-end gap-2">
            <div className="relative">
              <button
                onClick={toggleUserMenu}
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50"
                aria-expanded={userMenuOpen}
                aria-label="Open user menu"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-950 text-white">
                  <UserRound className="h-4 w-4" />
                </span>
                <span className="hidden min-w-0 sm:block">
                  <span className="block max-w-36 truncate text-sm font-black text-slate-950">{displayName}</span>
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500">{displayRole}</span>
                </span>
                <ChevronDown className={`h-4 w-4 text-slate-500 transition ${userMenuOpen ? "rotate-180" : ""}`} />
              </button>
              {userMenuOpen && (
                <>
                  <button className="fixed inset-0 z-[55] cursor-default" aria-label="Close user menu" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 top-[calc(100%+0.25rem)] z-[60] w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                    <button
                      onClick={() => logoutBrowserSession("/login")}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-black text-slate-700 transition hover:bg-slate-100 hover:text-red-600"
                    >
                      <LogOut className="h-4 w-4" />
                      Log out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>}

      {!sidebarOpen && !isCourseWorkspace && !isPlatformAdminWorkspace && (
        <button
          onClick={() => setSidebarOpen(true)}
          className={`fixed left-3 top-[0.85rem] z-[80] inline-flex h-10 w-10 items-center justify-center rounded-md shadow-sm transition ${isPlatformAdminWorkspace ? "border border-[#dbe4ef] bg-white text-[#607b9f] hover:bg-[#eef3fa]" : "border border-white/30 bg-white/15 text-white backdrop-blur hover:bg-white/25"}`}
          aria-label="Show dashboard navigation"
        >
          <Menu className="h-5 w-5" />
        </button>
      )}

      <div className={`${isTeacherWorkspace || (isPlatformAdminWorkspace && !isCourseWorkspace) ? "hidden" : "z-40 px-4 py-2 lg:sticky lg:top-16"} ${isCourseWorkspace ? "bg-slate-50 shadow-sm" : "bg-[#eef1fb] shadow-sm"}`}>
        <nav className={`flex min-w-0 flex-wrap items-center gap-x-2 gap-y-2 text-sm leading-6 text-slate-500 ${isTeacherWorkspace ? "" : "rounded-xl border border-slate-200 bg-white px-3 py-3 font-black shadow-sm sm:px-4"}`} aria-label="Workspace navigation">
          {isCourseWorkspace && !isTeacherWorkspace && !sidebarOpen && (
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-expanded={false}
              aria-controls="lesson-builder-sidebar"
              className="inline-flex min-h-8 shrink-0 items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              Menu
            </button>
          )}
          {isTeacherWorkspace ? (
            <Link href="/dashboard/teacher" className="inline-flex text-slate-500 hover:text-indigo-700">Teaching</Link>
          ) : (
            <button onClick={openAdminHome} className={`${adminWorkspace === "home" ? "text-slate-950" : "hidden text-indigo-700 hover:text-indigo-900 sm:inline-flex"}`}>
              Admin Dashboard
            </button>
          )}
          {isTeacherWorkspace ? (
            <><ChevronRight className="h-4 w-4 text-slate-300" /><span className="font-medium text-slate-900">Lesson builder</span>
              {activeSection === "editor" && <><ChevronRight className="h-4 w-4 text-slate-300" /><span className="max-w-48 truncate font-medium text-slate-900">{article.title}</span></>}
              <div className="flex basis-full gap-1 overflow-x-auto border-t border-slate-100 pt-2 lg:hidden">
                <Link href="/dashboard/teacher" className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs text-slate-600 hover:bg-slate-50"><Compass className="h-4 w-4" />Overview</Link>
                <Link href="/dashboard/teacher/lesson-builder" aria-current="page" className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md bg-indigo-50 px-2.5 text-xs font-semibold text-indigo-700"><BookOpenCheck className="h-4 w-4" />Lesson builder</Link>
                <Link href="/dashboard/teacher/curriculum" className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs text-slate-600 hover:bg-slate-50"><ListChecks className="h-4 w-4" />Curriculum</Link>
                <Link href="/dashboard/teacher/assignments" className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs text-slate-600 hover:bg-slate-50"><ClipboardList className="h-4 w-4" />Assignments</Link>
                <Link href="/dashboard/teacher/progress" className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs text-slate-600 hover:bg-slate-50"><Activity className="h-4 w-4" />Progress</Link>
                <Link href="/courses" className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs text-slate-600 hover:bg-slate-50"><LibraryBig className="h-4 w-4" />Course catalog</Link>
                <Link href="/lessons" className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-xs text-slate-600 hover:bg-slate-50"><PlayCircle className="h-4 w-4" />Learner preview</Link>
              </div>
            </>
          ) : isCourseWorkspace ? (
            <>
              <ChevronRight className={`${activeSection === "course" ? "block" : "hidden"} h-4 w-4 text-slate-300 sm:block`} />
              <button onClick={openContentMenu} className={`${activeSection === "course" ? "inline-flex" : "hidden"} text-indigo-700 hover:text-indigo-900 sm:inline-flex`}>
                Content
              </button>
              <ChevronRight className={`${activeSection === "course" || activeSection === "subject" ? "block" : "hidden"} h-4 w-4 text-slate-300 sm:block`} />
              <button onClick={() => setActiveSection("course")} className={`${activeSection === "course" || activeSection === "subject" ? "inline-flex" : "hidden"} hover:text-slate-900 sm:inline-flex ${activeSection === "course" ? "text-slate-950" : ""}`}>
                Domains
              </button>
              {selectedCourseCategory && activeSection !== "course" && (
                <>
                  <ChevronRight className={`${activeSection === "subject" || activeSection === "courseList" ? "block" : "hidden"} h-4 w-4 text-slate-300 sm:block`} />
                  <button onClick={() => setActiveSection("subject")} className={`${activeSection === "subject" || activeSection === "courseList" ? "inline-flex" : "hidden"} max-w-full break-words text-left hover:text-slate-900 sm:inline-flex sm:max-w-44 sm:truncate ${activeSection === "subject" ? "text-slate-950" : ""}`}>
                    {selectedCourseCategory}
                  </button>
                </>
              )}
              {selectedSubject && activeSection !== "course" && activeSection !== "subject" && (
                <>
                  <ChevronRight className={`${activeSection === "courseList" || activeSection === "article" ? "block" : "hidden"} h-4 w-4 text-slate-300 sm:block`} />
                  <button onClick={() => setActiveSection("courseList")} className={`${activeSection === "courseList" || activeSection === "article" ? "inline-flex" : "hidden"} max-w-full break-words text-left hover:text-slate-900 sm:inline-flex sm:max-w-44 sm:truncate ${activeSection === "courseList" ? "text-slate-950" : ""}`}>
                    {selectedSubject}
                  </button>
                </>
              )}
              {courseReady && (
                <>
                  <ChevronRight className={`${activeSection === "article" || activeSection === "editor" ? "block" : "hidden"} h-4 w-4 text-slate-300 sm:block`} />
                  <button onClick={() => setActiveSection("article")} className={`${activeSection === "article" || activeSection === "editor" ? "inline-flex" : "hidden"} max-w-full break-words text-left hover:text-slate-900 sm:inline-flex sm:max-w-44 sm:truncate ${activeSection === "article" ? "text-slate-950" : ""}`}>
                    {course.name}
                  </button>
                </>
              )}
              {activeSection === "editor" && (
                <>
                  <ChevronRight className="h-4 w-4 text-slate-300" />
                  <span className="max-w-full break-words text-slate-950 sm:max-w-56 sm:truncate">{article.title}</span>
                </>
              )}
            </>
          ) : adminWorkspace !== "home" ? (
            <>
              <ChevronRight className="hidden h-4 w-4 text-slate-300 sm:block" />
              <button onClick={openAccessMenu} className="hover:text-slate-900">
                Access Management
              </button>
              <ChevronRight className="h-4 w-4 text-slate-300" />
              <span className="text-slate-950">
                {adminWorkspace === "users" && "Users"}
                {adminWorkspace === "teachers" && "Teachers"}
                {adminWorkspace === "roles" && "Roles"}
                {adminWorkspace === "permissions" && "Permission"}
              </span>
            </>
          ) : null}
        </nav>
      </div>

      <div className={`grid min-h-[calc(100vh-8rem)] grid-cols-1 transition-[grid-template-columns] duration-300 ${isTeacherWorkspace ? teacherChromeExpanded ? `mx-auto max-w-[1600px] bg-white lg:my-5 lg:rounded-xl lg:border lg:border-slate-200 ${activeSection === "editor" ? "lg:grid-cols-[255px_minmax(0,1fr)_300px]" : "lg:grid-cols-[255px_minmax(0,1fr)]"}` : `w-full max-w-none bg-white ${activeSection === "editor" ? "lg:grid-cols-[minmax(0,1fr)_300px]" : ""}` : sidebarOpen ? (isCourseWorkspace && activeSection === "editor" ? "lg:grid-cols-[260px_minmax(0,1fr)_300px]" : isPlatformAdminWorkspace ? "lg:grid-cols-[240px_minmax(0,1fr)]" : "lg:grid-cols-[260px_minmax(0,1fr)]") : (isCourseWorkspace && activeSection === "editor" ? "lg:grid-cols-[minmax(0,1fr)_300px]" : "")}`}>
        {sidebarOpen && !isTeacherWorkspace && <button className="fixed inset-0 z-[60] bg-slate-950/45 lg:hidden" aria-label="Hide dashboard navigation" onClick={() => setSidebarOpen(false)} />}
        <aside id="lesson-builder-sidebar" className={isTeacherWorkspace
          ? teacherChromeExpanded ? "hidden border-r-2 border-[#bdcbe0] bg-[#f4f7fc] text-slate-700 shadow-[2px_0_10px_rgba(15,23,42,0.05)] lg:flex lg:flex-col" : "hidden"
          : `fixed left-0 top-16 bottom-0 z-[70] ${isPlatformAdminWorkspace ? "w-[240px]" : "w-[260px]"} overflow-y-auto border-r transition-transform duration-300 lg:sticky lg:top-16 lg:bottom-auto lg:z-auto lg:h-[calc(100vh-4rem)] lg:w-auto ${isCourseWorkspace || isPlatformAdminWorkspace ? "border-[#dbe4ef] bg-[#eef3fa] text-slate-700" : "border-[#2f4354] bg-[#243848] text-neutral-300"} ${sidebarOpen ? "translate-x-0 lg:block" : "-translate-x-full lg:hidden"}`}>
          <div className={`${isPlatformAdminWorkspace ? "hidden" : "flex items-center border-b py-3 pl-3 pr-4"} ${isTeacherWorkspace ? "min-h-[88px] border-slate-200 bg-white" : isCourseWorkspace ? "gap-3 border-slate-200 bg-white" : isPlatformAdminWorkspace ? "min-h-[76px] gap-3 border-[#dbe4ef] bg-[#eef3fa]" : "gap-4 border-[#2f4354] bg-[#1f3241] pl-1 pr-6"}`}>
            {isTeacherWorkspace ? <div className="flex min-w-0 flex-1 items-start gap-2 px-2"><div><SarmadLogo variant="light" /><p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">Teacher workspace</p></div></div> : <>
              {isPlatformAdminWorkspace ? <div className="min-w-0"><SarmadLogo variant="light" /><p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-[#607b9f]">Platform admin</p></div> : <>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700"><Sparkles className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <h2 className={`${isCourseWorkspace ? "text-base text-slate-950" : "text-base leading-none text-white"} whitespace-nowrap font-black`}>{isCourseWorkspace ? "Lesson Studio" : "Sarmad Dash"}</h2>
                <p className={`${isCourseWorkspace ? "text-xs text-slate-500" : "text-xs leading-none text-neutral-400"} mt-1 whitespace-nowrap font-semibold`}>{isCourseWorkspace ? "Course / Article / MDX" : "Dashboard Console"}</p>
              </div>
              </>}
            </>}
            <button
              onClick={() => setSidebarOpen(false)}
              className={`ml-auto inline-flex h-9 w-9 items-center justify-center rounded-lg ${isCourseWorkspace ? "text-slate-500 hover:bg-slate-100 hover:text-slate-900" : "text-neutral-300 hover:bg-[#2f4354] hover:text-white"}`}
              aria-label="Hide dashboard navigation"
              hidden={isTeacherWorkspace}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {isTeacherWorkspace ? (
          <>
            <nav aria-label="Teacher navigation" className="grid gap-1 px-3 py-3">
              <Link href="/dashboard/teacher" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"><Compass className="h-[18px] w-[18px]" />Overview</Link>
              <button onClick={() => setActiveSection("course")} aria-current="page" className="flex min-h-11 items-center gap-3 rounded-md bg-indigo-50 px-3 text-left text-sm font-semibold text-indigo-700"><BookOpenCheck className="h-[18px] w-[18px]" />Lesson builder</button>
              <Link href="/dashboard/teacher/curriculum" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"><ListChecks className="h-[18px] w-[18px]" />Curriculum</Link>
              <Link href="/dashboard/teacher/assignments" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"><ClipboardList className="h-[18px] w-[18px]" />Assignments</Link>
              <Link href="/dashboard/teacher/progress" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"><Activity className="h-[18px] w-[18px]" />Progress &amp; results</Link>
              <Link href="/courses" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"><LibraryBig className="h-[18px] w-[18px]" />Course catalog</Link>
              <Link href="/lessons" className="flex min-h-11 items-center gap-3 rounded-md px-3 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-indigo-700"><PlayCircle className="h-[18px] w-[18px]" />Learner preview</Link>
            </nav>
            <div className="mt-auto border-t border-slate-200 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-50 text-sm font-semibold text-indigo-700">{(session?.user?.fullname?.trim() || displayName).split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")}</span>
                <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-900">{session?.user?.fullname?.trim() || displayName}</span><span className="block text-xs text-slate-500">Teacher</span></span>
              </div>
            </div>
          </>
          ) : (
          <nav aria-label="Admin navigation" className="grid gap-1 px-2 py-4 lg:px-2">
            <button onClick={openAdminHome} aria-current={adminWorkspace === "home" ? "page" : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-semibold transition ${adminWorkspace === "home" ? "bg-[#373dbb] text-white" : "text-slate-700 hover:bg-white hover:text-[#373dbb]"}`}><LayoutDashboard className="h-[18px] w-[18px]" />Overview</button>
            <button onClick={() => openWorkspace("users")} aria-current={adminWorkspace === "users" ? "page" : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-semibold transition ${adminWorkspace === "users" ? "bg-[#e1e9fb] text-[#373dbb]" : "text-slate-700 hover:bg-white hover:text-[#373dbb]"}`}><Users className="h-[18px] w-[18px]" />Users</button>
            <button onClick={() => openWorkspace("courses")} aria-current={adminWorkspace === "courses" ? "page" : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-semibold transition ${adminWorkspace === "courses" ? "bg-[#e1e9fb] text-[#373dbb]" : "text-slate-700 hover:bg-white hover:text-[#373dbb]"}`}><BookOpen className="h-[18px] w-[18px]" />Courses</button>
            <section className="pt-1">
              <button type="button" onClick={() => setBlogsOpen(!blogsOpen)} aria-expanded={blogsOpen} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-semibold transition ${adminWorkspace === "blog" || adminWorkspace === "blog-sites" ? "bg-[#e1e9fb] text-[#373dbb]" : "text-slate-700 hover:bg-white hover:text-[#373dbb]"}`}><Newspaper className="h-[18px] w-[18px]" /><span className="flex-1">Blogs</span><ChevronDown className={`h-4 w-4 transition ${blogsOpen ? "rotate-180" : ""}`} /></button>
              {blogsOpen && <div className="ml-9 mt-1 grid gap-1 border-l border-[#d5dfeb] pl-3">
                <Link href="/dashboard/admin/blog" aria-current={adminWorkspace === "blog" ? "page" : undefined} className={`rounded px-2 py-2 text-sm ${adminWorkspace === "blog" ? "bg-white font-semibold text-[#373dbb]" : "text-slate-600 hover:bg-white"}`}>Blog review</Link>
                <Link href="/dashboard/admin/blog-sites" aria-current={adminWorkspace === "blog-sites" ? "page" : undefined} className={`rounded px-2 py-2 text-sm ${adminWorkspace === "blog-sites" ? "bg-white font-semibold text-[#373dbb]" : "text-slate-600 hover:bg-white"}`}>Site requests</Link>
                <Link href="/dashboard/admin/blog-feedback" aria-current={adminWorkspace === "blog-feedback" ? "page" : undefined} className={`rounded px-2 py-2 text-sm ${adminWorkspace === "blog-feedback" ? "bg-white font-semibold text-[#373dbb]" : "text-slate-600 hover:bg-white"}`}>Comments &amp; Feedback</Link>
              </div>}
            </section>
            <Link href="/dashboard/admin/billing" aria-current={adminWorkspace === "billing" ? "page" : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-semibold transition ${adminWorkspace === "billing" ? "bg-[#e1e9fb] text-[#373dbb]" : "text-slate-700 hover:bg-white hover:text-[#373dbb]"}`}><CreditCard className="h-[18px] w-[18px]" />Billing and pricing</Link>
            <button onClick={openTeacherUsers} aria-current={adminWorkspace === "teachers" ? "page" : undefined} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-semibold transition ${adminWorkspace === "teachers" ? "bg-[#e1e9fb] text-[#373dbb]" : "text-slate-700 hover:bg-white hover:text-[#373dbb]"}`}><GraduationCap className="h-[18px] w-[18px]" />Teachers</button>
            <button type="button" disabled title="Institution management is not available yet" className="flex min-h-11 w-full cursor-not-allowed items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-slate-400"><Globe className="h-[18px] w-[18px]" />Institutions</button>
            <button type="button" disabled title="Reports are not available yet" className="flex min-h-11 w-full cursor-not-allowed items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-slate-400"><Activity className="h-[18px] w-[18px]" />Reports</button>
            <section className="pt-1">
              <button onClick={toggleAccessMenu} aria-expanded={accessOpen} className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-semibold transition ${adminWorkspace === "roles" || adminWorkspace === "permissions" ? "bg-[#e1e9fb] text-[#373dbb]" : "text-slate-700 hover:bg-white hover:text-[#373dbb]"}`}><ShieldCheck className="h-[18px] w-[18px]" /><span className="flex-1">Settings</span><ChevronDown className={`h-4 w-4 transition ${accessOpen ? "rotate-180" : "-rotate-90"}`} /></button>
              {accessOpen && <div className="ml-9 mt-1 grid gap-1 border-l border-[#d5dfeb] pl-3"><button onClick={() => openWorkspace("roles")} aria-current={adminWorkspace === "roles" ? "page" : undefined} className={`flex min-h-9 items-center gap-2 rounded px-2 py-1.5 text-left text-sm transition ${adminWorkspace === "roles" ? "bg-white font-semibold text-[#373dbb] shadow-sm" : "text-slate-600 hover:bg-white/80 hover:text-[#373dbb]"}`}><UsersRound className="h-4 w-4 shrink-0" />Roles</button><button onClick={() => openWorkspace("permissions")} aria-current={adminWorkspace === "permissions" ? "page" : undefined} className={`flex min-h-9 items-center gap-2 rounded px-2 py-1.5 text-left text-sm transition ${adminWorkspace === "permissions" ? "bg-white font-semibold text-[#373dbb] shadow-sm" : "text-slate-600 hover:bg-white/80 hover:text-[#373dbb]"}`}><KeyRound className="h-4 w-4 shrink-0" />Permissions</button></div>}
            </section>
            <div className="mt-auto hidden border-t border-[#dbe4ef] px-3 pt-4 lg:block"><p className="truncate text-xs font-semibold text-slate-700">{session?.user?.fullname?.trim() || displayName}</p><p className="mt-0.5 text-[11px] capitalize text-[#607b9f]">Platform admin</p></div>
          </nav>
          )}
        </aside>

        <main className={`min-w-0 ${isTeacherWorkspace ? "overflow-x-clip" : "overflow-x-hidden"}`}>
          {isCourseWorkspace ? (
          <>
          <div className="space-y-5 px-4 pb-6 pt-4">
          {activeSection !== "editor" && (
            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-indigo-700">Lesson creation</p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-950">Build a lesson, one step at a time</h2>
                  <p className="mt-1 text-[13px] text-slate-600">Choose where the lesson belongs, then open an article or create a new one.</p>
                </div>
                <span className="text-xs font-semibold text-slate-500">Step {{ course: 1, subject: 2, courseList: 3, article: 4 }[activeSection]} of 4</span>
              </div>
              <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {([ ["course", "Domain"], ["subject", "Field"], ["courseList", "Course"], ["article", "Article"] ] as const).map(([step, label], index) => {
                  const currentIndex = ["course", "subject", "courseList", "article"].indexOf(activeSection);
                  const isCurrent = step === activeSection;
                  const isDone = index < currentIndex;
                  return <button key={step} type="button" onClick={() => isDone && setActiveSection(step)} disabled={!isDone && !isCurrent} className={`flex min-w-0 items-center gap-2 rounded-md border px-3 py-2 text-left text-sm font-semibold transition ${isCurrent ? "border-indigo-200 bg-indigo-50 text-indigo-800" : isDone ? "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700" : "border-slate-100 bg-slate-50 text-slate-400"}`}>
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${isCurrent ? "bg-indigo-700 text-white" : isDone ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"}`}>{isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : index + 1}</span><span className="truncate">{label}</span>
                  </button>;
                })}
              </ol>
              <div className="mt-4 flex items-center gap-3"><span className="shrink-0 text-xs font-medium text-slate-500">Setup progress</span><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Course setup progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={builderProgress}><div className={`h-full rounded-full transition-all ${builderProgressTone}`} style={{ width: `${builderProgress}%` }} /></div><span className="w-9 text-right text-xs font-semibold text-[#526b8b]">{builderProgress}%</span></div>
            </section>
          )}
          {isPlatformAdminWorkspace && activeSection !== "editor" && <section className="grid gap-3 sm:grid-cols-3" aria-label="Course builder progress">
            {[
              { label: "Domains", value: domainRows.length, detail: "Learning areas", icon: Network, tone: "bg-[#eaf0fb] text-[#607b9f]" },
              { label: "Courses", value: courseList.length, detail: "In the catalog", icon: BookOpen, tone: "bg-indigo-50 text-indigo-700" },
              { label: "Lessons", value: lessonList.length, detail: "Ready to learn", icon: FileText, tone: "bg-emerald-50 text-emerald-700" },
            ].map(({ label, value, detail, icon: Icon, tone }) => <div key={label} className="flex items-center gap-3 rounded-md border border-[#dbe4ef] bg-white p-3.5"><span className={`grid h-10 w-10 shrink-0 place-items-center rounded-md ${tone}`}><Icon className="h-5 w-5" /></span><span className="min-w-0 flex-1"><span className="block text-xs font-medium text-slate-500">{label}</span><span className="mt-0.5 block text-xl font-bold leading-none text-slate-950">{value.toLocaleString()}</span><span className="mt-1 block text-[11px] text-slate-500">{detail}</span></span></div>)}
          </section>}
          {activeSection === "course" && (
            <section className={`rounded-md border border-[#dbe4ef] p-3 sm:p-4 ${isTeacherWorkspace ? "bg-[#fbfcff]" : "bg-white"}`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#e6ebf4] pb-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#607b9f]">Step 1 · Learning area</p>
                  <h2 className="mt-1 text-base font-bold text-slate-950">Choose a domain</h2>
                </div>
                {!isTeacherWorkspace && <button onClick={openCreateDomain} className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-black text-white shadow-sm hover:bg-indigo-700">
                  <FolderPlus className="h-4 w-4" />
                  Create Domain
                </button>}
              </div>
              {taxonomyError && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{taxonomyError}</div>}
              {taxonomyLoading && <div className="mb-4 rounded-xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-500">Loading domains...</div>}
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <div className="hidden grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)_auto] divide-x divide-white/25 bg-indigo-700 px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-white sm:grid">
                  <span>Domain</span>
                  <span>Fields</span>
                  <span>Courses</span>
                  <span>Open</span>
                </div>
                {domainRows.map((item) => {
                  const categoryCourses = courseList.filter((courseItem) => courseCategoryOf(courseItem) === item.name);
                  const fieldCount = item.id
                    ? contentFields.filter((field) => String(field.domain_id) === item.id).length
                    : new Set(categoryCourses.map((courseItem) => courseSubjectOf(courseItem))).size;
                  const subjectCount = new Set(categoryCourses.map((courseItem) => courseSubjectOf(courseItem))).size;
                  return (
                  <button key={`${item.source}-${item.id || item.name}`} onClick={() => selectDomain(item)} className="mx-2 my-2 grid w-[calc(100%-1rem)] cursor-pointer grid-cols-1 items-start divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white px-4 py-2 text-left text-sm text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/70 sm:m-0 sm:w-full sm:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)_auto] sm:items-center sm:gap-0 sm:divide-x sm:divide-y-0 sm:rounded-none sm:border-x-0 sm:border-b-0 sm:border-t sm:py-3 sm:shadow-none">
                    <span className="w-full truncate py-1.5 font-bold text-slate-900 sm:px-3 sm:py-0">{item.name}</span>
                    <span className="w-full truncate py-1.5 sm:px-3 sm:py-0">{item.id ? fieldCount : subjectCount} fields</span>
                    <span className="w-full truncate py-1.5 sm:px-3 sm:py-0">{categoryCourses.length} courses</span>
                    <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#607b9f] px-3 py-1.5 text-xs font-semibold text-white sm:mt-0 sm:justify-self-start">Choose <ChevronRight className="h-3.5 w-3.5" /></span>
                  </button>
                  );
                })}
              </div>
            </section>
          )}

          {activeSection === "subject" && (
            <section className={`rounded-lg border border-[#dbe4ef] p-3 sm:p-4 ${isTeacherWorkspace ? "bg-[#fbfcff]" : "bg-white shadow-sm"}`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#e6ebf4] pb-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#607b9f]">Step 2 · {selectedCourseCategory}</p>
                  <h2 className="mt-1 text-base font-bold text-slate-950">Choose a field</h2>
                </div>
                {!isTeacherWorkspace && <button onClick={openCreateField} disabled={!selectedCourseCategory} className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-black text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50">
                  <FolderPlus className="h-4 w-4" />
                  Create Field
                </button>}
              </div>
              {taxonomyError && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{taxonomyError}</div>}
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <div className="hidden grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,0.8fr)_auto] divide-x divide-white/25 bg-indigo-700 px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-white sm:grid">
                  <span>Field</span>
                  <span>Courses</span>
                  <span>Domain</span>
                  <span>Open</span>
                </div>
                {subjectRows.map((item) => {
                  const subjectCourses = courseList.filter((courseItem) => courseCategoryOf(courseItem) === selectedCourseCategory && courseSubjectOf(courseItem) === item.name);
                  return (
                  <button key={`${item.source}-${item.id || item.name}`} onClick={() => selectSubject(item.name, item.id)} className="mx-2 my-2 grid w-[calc(100%-1rem)] cursor-pointer grid-cols-1 items-start divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white px-4 py-2 text-left text-sm text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/70 sm:m-0 sm:w-full sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,0.8fr)_auto] sm:items-center sm:gap-0 sm:divide-x sm:divide-y-0 sm:rounded-none sm:border-x-0 sm:border-b-0 sm:border-t sm:py-3 sm:shadow-none">
                    <span className="w-full truncate py-1.5 font-bold text-slate-900 sm:px-3 sm:py-0">{item.name}</span>
                    <span className="w-full truncate py-1.5 sm:px-3 sm:py-0">{subjectCourses.length} courses</span>
                    <span className="w-full truncate py-1.5 sm:px-3 sm:py-0">{selectedCourseCategory}</span>
                    <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#607b9f] px-3 py-1.5 text-xs font-semibold text-white sm:mt-0 sm:justify-self-start">Choose <ChevronRight className="h-3.5 w-3.5" /></span>
                  </button>
                  );
                })}
              </div>
            </section>
          )}

          {activeSection === "courseList" && (
            <section className={`rounded-lg border border-[#dbe4ef] p-3 sm:p-4 ${isTeacherWorkspace ? "bg-[#fbfcff]" : "bg-white shadow-sm"}`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#e6ebf4] pb-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#607b9f]">Step 3 · {selectedCourseCategory} / {selectedSubject}</p>
                  <h2 className="mt-1 text-base font-bold text-slate-950">Choose a course</h2>
                </div>
                {!isTeacherWorkspace && <button onClick={startNewCourse} className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-black text-white shadow-sm hover:bg-indigo-700">
                  <FolderPlus className="h-4 w-4" />
                  Create New Course
                </button>}
              </div>
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <div className="hidden grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)_auto] divide-x divide-white/25 bg-indigo-700 px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-white sm:grid">
                  <span>Course</span>
                  <span>Slug</span>
                  <span>Folder</span>
                  <span>Open</span>
                </div>
                {courseRows.map((item) => {
                  return <button key={item.id} onClick={() => selectExistingCourse(item.id)} className="mx-2 my-2 grid w-[calc(100%-1rem)] cursor-pointer grid-cols-1 items-start divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white px-4 py-2 text-left text-sm text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/70 sm:m-0 sm:w-full sm:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,1fr)_auto] sm:items-center sm:gap-0 sm:divide-x sm:divide-y-0 sm:rounded-none sm:border-x-0 sm:border-b-0 sm:border-t sm:py-3 sm:shadow-none">
                    <span className="w-full truncate py-1.5 font-bold text-slate-900 sm:px-3 sm:py-0">{item.name}</span>
                    <span className="w-full truncate py-1.5 sm:px-3 sm:py-0">{item.slug}</span>
                    <span className="w-full truncate py-1.5 sm:px-3 sm:py-0">content/lessons/{item.id}</span>
                    <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#607b9f] px-3 py-1.5 text-xs font-semibold text-white sm:mt-0 sm:justify-self-start">Articles <ChevronRight className="h-3.5 w-3.5" /></span>
                  </button>;
                })}
                {courseRows.length === 0 && (
                  <div className="border-t border-slate-200 bg-white px-4 py-6 text-sm font-bold text-slate-500">
                    No courses yet for this subject. Create the first course above.
                  </div>
                )}
              </div>
            </section>
          )}

          {activeSection === "article" && (
            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Step 4 · {course.name}</p>
                  <h2 className="mt-1 text-lg font-bold text-slate-950">Choose an article</h2>
                </div>
                <button onClick={startNewArticle} className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-black text-white shadow-sm hover:bg-indigo-700">
                  <FileText className="h-4 w-4" />
                  New Article
                </button>
              </div>
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <div className="hidden grid-cols-[50px_minmax(0,1.4fr)_minmax(0,0.7fr)_minmax(0,0.8fr)_auto] divide-x divide-white/25 bg-[#6878cc] px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-white sm:grid">
                  <span>Order</span>
                  <span>Article</span>
                  <span>Group</span>
                  <span>Slug</span>
                  <span>Open</span>
                </div>
                {articleRows.length > 0 ? (
                  articleRows.map((item) => (
                    <button key={item.id} onClick={() => selectArticleRow(item)} className="mx-2 my-2 grid w-[calc(100%-1rem)] cursor-pointer grid-cols-1 items-start divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white px-4 py-2 text-left text-sm text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50 sm:m-0 sm:w-full sm:grid-cols-[50px_minmax(0,1.4fr)_minmax(0,0.7fr)_minmax(0,0.8fr)_auto] sm:items-center sm:gap-0 sm:divide-x sm:divide-y-0 sm:rounded-none sm:border-x-0 sm:border-b-0 sm:border-t sm:py-3 sm:shadow-none">
                      <span className="w-full py-1.5 font-bold text-slate-500 sm:px-3 sm:py-0">#{item.order}</span>
                      <span className="min-w-0 py-1.5 sm:px-3 sm:py-0">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold text-slate-900">{item.title}<span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${item.status === "draft" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>{item.status === "draft" ? item.draftPublished ? "Unpublished changes" : "Draft" : "Published"}</span></span>
                        <span className="block truncate text-xs text-slate-500">{item.content}</span>
                      </span>
                      <span className="w-full truncate py-1.5 sm:px-3 sm:py-0">{item.group}</span>
                      <span className="w-full truncate py-1.5 sm:px-3 sm:py-0">{item.slug}</span>
                      <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white sm:mt-0 sm:justify-self-start">Edit <ChevronRight className="h-3.5 w-3.5" /></span>
                    </button>
                  ))
                ) : (
                  <div className="border-t border-slate-200 bg-white px-4 py-6 text-sm font-bold text-slate-500">
                    No articles yet for this course. Use New Article to create the first one.
                  </div>
                )}
              </div>
            </section>
          )}

          {activeSection === "editor" && (
          <>
          <div className={`flex flex-wrap items-center justify-between gap-3 py-1 ${isTeacherWorkspace && !teacherChromeExpanded ? "sticky top-0 z-40 -mx-4 border-b border-slate-200 bg-white/95 px-4 py-2 shadow-sm backdrop-blur" : ""}`}>
            <div className="flex min-w-0 items-center gap-3">
              {isTeacherWorkspace && <button type="button" onClick={returnToArticleList} className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 hover:text-indigo-900"><ArrowLeft className="h-4 w-4" />Back to articles</button>}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button type="button" onClick={() => setEditorMode("lesson")} disabled={loadingArticle} className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-wait disabled:opacity-60">
                <Eye className="h-4 w-4" />Preview
              </button>
              <button type="button" onClick={saveArticleDraft} disabled={saving || loadingArticle} className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-wait disabled:opacity-60">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save draft
              </button>
              <button type="button" onClick={createArticle} disabled={saving || loadingArticle} className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md bg-indigo-600 px-3 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookOpenCheck className="h-4 w-4" />}
                {editingExistingArticle ? "Publish update" : "Publish lesson"}
              </button>
            </div>
          </div>
          <div className="flex min-h-7 items-center justify-end gap-2 px-1">
            <span className="max-w-[420px] truncate text-[11px] font-medium text-slate-500">{filePath}</span>
            <label className="flex shrink-0 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600">
              <input type="checkbox" checked={overwrite} onChange={(event) => setOverwrite(event.target.checked)} className="h-3 w-3 rounded border-gray-300" />
              Overwrite
            </label>
          </div>
          <section onDragOver={(event) => event.preventDefault()} onDrop={dropToolIntoBody} className="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-4 sm:px-5">
              <div>
                <h3 className="text-base font-semibold text-slate-950">Lesson content builder</h3>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-3">
                <div role="group" aria-label="Lesson editor view" className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-1">
                  <button type="button" aria-pressed={editorMode === "design"} onClick={() => setEditorMode("design")} className={`inline-flex min-h-8 items-center gap-1.5 rounded px-2.5 text-xs font-semibold transition ${editorMode === "design" ? "bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200" : "text-slate-600 hover:text-indigo-700"}`}>
                    <Pencil className="h-3.5 w-3.5" />Design
                  </button>
                  <button type="button" aria-pressed={editorMode === "lesson"} onClick={() => setEditorMode("lesson")} className={`inline-flex min-h-8 items-center gap-1.5 rounded px-2.5 text-xs font-semibold transition ${editorMode === "lesson" ? "bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200" : "text-slate-600 hover:text-indigo-700"}`}>
                    <BookOpen className="h-3.5 w-3.5" />Lesson
                  </button>
                </div>
                <span className={`inline-flex items-center gap-2 text-xs font-medium ${loadingArticle ? "text-slate-500" : draftSaved ? "text-amber-700" : editingExistingArticle ? hasUnsavedChanges ? "text-amber-700" : "text-emerald-700" : "text-slate-500"}`}>{loadingArticle ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}{loadingArticle ? "Loading lesson…" : draftSaved ? editingExistingArticle ? "Unpublished changes saved" : "Draft saved" : editingExistingArticle ? hasUnsavedChanges ? "Unsaved edits" : "Published" : hasUnsavedChanges ? "Unsaved draft" : "Draft in progress"}</span>
              </div>
            </div>
            <div className="space-y-4 p-4 sm:p-5">
            {loadingArticle ? (
              <div className="flex min-h-56 items-center justify-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-5 text-sm font-medium text-slate-600" role="status" aria-live="polite">
                <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
                Loading saved lesson content…
              </div>
            ) : editorMode === "design" ? <>
            <button type="button" onClick={() => setLessonSetupOpen(true)} className="flex min-h-12 w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-left transition hover:border-indigo-200 hover:bg-indigo-50/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-indigo-50 text-indigo-700"><Pencil className="h-3.5 w-3.5" /></span>
              <span className="shrink-0 text-xs font-semibold text-slate-800">Lesson setup</span>
              <span className="min-w-0 flex-1 truncate text-xs text-slate-500">{article.group || "Add group"} · {article.category || "Choose category"} · {article.authors || "Choose author"}</span>
              <span className="shrink-0 text-xs font-semibold text-indigo-700">Details</span>
            </button>
            {lessonSetupOpen && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setLessonSetupOpen(false); }}>
                <section role="dialog" aria-modal="true" aria-labelledby="lesson-setup-title" className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-2xl">
                  <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Lesson setup</p>
                      <h3 id="lesson-setup-title" className="mt-1 text-lg font-semibold text-slate-950">Details and summary</h3>
                    </div>
                    <button type="button" onClick={() => setLessonSetupOpen(false)} aria-label="Close lesson setup" className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-900"><X className="h-4 w-4" /></button>
                  </div>
                  <div className="space-y-3 p-4 sm:p-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block text-xs font-bold text-slate-600">Group<input value={article.group} onChange={(event) => updateArticle("group", event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
                    <label className="block text-xs font-bold text-slate-600">Order<input value={article.order} onChange={(event) => updateArticle("order", event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <div className="mb-1 text-xs font-bold text-slate-600">Category</div>
                      <div className="relative" onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                          setArticleCategoryDropdownOpen(false);
                          setArticleCategorySearch("");
                        }
                      }}>
                        <div className="flex min-h-11 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition focus-within:border-indigo-400">
                          <button
                            type="button"
                            onClick={() => setArticleCategoryDropdownOpen((current) => !current)}
                            className="flex min-w-0 flex-1 items-center gap-3 px-3 text-left text-sm outline-none hover:bg-slate-50"
                            aria-expanded={articleCategoryDropdownOpen}
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-50 text-indigo-600 ring-1 ring-slate-100">
                              <CategoryIcon icon={articleCategoryRows.find((item) => item.name === article.category)?.icon} className="h-4 w-4" />
                            </span>
                            <span className="min-w-0 flex-1 truncate font-bold text-slate-900">{article.category || "Select category"}</span>
                            <ChevronDown className={`h-4 w-4 text-slate-400 transition ${articleCategoryDropdownOpen ? "rotate-180" : ""}`} />
                          </button>
                          {!isTeacherWorkspace && <button
                            type="button"
                            onClick={openCreateArticleCategory}
                            className="flex w-11 shrink-0 items-center justify-center border-l border-slate-200 bg-indigo-600 text-white transition hover:bg-indigo-700"
                            aria-label="Create article category"
                          >
                            <Plus className="h-4 w-4" />
                          </button>}
                        </div>
                        {articleCategoryDropdownOpen && (
                          <div className="absolute left-0 right-0 top-[calc(100%+0.35rem)] z-[90] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                            <div className="border-b border-slate-100 p-2">
                              <input
                                value={articleCategorySearch}
                                onChange={(event) => setArticleCategorySearch(event.target.value)}
                                autoFocus
                                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold outline-none focus:border-indigo-400 focus:bg-white"
                                placeholder="Search category..."
                              />
                            </div>
                            <div className="max-h-64 overflow-auto p-1.5">
                            {filteredArticleCategoryRows.map((item) => {
                              const selected = item.name === article.category;
                              return (
                                <button
                                  key={item.name}
                                  type="button"
                                  onClick={() => {
                                    updateArticle("category", item.name);
                                    setArticleCategoryDropdownOpen(false);
                                    setArticleCategorySearch("");
                                  }}
                                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${selected ? "bg-indigo-50 text-indigo-800" : "text-slate-700 hover:bg-slate-50"}`}
                                >
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white text-indigo-600 ring-1 ring-slate-100">
                                    <CategoryIcon icon={item.icon} className="h-4 w-4" />
                                  </span>
                                  <span className="font-bold">{item.name}</span>
                                  {selected && <CheckCircle2 className="ml-auto h-4 w-4 text-indigo-600" />}
                                </button>
                              );
                            })}
                            {filteredArticleCategoryRows.length === 0 && (isTeacherWorkspace ? (
                              <p className="px-3 py-3 text-center text-xs text-slate-500">No categories found.</p>
                            ) : (
                              <button type="button" onClick={openCreateArticleCategory} className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-50 px-3 py-3 text-sm font-black text-indigo-700 hover:bg-indigo-100">
                                <Plus className="h-4 w-4" />
                                Create {articleCategorySearch.trim() || "category"}
                              </button>
                            ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="mb-1 text-xs font-bold text-slate-600">Author</div>
                      <div className="relative" onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                          setArticleAuthorDropdownOpen(false);
                          setArticleAuthorSearch("");
                        }
                      }}>
                        <div className="flex min-h-11 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition focus-within:border-indigo-400">
                          <button
                            type="button"
                            onClick={() => setArticleAuthorDropdownOpen((current) => !current)}
                            className="flex min-w-0 flex-1 items-center gap-3 px-3 text-left text-sm outline-none hover:bg-slate-50"
                            aria-expanded={articleAuthorDropdownOpen}
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-50 text-indigo-600 ring-1 ring-slate-100">
                              <UserRound className="h-4 w-4" />
                            </span>
                            <span className="min-w-0 flex-1 truncate font-bold text-slate-900">{article.authors || "Select author"}</span>
                            <ChevronDown className={`h-4 w-4 text-slate-400 transition ${articleAuthorDropdownOpen ? "rotate-180" : ""}`} />
                          </button>
                          {!isTeacherWorkspace && <button
                            type="button"
                            onClick={openCreateArticleAuthor}
                            className="flex w-11 shrink-0 items-center justify-center border-l border-slate-200 bg-indigo-600 text-white transition hover:bg-indigo-700"
                            aria-label="Create article author"
                          >
                            <Plus className="h-4 w-4" />
                          </button>}
                        </div>
                        {articleAuthorDropdownOpen && (
                          <div className="absolute left-0 right-0 top-[calc(100%+0.35rem)] z-[90] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                            <div className="border-b border-slate-100 p-2">
                              <input
                                value={articleAuthorSearch}
                                onChange={(event) => setArticleAuthorSearch(event.target.value)}
                                autoFocus
                                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold outline-none focus:border-indigo-400 focus:bg-white"
                                placeholder="Search author..."
                              />
                            </div>
                            <div className="max-h-64 overflow-auto p-1.5">
                              {filteredArticleAuthorRows.map((author) => {
                                const name = authorDisplayName(author);
                                const selected = name === article.authors;
                                return (
                                  <button
                                    key={author.id}
                                    type="button"
                                    onClick={() => {
                                      updateArticle("authors", name);
                                      setArticleAuthorDropdownOpen(false);
                                      setArticleAuthorSearch("");
                                    }}
                                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${selected ? "bg-indigo-50 text-indigo-800" : "text-slate-700 hover:bg-slate-50"}`}
                                  >
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white text-indigo-600 ring-1 ring-slate-100">
                                      <UserRound className="h-4 w-4" />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="block truncate font-bold">{name}</span>
                                      {author.expertise?.length ? <span className="block truncate text-[11px] font-semibold text-slate-400">{author.expertise.join(", ")}</span> : null}
                                    </span>
                                    {selected && <CheckCircle2 className="ml-auto h-4 w-4 text-indigo-600" />}
                                  </button>
                                );
                              })}
                              {filteredArticleAuthorRows.length === 0 && (isTeacherWorkspace ? (
                                <p className="px-3 py-3 text-center text-xs text-slate-500">No authors found.</p>
                              ) : (
                                <button type="button" onClick={openCreateArticleAuthor} className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-50 px-3 py-3 text-sm font-black text-indigo-700 hover:bg-indigo-100">
                                  <Plus className="h-4 w-4" />
                                  Create author
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <label className="block text-xs font-bold text-slate-600">Summary<textarea value={article.content} onChange={(event) => updateArticle("content", event.target.value)} className="mt-1 min-h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
                  </div>
                </section>
              </div>
            )}
            <div className="border-t border-slate-100 pt-4">
              <button type="button" onClick={() => setArticleContentOpen((current) => !current)} aria-expanded={articleContentOpen} className="mb-3 flex w-full items-center justify-between gap-3 rounded-md px-1 py-2 text-left hover:bg-slate-50">
                <span>
                  <span className="block text-sm font-semibold text-slate-950">Article content</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{blocks.length} content blocks · H1 is the lesson title</span>
                </span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-500 transition ${articleContentOpen ? "rotate-180" : ""}`} />
              </button>
              {articleContentOpen && <>
              <div className="flex flex-wrap gap-1 rounded-t-lg border border-slate-200 bg-slate-50 p-1.5">
                {tools.map((tool) => {
                  const Icon = tool.icon;
                  return <button key={tool.type} type="button" draggable onDragStart={() => setDraggedTool(tool.type)} title={`Add ${tool.label}`} aria-label={`Add ${tool.label}`} onClick={() => addBlock(tool.type)} className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"><Icon className="h-4 w-4" /></button>;
                })}
              </div>
              <div className="mb-4 rounded-b-lg border border-t-0 border-slate-200 bg-white p-4 sm:p-5">
                <div className="mx-auto mb-4 max-w-2xl rounded-md border border-indigo-200 bg-indigo-50 px-4 py-4 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-indigo-700">Title · Heading 1 · Centered</p>
                  <h4 className="mt-2 text-2xl font-semibold text-slate-950">{visibleArticleTitle}</h4>
                </div>
                <p className="mb-3 text-xs text-slate-500">Add content blocks using the toolbar above or drag a tool into this area.</p>
                <div className="rounded-md border border-dashed border-indigo-200 bg-indigo-50/70 px-3 py-3 text-xs font-semibold text-indigo-800">
                  Drop tools here to add content blocks.
                </div>
              </div>
            <div className="space-y-2">
              {blocks.map((block, index) => {
                const tool = tools.find((item) => item.type === block.type);
                const Icon = tool?.icon ?? FileText;
                const selected = block.id === selectedId;
                return (
                  <div key={block.id} className="space-y-2">
                    <button draggable aria-expanded={selected} onDragStart={() => setDraggedId(block.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => dropOn(block.id)} onClick={() => setSelectedId(selected ? "" : block.id)} className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${selected ? "border-indigo-300 bg-indigo-50 shadow-sm" : "border-slate-200 bg-white hover:bg-slate-50"}`}>
                      <GripVertical className="h-4 w-4 text-gray-400" />
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-indigo-700"><Icon className="h-4 w-4" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-gray-950">{tool?.label}</span>
                        <span className="block truncate text-xs text-gray-500">{block.title || block.text || block.code || block.url || "Divider"}</span>
                      </span>
                      <span className="text-xs font-semibold text-gray-400">#{index + 1}</span>
                    </button>
                    {selected && (
                      <div className="rounded-xl border border-indigo-200 bg-white p-4 shadow-sm">
                        <div className="mb-3 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-wide text-indigo-600">Inspector</p>
                            <h3 className="text-sm font-black text-slate-950">{tool?.label ?? "Selected Block"}</h3>
                          </div>
                          <div className="flex gap-1">
                            <button onClick={() => moveBlock(block.id, -1)} className="rounded border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-50"><ArrowUp className="h-4 w-4" /></button>
                            <button onClick={() => moveBlock(block.id, 1)} className="rounded border border-gray-200 p-1.5 text-gray-600 hover:bg-gray-50"><ArrowDown className="h-4 w-4" /></button>
                            <button onClick={() => deleteBlock(block.id)} className="rounded border border-red-100 p-1.5 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </div>
                        <Editor block={block} update={(patch) => updateBlock(block.id, patch)} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
              </>}
            </div>
            </> : (
              <div className="rounded-lg border border-slate-200 bg-[#f8faff] p-4 sm:p-7">
                <div className="mx-auto max-w-3xl">
                  <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">Student view</p>
                      <p className="mt-1 text-xs text-slate-500">Learner view with the same lesson components and interactive quiz.</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200"><BookOpen className="h-3.5 w-3.5 text-indigo-600" />{article.group || "Lesson"}</span>
                  </div>
                  <article className="rounded-lg border border-slate-200 bg-white px-5 py-6 shadow-sm sm:px-9 sm:py-9">
                    <RenderedLessonPreview article={article} blocks={blocks} />
                  </article>
                </div>
              </div>
            )}
            </div>
          </section>
          </>
          )}
          </div>
          </>
          ) : (adminWorkspace === "blog" || adminWorkspace === "blog-sites" || adminWorkspace === "blog-feedback" || adminWorkspace === "billing") ? (
            workspaceContent
          ) : adminWorkspace === "home" ? (
            <AdminOverview onOpenCourses={() => openWorkspace("courses")} onOpenTeachers={openTeacherUsers} />
          ) : adminWorkspace === "courses" ? (
            <AdminCourses courses={courseList} lessons={lessonList} onCreateCourse={startNewCourse} />
          ) : (
            <div className="space-y-4 p-4 sm:p-6">
              <section className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#607b9f]"><Users className="h-4 w-4" />Administration / {adminWorkspace === "teachers" ? "Teaching staff" : adminWorkspace === "users" ? "Directory" : "Access control"}</div>
                    <h1 className="mt-1 text-2xl font-bold text-slate-950">{adminWorkspace === "teachers" ? "Teacher management" : accessTitle}</h1>
                    <p className="mt-1 text-sm text-slate-600">{adminWorkspace === "teachers" ? "Review teacher accounts and verification status." : adminWorkspace === "users" ? "Manage learner and staff accounts across Sarmad." : "Manage platform roles and permissions."}</p>
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-md border border-[#dbe4ef] bg-white px-3 py-2 text-xs font-semibold text-[#526b8b]"><Activity className="h-4 w-4 text-[#607b9f]" />{accessTotal.toLocaleString()} records</span>
                </div>
                {isUserDirectory && <div className="grid gap-3 sm:grid-cols-3">
                  <div className={`flex items-stretch gap-3 rounded-lg border p-4 shadow-sm ${adminWorkspace === "teachers" ? "border-teal-200/80 bg-teal-50/55" : "border-blue-200/80 bg-blue-50/55"}`}>
                    <span className="flex shrink-0 items-center border-r border-slate-300/70 pr-3"><span className={`grid h-9 w-9 place-items-center rounded-md ${adminWorkspace === "teachers" ? "bg-teal-100/80 text-teal-700" : "bg-blue-100/80 text-blue-700"}`}><Users className="h-4 w-4" /></span></span>
                    <div className="min-w-0 flex-1"><p className="text-xs font-medium text-slate-500">{adminWorkspace === "teachers" ? "Teachers" : "Total users"}</p><p className="mt-1 text-2xl font-bold leading-none text-slate-950">{currentUsers.length.toLocaleString()}</p><p className="mt-2 border-t border-slate-300/60 pt-2 text-[11px] text-slate-500">Matching current filters</p></div>
                  </div>
                  <div className="flex items-stretch gap-3 rounded-lg border border-emerald-200/80 bg-emerald-50/55 p-4 shadow-sm">
                    <span className="flex shrink-0 items-center border-r border-slate-300/70 pr-3"><span className="grid h-9 w-9 place-items-center rounded-md bg-emerald-100/80 text-emerald-700"><BadgeCheck className="h-4 w-4" /></span></span>
                    <div className="min-w-0 flex-1"><p className="text-xs font-medium text-slate-500">Verified</p><p className="mt-1 text-2xl font-bold leading-none text-slate-950">{verifiedDirectoryUsers.toLocaleString()}</p><div className="mt-2 border-t border-slate-300/60 pt-2"><div className="h-1.5 overflow-hidden rounded-full bg-white/80"><div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${directoryVerificationRate}%` }} /></div><p className="mt-1 text-[11px] text-slate-500">{directoryVerificationRate}% of listed accounts</p></div></div>
                  </div>
                  <div className="flex items-stretch gap-3 rounded-lg border border-amber-200/80 bg-amber-50/60 p-4 shadow-sm">
                    <span className="flex shrink-0 items-center border-r border-slate-300/70 pr-3"><span className="grid h-9 w-9 place-items-center rounded-md bg-amber-100/80 text-amber-700"><TriangleAlert className="h-4 w-4" /></span></span>
                    <div className="min-w-0 flex-1"><p className="text-xs font-medium text-slate-500">Awaiting verification</p><p className="mt-1 text-2xl font-bold leading-none text-slate-950">{pendingDirectoryUsers.toLocaleString()}</p><p className="mt-2 border-t border-slate-300/60 pt-2 text-[11px] text-slate-500">Accounts needing confirmation</p></div>
                  </div>
                </div>}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#dbe4ef] bg-white p-3">
                  <label className="relative min-w-0 flex-1 basis-64"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#607b9f]" /><input value={accessSearch} onChange={(event) => setAccessSearch(event.target.value)} placeholder={`Search ${accessTitle.toLowerCase()}...`} className="h-10 w-full rounded-md border border-[#d7e1ee] bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" /></label>
                  <span className="inline-flex items-center gap-2 px-2 text-xs font-medium text-slate-500"><Activity className="h-4 w-4" />{accessTotal.toLocaleString()} results</span>
                </div>
                {accessError && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{accessError}</div>}
                {accessLoading ? (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-8 text-center text-sm font-bold text-slate-500">Loading access data...</div>
                ) : isUserDirectory ? (
                  <div className="overflow-hidden rounded-md border border-[#dbe4ef] bg-white">
                    <div className="hidden grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_64px] gap-3 bg-[#eef3fa] px-4 py-3 text-xs font-semibold text-[#526b8b] md:grid">
                      <span>Account</span><span>Email</span><span>Mobile</span><span>Role</span><span>Status</span><span>Edit</span>
                    </div>
                    {pagedUsers.map((item) => (
                      <div key={item.id} className="grid grid-cols-1 items-center gap-2 border-t border-[#e7edf4] px-4 py-3 text-sm text-slate-700 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_64px] md:gap-3">
                        <span className="flex min-w-0 items-center gap-2.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e1e9fb] text-xs font-semibold text-[#373dbb]">{(item.fullname || item.email).split(/[\s@]/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("")}</span><span className="min-w-0"><span className="block truncate font-semibold text-slate-900">{item.fullname || "Name not set"}</span><span className="block truncate text-[11px] text-slate-500">Account {item.id.slice(0, 8)}</span></span></span>
                        <span className="flex min-w-0 items-center gap-2"><Users className="h-4 w-4 shrink-0 text-[#607b9f]" /><span className="truncate">{item.email}</span></span>
                        <span className="truncate text-slate-600">{item.mobile || "Not set"}</span>
                        <span><span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f5fb] px-2.5 py-1 text-xs font-medium capitalize text-[#526b8b]"><UserRound className="h-3.5 w-3.5" />{item.role || "Unassigned"}</span></span>
                        <span><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${item.email_verified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{item.email_verified ? <BadgeCheck className="h-3.5 w-3.5" /> : <TriangleAlert className="h-3.5 w-3.5" />}{item.email_verified ? "Verified" : "Pending"}</span></span>
                        <button onClick={() => openAccessEditor({ kind: "user", item })} aria-label={`Edit ${item.fullname || item.email}`} className="mt-1 inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#dbe4ef] text-[#526b8b] transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-[#373dbb] md:mt-0"><Pencil className="h-4 w-4" /></button>
                      </div>
                    ))}
                    {pagedUsers.length === 0 && <div className="border-t border-slate-200 bg-white px-4 py-6 text-sm font-bold text-slate-500">No users found.</div>}
                  </div>
                ) : adminWorkspace === "roles" ? (
                  <AccessSimpleTable title="Role" rows={pagedRoles.map((item) => ({ id: item.id, main: item.name, sub: `Role ID ${item.id}`, action: () => openAccessEditor({ kind: "role", item }) }))} addLabel="Add Role" onAdd={() => openAccessEditor({ kind: "role" })} />
                ) : (
                  <AccessSimpleTable title="Permission" rows={pagedPermissions.map((item) => ({ id: item.id, main: item.code, sub: `${item.type}${item.is_paid ? " / paid" : " / free"}`, action: () => openAccessEditor({ kind: "permission", item }) }))} addLabel="Add Permission" onAdd={() => openAccessEditor({ kind: "permission" })} />
                )}
                {!accessLoading && (
                  <div className="mt-4 flex items-center justify-end gap-2">
                    <button onClick={() => setAccessPage((page) => Math.max(1, page - 1))} disabled={accessPage === 1} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-black text-slate-700 hover:bg-slate-50 disabled:opacity-40">Previous</button>
                    <span className="text-xs font-black text-slate-500">Page {accessPage} of {accessTotalPages}</span>
                    <button onClick={() => setAccessPage((page) => Math.min(accessTotalPages, page + 1))} disabled={accessPage === accessTotalPages} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-black text-slate-700 hover:bg-slate-50 disabled:opacity-40">Next</button>
                  </div>
                )}
              </section>
            </div>
          )}
        </main>

        {isCourseWorkspace && activeSection === "editor" && (
        <aside className="min-w-0 self-start border-t border-slate-200 bg-slate-50 p-3 lg:sticky lg:top-20 lg:z-30 lg:mt-[80px] lg:border-l lg:border-t-0">
          <div className="mb-2 flex justify-end">
            <div className="inline-flex flex-col items-center gap-1">
              <button type="button" onClick={copyMdx} title={copied ? "Copied MDX" : "Copy MDX"} aria-label={copied ? "Copied MDX" : "Copy MDX"} className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-blue-100 bg-blue-50/70 text-blue-700 transition hover:border-blue-200 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400">
                {copied ? <CheckCircle2 className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
              </button>
              <span className="text-[10px] font-semibold leading-none text-blue-700">MDX</span>
            </div>
          </div>
          <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
              <button type="button" onClick={() => setArticleMetadataOpen((open) => !open)} aria-expanded={articleMetadataOpen} className="flex min-w-0 flex-1 items-center justify-between text-left">
                <h2 className="text-base font-semibold text-slate-950">Article metadata</h2>
                <ChevronDown className={`ml-2 h-4 w-4 shrink-0 text-slate-500 transition ${articleMetadataOpen ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
            </div>
            {articleMetadataOpen && <div className="space-y-4 p-4">
              <div className="rounded-md bg-indigo-50 px-3 py-3">
                <p className="text-[11px] font-medium text-slate-500">Article ID · automatically generated</p>
                <p className="mt-1 break-all text-sm font-semibold text-indigo-700">{article.id}</p>
              </div>
              <label className="block text-xs font-semibold text-slate-600">Slug<input value={article.slug} onChange={(event) => updateArticle("slug", event.target.value)} className="mt-1.5 min-h-10 w-full rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100" /></label>
              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-600">Course</p>
                <div className="flex min-h-10 items-center justify-between gap-2 rounded-md border border-slate-200 px-3 text-sm text-slate-700"><span className="truncate">{course.name}</span><BookOpen className="h-4 w-4 shrink-0 text-slate-400" /></div>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-600">Category icon</p>
                <div className="flex min-h-10 items-center gap-2 rounded-md border border-slate-200 px-3 text-sm text-slate-700"><CategoryIcon icon={articleCategoryRows.find((item) => item.name === article.category)?.icon} className="h-4 w-4 shrink-0 text-indigo-600" /><span className="truncate">{article.category}</span></div>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-600">Author profile</p>
                <div className="flex min-h-10 items-center gap-2 rounded-md border border-slate-200 px-3 text-sm text-slate-700"><UserRound className="h-4 w-4 shrink-0 text-indigo-600" /><span className="truncate">{article.authors || "Sarmad Academy"}</span></div>
              </div>
              <div className="flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600"><span className={`h-2 w-2 shrink-0 rounded-full ${editingExistingArticle ? "bg-emerald-500" : "bg-amber-500"}`} /><span>{editingExistingArticle ? draftSaved ? "Published version stays live; saved edits remain private." : "Currently published in the learner library." : "Hidden from learners until published."}</span></div>
            </div>}
          </section>
          {result && (
            <div className={`rounded-xl border px-4 py-3 text-sm ${result.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>
              {result.ok ? <span className="flex flex-wrap items-center gap-x-2 gap-y-1"><CheckCircle2 className="h-4 w-4 shrink-0" /><span>{result.message ?? `${result.saved ? "Saved" : "Published"} ${result.mdxPath ?? ""}`}</span>{result.lessonUrl && <Link href={result.lessonUrl} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-2">Open published lesson</Link>}</span> : result.error}
            </div>
          )}
        </aside>
        )}
      </div>

      {accessModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-[2px]">
          <section className="my-auto w-full max-w-lg overflow-hidden rounded-lg border border-[#dbe4ef] bg-white shadow-[0_24px_70px_rgba(15,23,42,0.2)]">
            <div className="flex items-center justify-between gap-4 border-b border-[#e6ecf4] px-5 py-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[#eaf0fb] text-[#373dbb]">
                  {accessModal.kind === "role" ? <UsersRound className="h-5 w-5" /> : accessModal.kind === "permission" ? <KeyRound className="h-5 w-5" /> : <UserRound className="h-5 w-5" />}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#607b9f]">Administration / Access control</p>
                  <h2 className="mt-0.5 truncate text-lg font-semibold text-[#172033]">
                    {accessModal.kind === "user" && "Edit user"}
                    {accessModal.kind === "role" && (accessModal.item ? "Edit role" : "Create role")}
                    {accessModal.kind === "permission" && (accessModal.item ? "Edit permission" : "Create permission")}
                  </h2>
                </div>
              </div>
              <button type="button" onClick={() => setAccessModal(null)} className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb]" aria-label="Close access editor">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-5 p-5 sm:p-6">
              {accessModal.kind === "role" && <p className="text-sm leading-5 text-[#65748b]">{accessModal.item ? "Update this role’s name. Existing role assignments are preserved." : "Create a role name to organize access across the Sarmad platform."}</p>}
              {accessModal.kind === "permission" && <p className="text-sm leading-5 text-[#65748b]">{accessModal.item ? "Update the permission identifier or access classification." : "Define a permission code that can be assigned to platform roles."}</p>}
              {accessModal.kind === "user" && (
                <>
                  <label className="block text-sm font-medium text-slate-700">Full name<input value={accessDraft.fullname} onChange={(event) => setAccessDraft((current) => ({ ...current, fullname: event.target.value }))} className="mt-1.5 min-h-11 w-full rounded-md border border-[#d7e1ee] px-3 text-sm text-slate-800 outline-none transition focus:border-[#6570d6] focus:ring-2 focus:ring-[#e7e9ff]" /></label>
                  <label className="block text-sm font-medium text-slate-700">Mobile<input value={accessDraft.mobile} onChange={(event) => setAccessDraft((current) => ({ ...current, mobile: event.target.value }))} className="mt-1.5 min-h-11 w-full rounded-md border border-[#d7e1ee] px-3 text-sm text-slate-800 outline-none transition focus:border-[#6570d6] focus:ring-2 focus:ring-[#e7e9ff]" /></label>
                </>
              )}
              {accessModal.kind === "role" && (
                <label className="block text-sm font-medium text-slate-700">Role name<input autoFocus value={accessDraft.name} onChange={(event) => setAccessDraft((current) => ({ ...current, name: event.target.value }))} className="mt-1.5 min-h-11 w-full rounded-md border border-[#d7e1ee] px-3 text-sm text-slate-800 outline-none transition focus:border-[#6570d6] focus:ring-2 focus:ring-[#e7e9ff]" placeholder="e.g. Course reviewer" /><span className="mt-1.5 block text-xs font-normal text-slate-500">Use a concise name that clearly describes the role.</span></label>
              )}
              {accessModal.kind === "permission" && (
                <>
                  <label className="block text-sm font-medium text-slate-700">Permission code<input autoFocus value={accessDraft.code} onChange={(event) => setAccessDraft((current) => ({ ...current, code: event.target.value }))} className="mt-1.5 min-h-11 w-full rounded-md border border-[#d7e1ee] px-3 font-mono text-sm text-slate-800 outline-none transition focus:border-[#6570d6] focus:ring-2 focus:ring-[#e7e9ff]" placeholder="lesson.view.example" /><span className="mt-1.5 block text-xs font-normal text-slate-500">Use a consistent resource.action format, such as <span className="font-mono text-slate-600">course.edit</span>.</span></label>
                  <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
                    <label className="block text-sm font-medium text-slate-700">Type<input value={accessDraft.type} onChange={(event) => setAccessDraft((current) => ({ ...current, type: event.target.value }))} className="mt-1.5 min-h-11 w-full rounded-md border border-[#d7e1ee] px-3 text-sm text-slate-800 outline-none transition focus:border-[#6570d6] focus:ring-2 focus:ring-[#e7e9ff]" placeholder="page" /></label>
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-[#d7e1ee] bg-[#f8faff] px-3 text-sm font-medium text-slate-700"><input type="checkbox" checked={accessDraft.is_paid} onChange={(event) => setAccessDraft((current) => ({ ...current, is_paid: event.target.checked }))} className="h-4 w-4 rounded border-slate-300 accent-[#373dbb]" /><span>Paid access</span></label>
                  </div>
                </>
              )}
              {accessError && <p role="alert" className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{accessError}</p>}
              <div className="flex justify-end gap-2 border-t border-[#e6ecf4] pt-4">
                <button type="button" onClick={() => setAccessModal(null)} className="min-h-10 rounded-md border border-[#d7e1ee] px-4 text-sm font-medium text-[#526b8b] transition hover:bg-[#f8faff]">Cancel</button>
                <button type="button" onClick={saveAccessEditor} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#373dbb] px-4 text-sm font-semibold text-white transition hover:bg-[#2f35a8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a9afff] focus-visible:ring-offset-2"><Save className="h-4 w-4" />{accessModal.item ? "Save changes" : "Create"}</button>
              </div>
            </div>
          </section>
        </div>
      )}

      {articleCategoryModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4">
          <section className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-slate-950 px-5 py-4 text-white">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-indigo-200">Create Article Category</p>
                <h2 className="text-lg font-black">Category Details</h2>
              </div>
              <button onClick={() => setArticleCategoryModalOpen(false)} className="rounded-lg bg-white/10 p-2 hover:bg-white/20" aria-label="Close category editor">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <label className="block text-xs font-black uppercase tracking-wide text-slate-500">Category Name<input value={articleCategoryDraft.categoryName} onChange={(event) => {
                const categoryName = event.target.value;
                setArticleCategoryDraft({ categoryName, icon: getCategoryIcon(categoryName) });
              }} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" placeholder="Python" /></label>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs font-black uppercase tracking-wide text-slate-500">Icon : GetIcon</p>
                <div className="mt-3 inline-flex items-center gap-3 rounded-lg bg-white px-4 py-3 shadow-sm">
                  <CategoryIcon icon={articleCategoryDraft.icon} className="h-7 w-7 text-indigo-600" />
                  <span className="text-lg font-semibold text-slate-950">{articleCategoryDraft.categoryName || "Category"}</span>
                </div>
              </div>
              {taxonomyError && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{taxonomyError}</div>}
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button onClick={() => setArticleCategoryModalOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-black text-slate-700 hover:bg-slate-50">Cancel</button>
                <button onClick={createArticleCategory} disabled={taxonomyLoading} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700 disabled:opacity-60">
                  {taxonomyLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Category
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {articleAuthorModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4">
          <section className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-slate-950 px-5 py-4 text-white">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-indigo-200">Create Article Author</p>
                <h2 className="text-lg font-black">Author Profile</h2>
              </div>
              <button onClick={() => setArticleAuthorModalOpen(false)} className="rounded-lg bg-white/10 p-2 hover:bg-white/20" aria-label="Close author editor">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <div className="grid gap-3 md:grid-cols-2">
                <label className="block text-xs font-black uppercase tracking-wide text-slate-500">First Name<input value={articleAuthorDraft.firstName} onChange={(event) => setArticleAuthorDraft((current) => ({ ...current, firstName: event.target.value }))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" /></label>
                <label className="block text-xs font-black uppercase tracking-wide text-slate-500">Second Name<input value={articleAuthorDraft.secondName} onChange={(event) => setArticleAuthorDraft((current) => ({ ...current, secondName: event.target.value }))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" /></label>
                <label className="block text-xs font-black uppercase tracking-wide text-slate-500">Third Name<input value={articleAuthorDraft.thirdName} onChange={(event) => setArticleAuthorDraft((current) => ({ ...current, thirdName: event.target.value }))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" /></label>
                <label className="block text-xs font-black uppercase tracking-wide text-slate-500">Title<input value={articleAuthorDraft.title} onChange={(event) => setArticleAuthorDraft((current) => ({ ...current, title: event.target.value }))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" placeholder="Dr." /></label>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs font-black uppercase tracking-wide text-slate-500">Expertise</p>
                <div className="mt-2 flex gap-2">
                  <input value={articleAuthorDraft.expertiseInput} onChange={(event) => setArticleAuthorDraft((current) => ({ ...current, expertiseInput: event.target.value }))} className="min-h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-400" placeholder="Database Design" />
                  <button type="button" onClick={() => setArticleAuthorDraft((current) => current.expertiseInput.trim() ? { ...current, expertise: [...current.expertise, current.expertiseInput.trim()], expertiseInput: "" } : current)} className="rounded-lg bg-indigo-600 px-3 text-xs font-black text-white">Add</button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {articleAuthorDraft.expertise.map((item) => (
                    <span key={item} className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-black text-indigo-700">
                      {item}
                      <button
                        type="button"
                        onClick={() => setArticleAuthorDraft((current) => ({ ...current, expertise: current.expertise.filter((expertise) => expertise !== item) }))}
                        className="rounded-full p-0.5 text-indigo-400 hover:bg-indigo-100 hover:text-indigo-700"
                        aria-label={`Remove ${item}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="text-xs font-black uppercase tracking-wide text-slate-500">Social Links</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {socialChannelOptions.map((channel) => {
                    const Icon = channel.icon;
                    const selected = articleAuthorDraft.socialChannel === channel.name;
                    return (
                      <button
                        key={channel.name}
                        type="button"
                        onClick={() => setArticleAuthorDraft((current) => ({ ...current, socialChannel: channel.name }))}
                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold transition ${selected ? "border-indigo-200 bg-indigo-50 text-indigo-700" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
                      >
                        <Icon className={`h-4 w-4 ${channel.color}`} />
                        {channel.name.toLowerCase()}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 grid gap-2 md:grid-cols-[minmax(0,1fr)_auto]">
                  <input value={articleAuthorDraft.socialUrl} onChange={(event) => setArticleAuthorDraft((current) => ({ ...current, socialUrl: event.target.value }))} className="min-h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-400" placeholder="https://..." />
                  <button type="button" onClick={() => setArticleAuthorDraft((current) => current.socialUrl.trim() ? { ...current, socialLinks: [...current.socialLinks, { channel: current.socialChannel, url: current.socialUrl.trim() }], socialUrl: "" } : current)} className="rounded-lg bg-indigo-600 px-3 text-xs font-black text-white">Add</button>
                </div>
                <div className="mt-2 space-y-1">
                  {articleAuthorDraft.socialLinks.map((item) => {
                    const channel = socialChannelOptions.find((option) => option.name === item.channel) ?? socialChannelOptions[3];
                    const Icon = channel.icon;
                    return (
                      <div key={`${item.channel}-${item.url}`} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700">
                        <Icon className={`h-4 w-4 ${channel.color}`} />
                        <span className="font-black capitalize">{item.channel.toLowerCase()}</span>
                        <span className="min-w-0 flex-1 truncate text-slate-500">{item.url}</span>
                        <button
                          type="button"
                          onClick={() => setArticleAuthorDraft((current) => ({ ...current, socialLinks: current.socialLinks.filter((link) => !(link.channel === item.channel && link.url === item.url)) }))}
                          className="rounded-full p-1 text-slate-400 hover:bg-white hover:text-red-600"
                          aria-label={`Remove ${item.channel}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
              {taxonomyError && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{taxonomyError}</div>}
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button onClick={() => setArticleAuthorModalOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-black text-slate-700 hover:bg-slate-50">Cancel</button>
                <button onClick={createArticleAuthor} disabled={taxonomyLoading} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700 disabled:opacity-60">
                  {taxonomyLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Author
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {domainModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4">
          <section className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-slate-950 px-5 py-4 text-white">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-indigo-200">Create Domain</p>
                <h2 className="text-lg font-black">Domain Details</h2>
              </div>
              <button onClick={() => setDomainModalOpen(false)} className="rounded-lg bg-white/10 p-2 hover:bg-white/20" aria-label="Close domain editor">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <label className="block text-xs font-black uppercase tracking-wide text-slate-500">Domain Name<input value={domainDraft.domainName} onChange={(event) => setDomainDraft((current) => ({ ...current, domainName: event.target.value }))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" placeholder="Technology" /></label>
              <label className="block text-xs font-black uppercase tracking-wide text-slate-500">Description<textarea value={domainDraft.description} onChange={(event) => setDomainDraft((current) => ({ ...current, description: event.target.value }))} className="mt-1 min-h-24 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" placeholder="Courses about software, systems, and digital skills." /></label>
              <label className="block text-xs font-black uppercase tracking-wide text-slate-500">Keywords<textarea value={domainDraft.keywords} onChange={(event) => setDomainDraft((current) => ({ ...current, keywords: event.target.value }))} className="mt-1 min-h-20 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" placeholder="programming, cloud, cybersecurity" /></label>
              {taxonomyError && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{taxonomyError}</div>}
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button onClick={() => setDomainModalOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-black text-slate-700 hover:bg-slate-50">Cancel</button>
                <button onClick={createDomain} disabled={taxonomyLoading} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700 disabled:opacity-60">
                  {taxonomyLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Domain
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {fieldModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/55 p-4">
          <section className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-slate-950 px-5 py-4 text-white">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-indigo-200">Create Field</p>
                <h2 className="text-lg font-black">{selectedCourseCategory || "Selected Domain"}</h2>
              </div>
              <button onClick={() => setFieldModalOpen(false)} className="rounded-lg bg-white/10 p-2 hover:bg-white/20" aria-label="Close field editor">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <label className="block text-xs font-black uppercase tracking-wide text-slate-500">Field Name<input value={fieldDraft.fieldName} onChange={(event) => setFieldDraft((current) => ({ ...current, fieldName: event.target.value }))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" placeholder="Database" /></label>
              <label className="block text-xs font-black uppercase tracking-wide text-slate-500">Description<textarea value={fieldDraft.description} onChange={(event) => setFieldDraft((current) => ({ ...current, description: event.target.value }))} className="mt-1 min-h-24 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500" placeholder="Database design, SQL, storage, and administration." /></label>
              {taxonomyError && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{taxonomyError}</div>}
              {!selectedDomainId && <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-bold text-amber-700">Create or select a saved domain before saving fields.</div>}
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button onClick={() => setFieldModalOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-black text-slate-700 hover:bg-slate-50">Cancel</button>
                <button onClick={createField} disabled={taxonomyLoading || !selectedDomainId} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700 disabled:opacity-60">
                  {taxonomyLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Field
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {courseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4">
          <section className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-indigo-600">Create Course</p>
                <h2 className="text-lg font-black text-slate-950">Course Details</h2>
              </div>
              <div className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-black text-slate-600">
                Previous courses: {courseList.length}
              </div>
            </div>

            <div className="grid gap-3 p-5 md:grid-cols-2">
              <label className="block text-xs font-bold text-slate-600">Course ID<input value={course.id} onChange={(event) => updateCourse("id", event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
              <label className="block text-xs font-bold text-slate-600">Course Name<input value={course.name} onChange={(event) => updateCourse("name", event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
              <label className="block text-xs font-bold text-slate-600">Domain<select value={course.domainId} onChange={(event) => {
                const domain = contentDomains.find((item) => String(item.id) === event.target.value);
                setCourse((current) => ({ ...current, domainId: event.target.value, fieldId: "", courseCategory: domain?.domain_name ?? current.courseCategory, subject: "" }));
                setSelectedDomainId(event.target.value);
                setSelectedFieldId("");
                if (domain) setSelectedCourseCategory(domain.domain_name);
              }} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400">
                <option value="">Select domain</option>
                {contentDomains.map((domain) => (
                  <option key={domain.id} value={domain.id}>{domain.domain_name}</option>
                ))}
              </select></label>
              <label className="block text-xs font-bold text-slate-600">Field<select value={course.fieldId} onChange={(event) => {
                const field = contentFields.find((item) => String(item.id) === event.target.value);
                setCourse((current) => ({ ...current, fieldId: event.target.value, subject: field?.field_name ?? current.subject }));
                setSelectedFieldId(event.target.value);
                if (field) setSelectedSubject(field.field_name);
              }} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400">
                <option value="">Select field</option>
                {contentFields.filter((field) => !course.domainId || String(field.domain_id) === course.domainId).map((field) => (
                  <option key={field.id} value={field.id}>{field.field_name}</option>
                ))}
              </select></label>
              <label className="block text-xs font-bold text-slate-600">Domain Name<input value={course.courseCategory} onChange={(event) => updateCourse("courseCategory", event.target.value)} placeholder="Technology" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
              <label className="block text-xs font-bold text-slate-600">Field Name<input value={course.subject} onChange={(event) => updateCourse("subject", event.target.value)} placeholder="Programming" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
              <label className="block text-xs font-bold text-slate-600">Course Slug<input value={course.slug} onChange={(event) => updateCourse("slug", event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
              <label className="block text-xs font-bold text-slate-600">Folder<input value={course.folder} onChange={(event) => updateCourse("folder", event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
              <label className="block text-xs font-bold text-slate-600 md:col-span-2">Description<textarea value={course.description} onChange={(event) => updateCourse("description", event.target.value)} className="mt-1 min-h-20 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
              <label className="block text-xs font-bold text-slate-600">Subtitle<input value={course.subtitle} onChange={(event) => updateCourse("subtitle", event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
              <label className="block text-xs font-bold text-slate-600">Sidebar Logo<input value={course.logo} onChange={(event) => updateCourse("logo", event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" /></label>
            </div>
            {courseError && <div className="mx-5 mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">{courseError}</div>}

            <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4">
              <button onClick={() => setCourseModalOpen(false)} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-black text-slate-700 hover:bg-slate-50">Cancel</button>
              <button onClick={confirmCourse} disabled={courseSaving} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-black text-white hover:bg-indigo-700 disabled:opacity-60">
                {courseSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Course
              </button>
            </div>
          </section>
        </div>
      )}

    </div>
  );
}

function Editor({ block, update }: { block: LessonBlock; update: (patch: Partial<LessonBlock>) => void }) {
  if (!block) return null;
  const tableEditorRows = block.type === "table" ? parseTableRows(block.rows) : [];
  const quizItems = block.quizItems ?? [];
  const updateQuizItems = (next: LessonQuizQuestion[]) => update({ quizItems: next, questions: String(next.length) });
  const updateTableRow = (index: number, field: "operator" | "description", value: string) => {
    const next = tableEditorRows.map((row, rowIndex) => (rowIndex === index ? { ...row, [field]: value } : row));
    update({ rows: stringifyTableRows(next) });
  };
  const addTableRow = () => {
    update({ rows: stringifyTableRows([...tableEditorRows, { operator: "", description: "" }]) });
  };
  const removeTableRow = (index: number) => {
    const next = tableEditorRows.filter((_, rowIndex) => rowIndex !== index);
    update({ rows: stringifyTableRows(next.length ? next : [{ operator: "", description: "" }]) });
  };

  return (
    <div className="space-y-3">
      {block.type === "heading" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-gray-600">Level<select value={block.level ?? "2"} onChange={(event) => update({ level: event.target.value })} className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm"><option value="1">Level 1</option><option value="2">Level 2</option><option value="3">Level 3</option></select></label>
          <label className="block text-xs font-semibold text-gray-600">Alignment<select value={block.align ?? "left"} onChange={(event) => update({ align: event.target.value as LessonBlock["align"] })} className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm"><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label>
        </div>
      )}
      {["heading", "paragraph", "note", "tip", "quote"].includes(block.type) && (
        <label className="block text-xs font-semibold text-gray-600">Text<textarea value={block.text ?? ""} onChange={(event) => update({ text: event.target.value })} className="mt-1 min-h-28 w-full rounded-md border border-gray-200 px-3 py-2 text-sm" /></label>
      )}
      {block.type === "code" && (
        <label className="block text-xs font-semibold text-gray-600">Code<textarea value={block.code ?? ""} onChange={(event) => update({ code: event.target.value })} className="mt-1 min-h-32 w-full rounded-md border border-gray-200 px-3 py-2 font-mono text-sm" /></label>
      )}
      {block.type === "table" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-gray-600">Table Rows</p>
              <p className="text-[11px] font-medium text-gray-400">Edit each row directly.</p>
            </div>
            <button type="button" onClick={addTableRow} className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700">
              Add row
            </button>
          </div>

          <div className="overflow-hidden rounded-lg border border-gray-200">
            <div className="grid grid-cols-[42px_minmax(0,0.8fr)_minmax(0,1.2fr)_44px] bg-[#6878cc] px-2 py-2 text-[11px] font-bold uppercase tracking-wide text-white">
              <span>No</span>
              <span>Term</span>
              <span>Description</span>
              <span></span>
            </div>
            <div className="divide-y divide-gray-100">
              {tableEditorRows.map((row, index) => (
                <div key={index} className="grid grid-cols-[42px_minmax(0,0.8fr)_minmax(0,1.2fr)_44px] items-center gap-2 bg-white px-2 py-2">
                  <span className="text-xs font-bold text-gray-400">#{index + 1}</span>
                  <input value={row.operator} onChange={(event) => updateTableRow(index, "operator", event.target.value)} className="min-w-0 rounded-md border border-gray-200 px-2 py-1.5 text-xs font-semibold text-gray-800 outline-none focus:border-indigo-400" />
                  <input value={row.description} onChange={(event) => updateTableRow(index, "description", event.target.value)} className="min-w-0 rounded-md border border-gray-200 px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-indigo-400" />
                  <button type="button" onClick={() => removeTableRow(index)} className="flex h-8 w-8 items-center justify-center rounded-md border border-red-100 text-red-600 hover:bg-red-50" aria-label="Remove row">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {block.type === "image" && (
        <>
          <label className="block text-xs font-semibold text-gray-600">Image URL<input value={block.url ?? ""} onChange={(event) => update({ url: event.target.value })} className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm" /></label>
          <label className="block text-xs font-semibold text-gray-600">Alt text<input value={block.alt ?? ""} onChange={(event) => update({ alt: event.target.value })} className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm" /></label>
        </>
      )}
      {block.type === "quiz" && (
        <div className="space-y-4">
          <label className="block text-xs font-semibold text-gray-600">Assessment title<input value={block.title ?? ""} onChange={(event) => update({ title: event.target.value })} className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm" /></label>
          <label className="block text-xs font-semibold text-gray-600">Instructions<textarea value={block.text ?? ""} onChange={(event) => update({ text: event.target.value })} className="mt-1 min-h-16 w-full rounded-md border border-gray-200 px-3 py-2 text-sm" /></label>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-xs font-semibold text-gray-600">Difficulty<select value={block.difficulty ?? "Easy"} onChange={(event) => update({ difficulty: event.target.value as LessonBlock["difficulty"] })} className="mt-1 h-10 w-full rounded-md border border-gray-200 bg-white px-2 text-sm"><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
            <label className="block text-xs font-semibold text-gray-600">Duration<input value={block.duration ?? ""} onChange={(event) => update({ duration: event.target.value })} placeholder="5 minutes" className="mt-1 h-10 w-full rounded-md border border-gray-200 px-2 text-sm" /></label>
            <label className="block text-xs font-semibold text-gray-600">Pass score (%)<input type="number" min={0} max={100} value={block.passScore ?? "70"} onChange={(event) => update({ passScore: event.target.value })} className="mt-1 h-10 w-full rounded-md border border-gray-200 px-2 text-sm" /></label>
          </div>
          <label className="block text-xs font-semibold text-gray-600">Topics<textarea value={block.topics ?? ""} onChange={(event) => update({ topics: event.target.value })} placeholder="One topic per line" className="mt-1 min-h-16 w-full rounded-md border border-gray-200 px-3 py-2 text-sm" /></label>
          <label className="block text-xs font-semibold text-gray-600">Learning outcomes<textarea value={block.learning ?? ""} onChange={(event) => update({ learning: event.target.value })} placeholder="One outcome per line" className="mt-1 min-h-16 w-full rounded-md border border-gray-200 px-3 py-2 text-sm" /></label>

          <section aria-label="Assessment questions" className="space-y-3 border-t border-slate-200 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-sm font-semibold text-slate-800">Questions</h3><p className="mt-0.5 text-xs font-normal text-slate-500">Select the correct answer for each multiple-choice question.</p></div><button type="button" onClick={() => updateQuizItems([...quizItems, { question: "", options: ["", "", "", ""], correct: [0] }])} className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[#373dbb] px-3 text-xs font-semibold text-white hover:bg-[#2e34a4]"><Plus className="h-3.5 w-3.5" />Add question</button></div>
            {!quizItems.length && <p className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-xs text-slate-600">No authored questions yet. Add at least one before publishing this quiz.</p>}
            {quizItems.map((question, questionIndex) => (
              <article key={`${block.id}-question-${questionIndex}`} className="rounded-md border border-slate-200 bg-white p-3 sm:p-4">
                <div className="mb-3 flex items-center justify-between gap-3"><h4 className="text-xs font-semibold text-slate-700">Question {questionIndex + 1}</h4><button type="button" onClick={() => updateQuizItems(quizItems.filter((_, index) => index !== questionIndex))} aria-label={`Remove question ${questionIndex + 1}`} className="grid h-8 w-8 place-items-center rounded-md text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button></div>
                <label className="block text-xs font-medium text-slate-600">Question prompt<textarea value={question.question} onChange={(event) => updateQuizItems(quizItems.map((item, index) => index === questionIndex ? { ...item, question: event.target.value } : item))} rows={2} className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-400" /></label>
                <fieldset className="mt-3 space-y-2"><legend className="mb-2 text-xs font-medium text-slate-600">Answer options <span className="font-normal text-slate-500">(choose the correct one)</span></legend>
                  {question.options.map((option, optionIndex) => <label key={optionIndex} className={`flex min-h-10 items-center gap-2 rounded-md border px-2.5 ${question.correct.includes(optionIndex) ? "border-indigo-200 bg-indigo-50/70" : "border-slate-200 bg-white"}`}><input type="radio" name={`${block.id}-correct-${questionIndex}`} checked={question.correct.includes(optionIndex)} onChange={() => updateQuizItems(quizItems.map((item, index) => index === questionIndex ? { ...item, correct: [optionIndex] } : item))} className="accent-[#373dbb]" aria-label={`Mark option ${optionIndex + 1} correct`} /><span className="w-5 shrink-0 text-[11px] font-semibold text-slate-500">{String.fromCharCode(65 + optionIndex)}</span><input value={option} onChange={(event) => updateQuizItems(quizItems.map((item, index) => index === questionIndex ? { ...item, options: item.options.map((value, choiceIndex) => choiceIndex === optionIndex ? event.target.value : value) } : item))} placeholder={`Option ${optionIndex + 1}`} className="min-w-0 flex-1 border-0 bg-transparent px-1 py-2 text-sm outline-none placeholder:text-slate-400" /></label>)}
                </fieldset>
              </article>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}

function AccessSimpleTable({
  title,
  rows,
  addLabel,
  onAdd,
}: {
  title: string;
  rows: Array<{ id: number; main: string; sub: string; action: () => void }>;
  addLabel: string;
  onAdd: () => void;
}) {
  const Icon = title === "Role" ? UsersRound : KeyRound;

  return (
    <div className="overflow-hidden rounded-lg border border-[#dbe4ef] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e7edf4] bg-[#f8faff] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-[#eaf0fb] text-[#607b9f]"><Icon className="h-4 w-4" aria-hidden="true" /></span>
          <div><h2 className="text-sm font-semibold text-[#172033]">{title} directory</h2><p className="text-[11px] text-[#718096]">Manage platform {title.toLowerCase()} and access</p></div>
        </div>
        <button onClick={onAdd} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md bg-[#373dbb] px-3.5 text-xs font-semibold text-white transition hover:bg-[#2e34a4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#373dbb] focus-visible:ring-offset-2">
          <Plus className="h-3.5 w-3.5" />
          {addLabel}
        </button>
      </div>
      <div className="hidden grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)_80px] gap-3 border-b border-[#e7edf4] px-4 py-2.5 text-[11px] font-semibold uppercase text-[#718096] sm:grid">
        <span>ID</span><span>{title}</span><span>Details</span><span className="text-right">Action</span>
      </div>
      {rows.map((row, index) => (
        <div key={row.id} className={`grid grid-cols-1 items-center gap-2 border-b border-[#edf0f5] px-4 py-3 text-sm last:border-b-0 hover:bg-[#fafbff] sm:grid-cols-[72px_minmax(0,1fr)_minmax(0,1fr)_80px] sm:gap-3 ${index % 2 ? "bg-white" : "bg-[#fcfdff]"}`}>
          <span className="text-xs font-medium text-[#8491a7]">#{row.id}</span>
          <span className="flex min-w-0 items-center gap-2 truncate font-medium text-[#172033]"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[#f1f4fb] text-[#607b9f]"><Icon className="h-3.5 w-3.5" aria-hidden="true" /></span>{row.main}</span>
          <span className="truncate text-xs text-[#65748b]">{row.sub}</span>
          <button onClick={row.action} aria-label={`Edit ${title.toLowerCase()} ${row.main}`} className="inline-flex min-h-8 items-center justify-center gap-1.5 justify-self-start rounded-md border border-[#dbe4ef] px-2.5 text-xs font-medium text-[#526b8b] transition hover:border-[#c4c9ef] hover:bg-[#f5f6ff] hover:text-[#373dbb] sm:justify-self-end">
            <Pencil className="h-3.5 w-3.5" />Edit
          </button>
        </div>
      ))}
      {rows.length === 0 && <div className="border-t border-slate-200 bg-white px-4 py-6 text-sm font-bold text-slate-500">No {title.toLowerCase()} records yet.</div>}
    </div>
  );
}

function RenderedLessonPreview({ article, blocks }: { article: ArticleDraft; blocks: LessonBlock[] }) {
  return (
    <div className="space-y-6 text-slate-800">
      <p className="border-b border-slate-200 pb-3 text-[10px] font-bold uppercase tracking-wide text-[#373dbb]">{article.group} · Learner preview</p>
      {blocks.map((block) => (
        <RenderedBlock key={block.id} block={block} />
      ))}
    </div>
  );
}

function RenderedBlock({ block }: { block: LessonBlock }) {
  if (block.type === "heading") {
    const level = Math.min(6, Math.max(1, Number(block.level) || 2)) as 1 | 2 | 3 | 4 | 5 | 6;
    return <Heading level={level} align={block.align}>{block.text || "Heading"}</Heading>;
  }

  if (block.type === "paragraph") {
    return <Para>{block.text || "Paragraph content"}</Para>;
  }

  if (block.type === "quote") {
    return (
      <blockquote className="border-l-4 border-indigo-500 bg-indigo-50 px-5 py-4 text-base font-semibold leading-7 text-slate-800">
        {block.text || "Quote content"}
      </blockquote>
    );
  }

  if (block.type === "note" || block.type === "tip") {
    return block.type === "tip"
      ? <Tip>{block.text || "Tip content"}</Tip>
      : <Note>{block.text || "Note content"}</Note>;
  }

  if (block.type === "code") {
    return <CodeBlock code={block.code || "// Code example"} />;
  }

  if (block.type === "table") {
    const rows = parseTableRows(block.rows);
    return <MDXTable rows={rows.map((row, index) => ({ srNo: index + 1, operator: row.operator, description: row.description }))} />;
  }

  if (block.type === "image") {
    return block.url ? (
      <figure className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={block.url} alt={block.alt ?? ""} className="max-h-[360px] w-full object-cover" />
        {block.alt && <figcaption className="px-4 py-3 text-xs font-semibold text-slate-500">{block.alt}</figcaption>}
      </figure>
    ) : (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center text-sm font-bold text-slate-500">
        Image preview
      </div>
    );
  }

  if (block.type === "quiz") {
    return <QuizCard quiz={{
      title: block.title || "Lesson Check",
      difficulty: block.difficulty ?? "Easy",
      duration: block.duration || "8-12 min",
      passScore: Number(block.passScore) || 70,
      questions: block.quizItems?.length ?? (Number(block.questions) || 10),
      description: block.text || "",
      topics: lines(block.topics),
      learning: lines(block.learning),
      audience: block.audience || "Students",
    }} questionItemsData={block.quizItems === undefined ? undefined : encodeURIComponent(JSON.stringify(block.quizItems))} assessmentId={block.id} />;
  }

  return <hr className="border-slate-200" />;
}

'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import SidebarNav from './sections/SidebarNav'
import DashboardSection from './sections/DashboardSection'
import PlanGoalSection from './sections/PlanGoalSection'
import TaskBoardSection from './sections/TaskBoardSection'
import CheckInHistorySection from './sections/CheckInHistorySection'

// --- Types ---
interface SubTask {
  id: string
  title: string
  completed: boolean
}

interface Task {
  id: string
  title: string
  description: string
  priority: 'Critical' | 'High' | 'Medium' | 'Low'
  dependencies: string[]
  effort_hours: number
  assignee: string
  subtasks: SubTask[]
  progress: number
  deadline: string
  status: 'To Do' | 'In Progress' | 'Blocked' | 'Done'
  createdAt: string
}

interface CheckInSummary {
  id: string
  date: string
  summary: string
  tasks_updated: Array<{ task_id: string; title: string; previous_progress: number; new_progress: number; status: string; notes: string }>
  blockers: Array<{ task_id: string; title: string; blocker_description: string; severity: string }>
  at_risk: Array<{ task_id: string; title: string; risk_reason: string; deadline: string }>
  priorities_tomorrow: string[]
  project_health: string
  completion_rate: number
  highlights: string[]
}

// --- Constants ---
const GOAL_AGENT_ID = '69a27a4fe558069e826f03fe'
const CHECKIN_AGENT_ID = '69a27a4f99680de146f8c1c0'
const LS_TASKS_KEY = 'taskforge_tasks'
const LS_CHECKINS_KEY = 'taskforge_checkins'

// --- Sample Data ---
const SAMPLE_TASKS: Task[] = [
  { id: 'st1', title: 'Design user authentication flow', description: 'Create wireframes and UI mockups for login, registration, and password recovery screens.', priority: 'High', dependencies: [], effort_hours: 12, assignee: 'Alice', subtasks: [{ id: 'sub1', title: 'Login wireframe', completed: true }, { id: 'sub2', title: 'Registration wireframe', completed: false }], progress: 65, deadline: '2026-03-05', status: 'In Progress', createdAt: '2026-02-25T10:00:00Z' },
  { id: 'st2', title: 'Set up CI/CD pipeline', description: 'Configure automated testing and deployment pipeline using GitHub Actions.', priority: 'Critical', dependencies: [], effort_hours: 8, assignee: 'Bob', subtasks: [{ id: 'sub3', title: 'Configure GitHub Actions', completed: true }, { id: 'sub4', title: 'Set up staging environment', completed: true }], progress: 100, deadline: '2026-03-01', status: 'Done', createdAt: '2026-02-24T09:00:00Z' },
  { id: 'st3', title: 'Implement payment gateway', description: 'Integrate Stripe payment processing with subscription management.', priority: 'High', dependencies: ['st1'], effort_hours: 20, assignee: 'Charlie', subtasks: [{ id: 'sub5', title: 'Stripe SDK setup', completed: false }, { id: 'sub6', title: 'Webhook handlers', completed: false }], progress: 10, deadline: '2026-03-10', status: 'Blocked', createdAt: '2026-02-26T14:00:00Z' },
  { id: 'st4', title: 'Write API documentation', description: 'Document all REST API endpoints with request/response examples using OpenAPI spec.', priority: 'Medium', dependencies: [], effort_hours: 6, assignee: 'Alice', subtasks: [], progress: 0, deadline: '2026-03-08', status: 'To Do', createdAt: '2026-02-27T08:00:00Z' },
  { id: 'st5', title: 'Database schema optimization', description: 'Review and optimize database indexes and query performance for production load.', priority: 'Low', dependencies: [], effort_hours: 4, assignee: 'Bob', subtasks: [{ id: 'sub7', title: 'Index analysis', completed: false }], progress: 0, deadline: '2026-03-12', status: 'To Do', createdAt: '2026-02-27T11:00:00Z' },
]

const SAMPLE_CHECKINS: CheckInSummary[] = [
  { id: 'sc1', date: 'February 28, 2026', summary: 'Solid progress on authentication and CI/CD. Payment gateway blocked on auth completion. Team morale is high.', tasks_updated: [{ task_id: 'st1', title: 'Design user authentication flow', previous_progress: 50, new_progress: 65, status: 'In Progress', notes: 'Completed login wireframe, registration in progress' }, { task_id: 'st2', title: 'Set up CI/CD pipeline', previous_progress: 80, new_progress: 100, status: 'Done', notes: 'Pipeline fully operational with staging deployment' }], blockers: [{ task_id: 'st3', title: 'Implement payment gateway', blocker_description: 'Waiting for authentication flow to be finalized before integrating payment.', severity: 'High' }], at_risk: [{ task_id: 'st4', title: 'Write API documentation', risk_reason: 'Not started yet, deadline approaching in 8 days', deadline: '2026-03-08' }], priorities_tomorrow: ['Complete registration wireframe for auth flow', 'Begin API documentation outline', 'Review Stripe integration requirements'], project_health: 'At Risk', completion_rate: 35, highlights: ['CI/CD pipeline completed ahead of schedule', 'Login wireframe approved by stakeholders'] },
]

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'hsl(20, 30%, 4%)', color: 'hsl(35, 20%, 90%)' }}>
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-serif font-semibold mb-2">Something went wrong</h2>
            <p className="text-sm font-sans mb-4" style={{ color: 'hsl(35, 20%, 55%)' }}>{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 rounded-lg text-sm font-sans" style={{ backgroundColor: 'hsl(36, 60%, 31%)', color: 'hsl(20, 30%, 4%)' }}>
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Main Page ---
export default function Page() {
  const [activeSection, setActiveSection] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [tasks, setTasks] = useState<Task[]>([])
  const [checkInHistory, setCheckInHistory] = useState<CheckInSummary[]>([])
  const [goalLoading, setGoalLoading] = useState(false)
  const [checkInLoading, setCheckInLoading] = useState(false)
  const [sampleMode, setSampleMode] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    setMounted(true)
    try {
      const storedTasks = localStorage.getItem(LS_TASKS_KEY)
      if (storedTasks) {
        const parsed = JSON.parse(storedTasks)
        if (Array.isArray(parsed)) setTasks(parsed)
      }
      const storedCheckins = localStorage.getItem(LS_CHECKINS_KEY)
      if (storedCheckins) {
        const parsed = JSON.parse(storedCheckins)
        if (Array.isArray(parsed)) setCheckInHistory(parsed)
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Save to localStorage on change
  useEffect(() => {
    if (!mounted) return
    try { localStorage.setItem(LS_TASKS_KEY, JSON.stringify(tasks)) } catch { /* */ }
  }, [tasks, mounted])

  useEffect(() => {
    if (!mounted) return
    try { localStorage.setItem(LS_CHECKINS_KEY, JSON.stringify(checkInHistory)) } catch { /* */ }
  }, [checkInHistory, mounted])

  const displayTasks = sampleMode ? SAMPLE_TASKS : tasks
  const displayCheckIns = sampleMode ? SAMPLE_CHECKINS : checkInHistory

  // Goal Decomposition Agent call
  const handleGoalAgent = useCallback(async (message: string) => {
    setGoalLoading(true)
    try {
      const result = await callAIAgent(message, GOAL_AGENT_ID)
      if (result?.success) {
        const agentResult = result?.response?.result
        const agentTasks = Array.isArray(agentResult?.tasks) ? agentResult.tasks : []
        return {
          tasks: agentTasks.map((t: Record<string, unknown>) => ({
            id: (t?.id as string) ?? `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            title: (t?.title as string) ?? 'Untitled Task',
            description: (t?.description as string) ?? '',
            priority: (t?.priority as string) ?? 'Medium',
            dependencies: Array.isArray(t?.dependencies) ? t.dependencies as string[] : [],
            effort_hours: typeof t?.effort_hours === 'number' ? t.effort_hours : 0,
            assignee: (t?.assignee as string) ?? '',
            subtasks: Array.isArray(t?.subtasks) ? (t.subtasks as SubTask[]) : [],
            progress: typeof t?.progress === 'number' ? t.progress : 0,
            deadline: (t?.deadline as string) ?? '',
            status: (t?.status as string) ?? 'To Do',
            createdAt: new Date().toISOString(),
          })),
          summary: (agentResult?.summary as string) ?? '',
          total_effort_hours: typeof agentResult?.total_effort_hours === 'number' ? agentResult.total_effort_hours : 0,
          task_count: typeof agentResult?.task_count === 'number' ? agentResult.task_count : 0,
        }
      }
      return null
    } catch {
      return null
    } finally {
      setGoalLoading(false)
    }
  }, [])

  // Save tasks from Plan Goal to board
  const handleSaveToBoard = useCallback((newTasks: Task[]) => {
    setTasks(prev => [...prev, ...newTasks])
  }, [])

  // Update single task
  const handleUpdateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
  }, [])

  // Daily Check-In Agent call
  const handleStartCheckIn = useCallback(async () => {
    const activeTasks = displayTasks.filter(t => t.status !== 'Done')
    if (activeTasks.length === 0) return
    setCheckInLoading(true)
    try {
      const message = `Here are my current active tasks: ${JSON.stringify(activeTasks.map(t => ({ id: t.id, title: t.title, status: t.status, progress: t.progress, deadline: t.deadline, assignee: t.assignee })))}. Please conduct a daily check-in and provide a summary.`
      const result = await callAIAgent(message, CHECKIN_AGENT_ID)
      if (result?.success) {
        const agentResult = result?.response?.result
        const newCheckIn: CheckInSummary = {
          id: `ci_${Date.now()}`,
          date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
          summary: (agentResult?.summary as string) ?? 'Check-in completed.',
          tasks_updated: Array.isArray(agentResult?.tasks_updated) ? agentResult.tasks_updated : [],
          blockers: Array.isArray(agentResult?.blockers) ? agentResult.blockers : [],
          at_risk: Array.isArray(agentResult?.at_risk) ? agentResult.at_risk : [],
          priorities_tomorrow: Array.isArray(agentResult?.priorities_tomorrow) ? agentResult.priorities_tomorrow : [],
          project_health: (agentResult?.project_health as string) ?? 'N/A',
          completion_rate: typeof agentResult?.completion_rate === 'number' ? agentResult.completion_rate : 0,
          highlights: Array.isArray(agentResult?.highlights) ? agentResult.highlights : [],
        }
        setCheckInHistory(prev => [newCheckIn, ...prev])
        setActiveSection('history')
      }
    } catch {
      // error handled silently
    } finally {
      setCheckInLoading(false)
    }
  }, [displayTasks])

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'hsl(20, 30%, 4%)' }}>
        <div className="w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: 'hsl(36, 60%, 31%)', borderTopColor: 'transparent' }} />
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen" style={{ backgroundColor: 'hsl(20, 30%, 4%)', color: 'hsl(35, 20%, 90%)' }}>
        <SidebarNav
          activeSection={activeSection}
          onNavigate={setActiveSection}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(p => !p)}
          taskCount={displayTasks.length}
          checkInCount={displayCheckIns.length}
        />

        <main className={`transition-all duration-300 min-h-screen ${sidebarCollapsed ? 'ml-16' : 'ml-60'}`}>
          <div className="px-6 lg:px-8 py-6">
            {/* Top bar with sample toggle */}
            <div className="flex items-center justify-end mb-6">
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs font-sans cursor-pointer" style={{ color: 'hsl(35, 20%, 55%)' }}>
                  Sample Data
                </Label>
                <Switch
                  id="sample-toggle"
                  checked={sampleMode}
                  onCheckedChange={setSampleMode}
                />
              </div>
            </div>

            {/* Active Section */}
            {activeSection === 'dashboard' && (
              <DashboardSection
                tasks={displayTasks}
                checkInHistory={displayCheckIns}
                onNavigate={setActiveSection}
                onStartCheckIn={handleStartCheckIn}
                checkInLoading={checkInLoading}
              />
            )}

            {activeSection === 'plan' && (
              <PlanGoalSection
                onSaveToBoard={handleSaveToBoard}
                onCallAgent={handleGoalAgent}
                loading={goalLoading}
              />
            )}

            {activeSection === 'board' && (
              <TaskBoardSection
                tasks={displayTasks}
                onUpdateTask={handleUpdateTask}
              />
            )}

            {activeSection === 'history' && (
              <CheckInHistorySection
                checkInHistory={displayCheckIns}
              />
            )}
          </div>
        </main>
      </div>
    </ErrorBoundary>
  )
}

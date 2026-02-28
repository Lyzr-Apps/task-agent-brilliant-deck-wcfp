'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { FiTarget, FiLayout, FiAlertTriangle, FiCheckCircle, FiClock, FiPlay, FiArrowRight } from 'react-icons/fi'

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

interface DashboardSectionProps {
  tasks: Task[]
  checkInHistory: CheckInSummary[]
  onNavigate: (section: string) => void
  onStartCheckIn: () => void
  checkInLoading: boolean
}

const PRIORITY_COLORS: Record<string, string> = {
  Critical: 'hsl(0 63% 31%)',
  High: 'hsl(27 61% 35%)',
  Medium: 'hsl(36 60% 31%)',
  Low: 'hsl(20 45% 45%)',
}

export default function DashboardSection({ tasks, checkInHistory, onNavigate, onStartCheckIn, checkInLoading }: DashboardSectionProps) {
  const totalTasks = tasks.length
  const inProgress = tasks.filter(t => t.status === 'In Progress').length
  const blocked = tasks.filter(t => t.status === 'Blocked').length
  const completed = tasks.filter(t => t.status === 'Done').length
  const completionRate = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0

  const now = new Date()
  const sevenDaysOut = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const upcomingTasks = tasks.filter(t => {
    if (!t.deadline || t.status === 'Done') return false
    try {
      const dl = new Date(t.deadline)
      return dl >= now && dl <= sevenDaysOut
    } catch { return false }
  }).sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())

  const latestCheckIn = checkInHistory.length > 0 ? checkInHistory[0] : null

  const metrics = [
    { label: 'Total Tasks', value: totalTasks, icon: FiLayout, color: 'hsl(36 60% 31%)' },
    { label: 'In Progress', value: inProgress, icon: FiPlay, color: 'hsl(27 61% 35%)' },
    { label: 'Blocked', value: blocked, icon: FiAlertTriangle, color: 'hsl(0 63% 31%)' },
    { label: 'Completed', value: completed, icon: FiCheckCircle, color: 'hsl(30 50% 40%)' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold" style={{ color: 'hsl(35 20% 90%)' }}>Dashboard</h2>
          <p className="text-sm font-sans mt-1" style={{ color: 'hsl(35 20% 55%)' }}>Overview of your project status</p>
        </div>
        {totalTasks > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-sans" style={{ color: 'hsl(35 20% 55%)' }}>Overall: {completionRate}%</span>
            <Progress value={completionRate} className="w-32 h-2" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon
          return (
            <Card key={m.label} className="border" style={{ backgroundColor: 'hsl(20 25% 7%)', borderColor: 'hsl(20 18% 16%)' }}>
              <CardContent className="pt-5 pb-4 px-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: `${m.color}20` }}>
                    <Icon size={18} style={{ color: m.color }} />
                  </div>
                  <span className="font-serif text-2xl font-semibold" style={{ color: 'hsl(35 20% 90%)' }}>{m.value}</span>
                </div>
                <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 55%)' }}>{m.label}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border" style={{ backgroundColor: 'hsl(20 25% 7%)', borderColor: 'hsl(20 18% 16%)' }}>
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-lg" style={{ color: 'hsl(35 20% 90%)' }}>Recent Check-In</CardTitle>
          </CardHeader>
          <CardContent>
            {latestCheckIn ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-sans" style={{ color: 'hsl(35 20% 55%)' }}>
                  <FiClock size={12} />
                  <span>{latestCheckIn.date}</span>
                  <Badge variant="outline" className="ml-auto text-xs" style={{ borderColor: 'hsl(36 60% 31%)', color: 'hsl(36 60% 31%)' }}>
                    {latestCheckIn.project_health ?? 'N/A'}
                  </Badge>
                </div>
                <p className="text-sm font-sans leading-relaxed" style={{ color: 'hsl(35 20% 75%)', lineHeight: '1.65' }}>
                  {latestCheckIn.summary ?? 'No summary available.'}
                </p>
                {Array.isArray(latestCheckIn.highlights) && latestCheckIn.highlights.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-sans font-medium" style={{ color: 'hsl(35 20% 55%)' }}>Highlights:</p>
                    {latestCheckIn.highlights.map((h, i) => (
                      <p key={i} className="text-xs font-sans flex items-start gap-1.5" style={{ color: 'hsl(35 20% 70%)' }}>
                        <FiCheckCircle size={11} className="mt-0.5 shrink-0" style={{ color: 'hsl(30 50% 40%)' }} />
                        {h}
                      </p>
                    ))}
                  </div>
                )}
                <Button variant="ghost" size="sm" onClick={() => onNavigate('history')} className="mt-2 text-xs" style={{ color: 'hsl(36 60% 31%)' }}>
                  View all check-ins <FiArrowRight size={12} className="ml-1" />
                </Button>
              </div>
            ) : (
              <div className="text-center py-6">
                <FiClock size={28} className="mx-auto mb-2" style={{ color: 'hsl(35 20% 30%)' }} />
                <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 45%)' }}>No check-ins yet</p>
                <p className="text-xs font-sans mt-1" style={{ color: 'hsl(35 20% 35%)' }}>Start a check-in to track progress</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border" style={{ backgroundColor: 'hsl(20 25% 7%)', borderColor: 'hsl(20 18% 16%)' }}>
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-lg" style={{ color: 'hsl(35 20% 90%)' }}>Upcoming Deadlines</CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingTasks.length > 0 ? (
              <div className="space-y-3">
                {upcomingTasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="flex items-center justify-between py-2 border-b last:border-b-0" style={{ borderColor: 'hsl(20 18% 12%)' }}>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-sans truncate" style={{ color: 'hsl(35 20% 85%)' }}>{task.title}</p>
                      <p className="text-xs font-sans" style={{ color: 'hsl(35 20% 50%)' }}>{task.assignee}</p>
                    </div>
                    <div className="flex items-center gap-2 ml-3 shrink-0">
                      <Badge variant="outline" className="text-xs" style={{ borderColor: PRIORITY_COLORS[task.priority] ?? 'hsl(36 60% 31%)', color: PRIORITY_COLORS[task.priority] ?? 'hsl(36 60% 31%)' }}>
                        {task.priority}
                      </Badge>
                      <span className="text-xs font-sans" style={{ color: 'hsl(35 20% 50%)' }}>{task.deadline}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FiTarget size={28} className="mx-auto mb-2" style={{ color: 'hsl(35 20% 30%)' }} />
                <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 45%)' }}>No upcoming deadlines</p>
                <p className="text-xs font-sans mt-1" style={{ color: 'hsl(35 20% 35%)' }}>Plan a goal to create tasks</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          onClick={onStartCheckIn}
          disabled={checkInLoading || tasks.length === 0}
          className="font-sans text-sm px-6 py-2.5 rounded-lg transition-all"
          style={{ backgroundColor: 'hsl(36 60% 31%)', color: 'hsl(20 30% 4%)' }}
        >
          {checkInLoading ? (
            <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> Running Check-In...</span>
          ) : (
            <span className="flex items-center gap-2"><FiPlay size={14} /> Start Daily Check-In</span>
          )}
        </Button>
        <Button variant="outline" onClick={() => onNavigate('plan')} className="font-sans text-sm rounded-lg" style={{ borderColor: 'hsl(20 18% 20%)', color: 'hsl(35 20% 75%)' }}>
          <FiTarget size={14} className="mr-2" /> Plan New Goal
        </Button>
        <Button variant="outline" onClick={() => onNavigate('board')} className="font-sans text-sm rounded-lg" style={{ borderColor: 'hsl(20 18% 20%)', color: 'hsl(35 20% 75%)' }}>
          <FiLayout size={14} className="mr-2" /> View Board
        </Button>
      </div>
    </div>
  )
}

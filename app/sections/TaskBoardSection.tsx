'use client'

import React, { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiFilter, FiX, FiUser, FiClock, FiCheckCircle, FiAlertTriangle, FiChevronDown, FiChevronUp } from 'react-icons/fi'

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

interface TaskBoardSectionProps {
  tasks: Task[]
  onUpdateTask: (id: string, updates: Partial<Task>) => void
}

const COLUMNS: Array<Task['status']> = ['To Do', 'In Progress', 'Blocked', 'Done']

const PRIORITY_COLORS: Record<string, string> = {
  Critical: 'hsl(0 63% 31%)',
  High: 'hsl(27 61% 35%)',
  Medium: 'hsl(36 60% 31%)',
  Low: 'hsl(20 45% 45%)',
}

const STATUS_COLORS: Record<string, string> = {
  'To Do': 'hsl(35 20% 55%)',
  'In Progress': 'hsl(36 60% 31%)',
  'Blocked': 'hsl(0 63% 31%)',
  'Done': 'hsl(30 50% 40%)',
}

export default function TaskBoardSection({ tasks, onUpdateTask }: TaskBoardSectionProps) {
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [filterAssignee, setFilterAssignee] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  const assignees = useMemo(() => {
    const set = new Set<string>()
    tasks.forEach(t => { if (t.assignee) set.add(t.assignee) })
    return Array.from(set)
  }, [tasks])

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false
      if (filterAssignee && t.assignee !== filterAssignee) return false
      return true
    })
  }, [tasks, filterPriority, filterAssignee])

  const getColumnTasks = (status: Task['status']) => filteredTasks.filter(t => t.status === status)

  const handleStatusChange = (taskId: string, newStatus: Task['status']) => {
    onUpdateTask(taskId, { status: newStatus })
    if (selectedTask?.id === taskId) {
      setSelectedTask(prev => prev ? { ...prev, status: newStatus } : null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold" style={{ color: 'hsl(35 20% 90%)' }}>Task Board</h2>
          <p className="text-sm font-sans mt-1" style={{ color: 'hsl(35 20% 55%)' }}>{tasks.length} tasks across {COLUMNS.length} columns</p>
        </div>
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="font-sans text-sm rounded-lg" style={{ borderColor: 'hsl(20 18% 20%)', color: 'hsl(35 20% 75%)' }}>
          <FiFilter size={14} className="mr-2" /> Filters {showFilters ? <FiChevronUp size={14} className="ml-1" /> : <FiChevronDown size={14} className="ml-1" />}
        </Button>
      </div>

      {showFilters && (
        <Card className="border" style={{ backgroundColor: 'hsl(20 25% 7%)', borderColor: 'hsl(20 18% 16%)' }}>
          <CardContent className="pt-4 pb-3 px-4">
            <div className="flex flex-wrap gap-3 items-end">
              <div>
                <label className="text-xs font-sans block mb-1" style={{ color: 'hsl(35 20% 55%)' }}>Priority</label>
                <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} className="text-sm px-3 py-1.5 rounded-lg border" style={{ backgroundColor: 'hsl(20 20% 10%)', borderColor: 'hsl(20 18% 20%)', color: 'hsl(35 20% 85%)' }}>
                  <option value="all">All Priorities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-sans block mb-1" style={{ color: 'hsl(35 20% 55%)' }}>Assignee</label>
                <select value={filterAssignee} onChange={(e) => setFilterAssignee(e.target.value)} className="text-sm px-3 py-1.5 rounded-lg border" style={{ backgroundColor: 'hsl(20 20% 10%)', borderColor: 'hsl(20 18% 20%)', color: 'hsl(35 20% 85%)' }}>
                  <option value="">All Assignees</option>
                  {assignees.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              {(filterPriority !== 'all' || filterAssignee) && (
                <Button variant="ghost" size="sm" onClick={() => { setFilterPriority('all'); setFilterAssignee('') }} className="text-xs" style={{ color: 'hsl(36 60% 31%)' }}>
                  Clear filters
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {tasks.length === 0 ? (
        <div className="text-center py-20">
          <FiAlertTriangle size={36} className="mx-auto mb-3" style={{ color: 'hsl(35 20% 25%)' }} />
          <p className="text-base font-sans" style={{ color: 'hsl(35 20% 50%)' }}>No tasks on the board yet</p>
          <p className="text-sm font-sans mt-1" style={{ color: 'hsl(35 20% 35%)' }}>Go to Plan Goal to generate tasks from your project goals</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLUMNS.map((col) => {
            const colTasks = getColumnTasks(col)
            return (
              <div key={col}>
                <div className="flex items-center gap-2 mb-3 px-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[col] }} />
                  <h3 className="font-sans text-sm font-medium" style={{ color: 'hsl(35 20% 75%)' }}>{col}</h3>
                  <span className="text-xs font-sans ml-auto px-1.5 py-0.5 rounded-full" style={{ backgroundColor: 'hsl(20 18% 15%)', color: 'hsl(35 20% 55%)' }}>
                    {colTasks.length}
                  </span>
                </div>
                <ScrollArea style={{ maxHeight: '520px' }}>
                  <div className="space-y-2 pr-1">
                    {colTasks.map((task) => (
                      <Card key={task.id} className="border cursor-pointer hover:border-opacity-50 transition-colors" style={{ backgroundColor: 'hsl(20 25% 8%)', borderColor: 'hsl(20 18% 16%)' }} onClick={() => setSelectedTask(task)}>
                        <CardContent className="pt-3 pb-2.5 px-3">
                          <div className="flex items-start justify-between mb-1.5">
                            <h4 className="font-sans text-sm font-medium leading-tight" style={{ color: 'hsl(35 20% 88%)' }}>{task.title}</h4>
                            <Badge variant="outline" className="text-[10px] shrink-0 ml-1" style={{ borderColor: PRIORITY_COLORS[task.priority] ?? 'hsl(36 60% 31%)', color: PRIORITY_COLORS[task.priority] ?? 'hsl(36 60% 31%)' }}>
                              {task.priority}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 text-xs font-sans mb-2" style={{ color: 'hsl(35 20% 50%)' }}>
                            <span className="flex items-center gap-1"><FiUser size={10} /> {task.assignee || 'Unassigned'}</span>
                            {task.deadline && <span className="flex items-center gap-1"><FiClock size={10} /> {task.deadline}</span>}
                          </div>
                          <Progress value={task.progress ?? 0} className="h-1" />
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-[10px] font-sans" style={{ color: 'hsl(35 20% 45%)' }}>{task.progress ?? 0}%</span>
                            {Array.isArray(task.subtasks) && task.subtasks.length > 0 && (
                              <span className="text-[10px] font-sans flex items-center gap-0.5" style={{ color: 'hsl(35 20% 45%)' }}>
                                <FiCheckCircle size={9} /> {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )
          })}
        </div>
      )}

      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }} onClick={() => setSelectedTask(null)}>
          <Card className="w-full max-w-lg mx-4 border" style={{ backgroundColor: 'hsl(20 25% 7%)', borderColor: 'hsl(20 18% 16%)' }} onClick={(e) => e.stopPropagation()}>
            <CardHeader className="pb-3 flex flex-row items-start justify-between">
              <div>
                <CardTitle className="font-serif text-lg" style={{ color: 'hsl(35 20% 90%)' }}>{selectedTask.title}</CardTitle>
                <Badge variant="outline" className="text-xs mt-1" style={{ borderColor: PRIORITY_COLORS[selectedTask.priority] ?? 'hsl(36 60% 31%)', color: PRIORITY_COLORS[selectedTask.priority] ?? 'hsl(36 60% 31%)' }}>
                  {selectedTask.priority}
                </Badge>
              </div>
              <button onClick={() => setSelectedTask(null)} className="p-1" style={{ color: 'hsl(35 20% 55%)' }}><FiX size={18} /></button>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 75%)', lineHeight: '1.65' }}>{selectedTask.description}</p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-sans block mb-1" style={{ color: 'hsl(35 20% 55%)' }}>Assignee</label>
                  <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 85%)' }}>{selectedTask.assignee || 'Unassigned'}</p>
                </div>
                <div>
                  <label className="text-xs font-sans block mb-1" style={{ color: 'hsl(35 20% 55%)' }}>Effort</label>
                  <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 85%)' }}>{selectedTask.effort_hours ?? 0} hours</p>
                </div>
                <div>
                  <label className="text-xs font-sans block mb-1" style={{ color: 'hsl(35 20% 55%)' }}>Deadline</label>
                  <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 85%)' }}>{selectedTask.deadline || 'Not set'}</p>
                </div>
                <div>
                  <label className="text-xs font-sans block mb-1" style={{ color: 'hsl(35 20% 55%)' }}>Progress</label>
                  <div className="flex items-center gap-2">
                    <Progress value={selectedTask.progress ?? 0} className="h-2 flex-1" />
                    <span className="text-xs font-sans" style={{ color: 'hsl(35 20% 70%)' }}>{selectedTask.progress ?? 0}%</span>
                  </div>
                </div>
              </div>

              {Array.isArray(selectedTask.dependencies) && selectedTask.dependencies.length > 0 && (
                <div>
                  <label className="text-xs font-sans block mb-1" style={{ color: 'hsl(35 20% 55%)' }}>Dependencies</label>
                  <div className="flex flex-wrap gap-1">
                    {selectedTask.dependencies.map((dep, i) => (
                      <Badge key={i} variant="outline" className="text-xs" style={{ borderColor: 'hsl(20 18% 22%)', color: 'hsl(35 20% 65%)' }}>{dep}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(selectedTask.subtasks) && selectedTask.subtasks.length > 0 && (
                <div>
                  <label className="text-xs font-sans block mb-1" style={{ color: 'hsl(35 20% 55%)' }}>Subtasks</label>
                  <div className="space-y-1">
                    {selectedTask.subtasks.map((st) => (
                      <div key={st.id} className="flex items-center gap-2 text-sm font-sans" style={{ color: st.completed ? 'hsl(30 50% 40%)' : 'hsl(35 20% 70%)' }}>
                        <FiCheckCircle size={12} />
                        <span className={st.completed ? 'line-through' : ''}>{st.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-sans block mb-1" style={{ color: 'hsl(35 20% 55%)' }}>Change Status</label>
                <div className="flex flex-wrap gap-2">
                  {COLUMNS.map((s) => (
                    <Button key={s} variant={selectedTask.status === s ? 'default' : 'outline'} size="sm" onClick={() => handleStatusChange(selectedTask.id, s)} className="text-xs rounded-lg" style={selectedTask.status === s ? { backgroundColor: STATUS_COLORS[s], color: 'hsl(20 30% 4%)' } : { borderColor: 'hsl(20 18% 22%)', color: 'hsl(35 20% 65%)' }}>
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

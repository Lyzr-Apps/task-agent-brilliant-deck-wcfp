'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FiSend, FiSave, FiEdit2, FiCheckCircle, FiClock, FiUser, FiAlertTriangle } from 'react-icons/fi'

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

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

interface PlanGoalSectionProps {
  onSaveToBoard: (tasks: Task[]) => void
  onCallAgent: (message: string) => Promise<{ tasks: Task[]; summary: string; total_effort_hours: number; task_count: number } | null>
  loading: boolean
}

const PRIORITY_COLORS: Record<string, string> = {
  Critical: 'hsl(0 63% 31%)',
  High: 'hsl(27 61% 35%)',
  Medium: 'hsl(36 60% 31%)',
  Low: 'hsl(20 45% 45%)',
}

export default function PlanGoalSection({ onSaveToBoard, onCallAgent, loading }: PlanGoalSectionProps) {
  const [goalText, setGoalText] = useState('')
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([])
  const [generatedTasks, setGeneratedTasks] = useState<Task[]>([])
  const [planSummary, setPlanSummary] = useState('')
  const [totalEffort, setTotalEffort] = useState(0)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<Task>>({})
  const [error, setError] = useState('')

  const handleSend = async () => {
    if (!goalText.trim() || loading) return
    setError('')
    const userMsg: ChatMessage = { role: 'user', content: goalText, timestamp: new Date().toLocaleTimeString() }
    setChatHistory(prev => [...prev, userMsg])
    const currentGoal = goalText
    setGoalText('')

    const result = await onCallAgent(currentGoal)
    if (result) {
      const tasks = Array.isArray(result.tasks) ? result.tasks.map(t => ({
        ...t,
        priority: (['Critical', 'High', 'Medium', 'Low'].includes(t.priority) ? t.priority : 'Medium') as Task['priority'],
        status: (['To Do', 'In Progress', 'Blocked', 'Done'].includes(t.status) ? t.status : 'To Do') as Task['status'],
        subtasks: Array.isArray(t.subtasks) ? t.subtasks : [],
        dependencies: Array.isArray(t.dependencies) ? t.dependencies : [],
        createdAt: new Date().toISOString(),
      })) : []
      setGeneratedTasks(tasks)
      setPlanSummary(result.summary ?? '')
      setTotalEffort(result.total_effort_hours ?? 0)
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: result.summary || `Generated ${tasks.length} tasks with ${result.total_effort_hours ?? 0} total estimated hours.`,
        timestamp: new Date().toLocaleTimeString(),
      }
      setChatHistory(prev => [...prev, assistantMsg])
    } else {
      setError('Failed to decompose goal. Please try again.')
      const errMsg: ChatMessage = { role: 'assistant', content: 'Sorry, I could not process that goal. Please try again.', timestamp: new Date().toLocaleTimeString() }
      setChatHistory(prev => [...prev, errMsg])
    }
  }

  const handleSave = () => {
    if (generatedTasks.length === 0) return
    onSaveToBoard(generatedTasks)
    setGeneratedTasks([])
    setPlanSummary('')
    setTotalEffort(0)
    const sysMsg: ChatMessage = { role: 'assistant', content: `Saved ${generatedTasks.length} tasks to your board. Navigate to Task Board to view them.`, timestamp: new Date().toLocaleTimeString() }
    setChatHistory(prev => [...prev, sysMsg])
  }

  const startEdit = (task: Task) => {
    setEditingId(task.id)
    setEditForm({ assignee: task.assignee, deadline: task.deadline, priority: task.priority })
  }

  const saveEdit = (id: string) => {
    setGeneratedTasks(prev => prev.map(t => t.id === id ? { ...t, ...editForm } as Task : t))
    setEditingId(null)
    setEditForm({})
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold" style={{ color: 'hsl(35 20% 90%)' }}>Plan Goal</h2>
        <p className="text-sm font-sans mt-1" style={{ color: 'hsl(35 20% 55%)' }}>Describe your goal and the AI will break it into actionable tasks</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border flex flex-col" style={{ backgroundColor: 'hsl(20 25% 7%)', borderColor: 'hsl(20 18% 16%)', minHeight: '500px' }}>
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-lg" style={{ color: 'hsl(35 20% 90%)' }}>Goal Decomposition</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <ScrollArea className="flex-1 mb-4 pr-2" style={{ maxHeight: '350px' }}>
              <div className="space-y-3">
                {chatHistory.length === 0 && (
                  <div className="text-center py-10">
                    <FiSend size={28} className="mx-auto mb-3" style={{ color: 'hsl(35 20% 30%)' }} />
                    <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 50%)' }}>Describe your project goal</p>
                    <p className="text-xs font-sans mt-1" style={{ color: 'hsl(35 20% 35%)' }}>e.g. "Launch a new e-commerce website by Q2"</p>
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className="max-w-[85%] px-3 py-2 rounded-lg text-sm font-sans" style={{
                      backgroundColor: msg.role === 'user' ? 'hsl(36 60% 31% / 0.2)' : 'hsl(20 18% 12%)',
                      color: 'hsl(35 20% 85%)',
                      lineHeight: '1.65',
                    }}>
                      <p>{msg.content}</p>
                      <p className="text-xs mt-1" style={{ color: 'hsl(35 20% 40%)' }}>{msg.timestamp}</p>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-start">
                    <div className="px-3 py-2 rounded-lg" style={{ backgroundColor: 'hsl(20 18% 12%)' }}>
                      <div className="flex gap-1">
                        <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'hsl(36 60% 31%)', animationDelay: '0ms' }} />
                        <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'hsl(36 60% 31%)', animationDelay: '150ms' }} />
                        <span className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: 'hsl(36 60% 31%)', animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
            {error && <p className="text-xs font-sans mb-2" style={{ color: 'hsl(0 63% 50%)' }}>{error}</p>}
            <div className="flex gap-2">
              <Textarea
                placeholder="Describe your project goal..."
                value={goalText}
                onChange={(e) => setGoalText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                rows={2}
                className="flex-1 text-sm font-sans resize-none border rounded-lg"
                style={{ backgroundColor: 'hsl(20 20% 10%)', borderColor: 'hsl(20 18% 20%)', color: 'hsl(35 20% 85%)' }}
              />
              <Button onClick={handleSend} disabled={loading || !goalText.trim()} className="self-end rounded-lg px-4" style={{ backgroundColor: 'hsl(36 60% 31%)', color: 'hsl(20 30% 4%)' }}>
                <FiSend size={16} />
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {planSummary && (
            <Card className="border" style={{ backgroundColor: 'hsl(20 25% 7%)', borderColor: 'hsl(20 18% 16%)' }}>
              <CardContent className="pt-4 pb-3 px-5">
                <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 80%)', lineHeight: '1.65' }}>{planSummary}</p>
                <div className="flex gap-4 mt-3">
                  <span className="text-xs font-sans" style={{ color: 'hsl(35 20% 55%)' }}>{generatedTasks.length} tasks</span>
                  <span className="text-xs font-sans" style={{ color: 'hsl(35 20% 55%)' }}>{totalEffort}h total effort</span>
                </div>
              </CardContent>
            </Card>
          )}

          <ScrollArea style={{ maxHeight: '450px' }}>
            <div className="space-y-3 pr-2">
              {generatedTasks.length === 0 && !loading && (
                <div className="text-center py-16">
                  <FiCheckCircle size={32} className="mx-auto mb-3" style={{ color: 'hsl(35 20% 25%)' }} />
                  <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 45%)' }}>Generated tasks will appear here</p>
                </div>
              )}
              {generatedTasks.map((task) => (
                <Card key={task.id} className="border" style={{ backgroundColor: 'hsl(20 25% 8%)', borderColor: 'hsl(20 18% 16%)' }}>
                  <CardContent className="pt-4 pb-3 px-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-sans text-sm font-medium" style={{ color: 'hsl(35 20% 88%)' }}>{task.title}</h4>
                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="text-xs" style={{ borderColor: PRIORITY_COLORS[task.priority] ?? 'hsl(36 60% 31%)', color: PRIORITY_COLORS[task.priority] ?? 'hsl(36 60% 31%)' }}>
                          {task.priority}
                        </Badge>
                        <button onClick={() => editingId === task.id ? saveEdit(task.id) : startEdit(task)} className="p-1 rounded hover:bg-white/5 transition-colors" style={{ color: 'hsl(35 20% 55%)' }}>
                          <FiEdit2 size={12} />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs font-sans mb-2" style={{ color: 'hsl(35 20% 60%)', lineHeight: '1.65' }}>{task.description}</p>
                    {editingId === task.id ? (
                      <div className="space-y-2 mt-2 p-2 rounded-lg" style={{ backgroundColor: 'hsl(20 18% 10%)' }}>
                        <Input value={editForm.assignee ?? ''} onChange={(e) => setEditForm(prev => ({ ...prev, assignee: e.target.value }))} placeholder="Assignee" className="text-xs h-7 border" style={{ backgroundColor: 'hsl(20 20% 12%)', borderColor: 'hsl(20 18% 20%)', color: 'hsl(35 20% 85%)' }} />
                        <Input value={editForm.deadline ?? ''} onChange={(e) => setEditForm(prev => ({ ...prev, deadline: e.target.value }))} placeholder="Deadline" className="text-xs h-7 border" style={{ backgroundColor: 'hsl(20 20% 12%)', borderColor: 'hsl(20 18% 20%)', color: 'hsl(35 20% 85%)' }} />
                        <select value={editForm.priority ?? 'Medium'} onChange={(e) => setEditForm(prev => ({ ...prev, priority: e.target.value as Task['priority'] }))} className="w-full text-xs px-2 py-1 rounded border" style={{ backgroundColor: 'hsl(20 20% 12%)', borderColor: 'hsl(20 18% 20%)', color: 'hsl(35 20% 85%)' }}>
                          <option value="Critical">Critical</option>
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                        <Button size="sm" onClick={() => saveEdit(task.id)} className="text-xs h-7" style={{ backgroundColor: 'hsl(36 60% 31%)', color: 'hsl(20 30% 4%)' }}>Save</Button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-3 text-xs font-sans" style={{ color: 'hsl(35 20% 50%)' }}>
                        <span className="flex items-center gap-1"><FiUser size={11} /> {task.assignee || 'Unassigned'}</span>
                        <span className="flex items-center gap-1"><FiClock size={11} /> {task.effort_hours ?? 0}h</span>
                        {task.deadline && <span className="flex items-center gap-1"><FiAlertTriangle size={11} /> {task.deadline}</span>}
                      </div>
                    )}
                    {Array.isArray(task.subtasks) && task.subtasks.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {task.subtasks.map((st) => (
                          <div key={st.id} className="flex items-center gap-1.5 text-xs" style={{ color: st.completed ? 'hsl(30 50% 40%)' : 'hsl(35 20% 55%)' }}>
                            <FiCheckCircle size={10} />
                            <span className={st.completed ? 'line-through' : ''}>{st.title}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <Progress value={task.progress ?? 0} className="mt-2 h-1.5" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>

          {generatedTasks.length > 0 && (
            <Button onClick={handleSave} className="w-full font-sans text-sm rounded-lg py-2.5" style={{ backgroundColor: 'hsl(36 60% 31%)', color: 'hsl(20 30% 4%)' }}>
              <FiSave size={14} className="mr-2" /> Save {generatedTasks.length} Tasks to Board
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

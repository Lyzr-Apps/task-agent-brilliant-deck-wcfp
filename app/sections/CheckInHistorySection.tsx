'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { FiClock, FiChevronDown, FiChevronUp, FiAlertTriangle, FiCheckCircle, FiArrowRight } from 'react-icons/fi'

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

interface CheckInHistorySectionProps {
  checkInHistory: CheckInSummary[]
}

const HEALTH_COLORS: Record<string, string> = {
  'On Track': 'hsl(30 50% 40%)',
  'At Risk': 'hsl(27 61% 35%)',
  'Critical': 'hsl(0 63% 31%)',
}

export default function CheckInHistorySection({ checkInHistory }: CheckInHistorySectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id)
  }

  if (checkInHistory.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-serif text-2xl font-semibold" style={{ color: 'hsl(35 20% 90%)' }}>Check-In History</h2>
          <p className="text-sm font-sans mt-1" style={{ color: 'hsl(35 20% 55%)' }}>Review past daily check-in summaries</p>
        </div>
        <div className="text-center py-20">
          <FiClock size={40} className="mx-auto mb-3" style={{ color: 'hsl(35 20% 25%)' }} />
          <p className="text-base font-sans" style={{ color: 'hsl(35 20% 50%)' }}>No check-ins recorded yet</p>
          <p className="text-sm font-sans mt-1" style={{ color: 'hsl(35 20% 35%)' }}>Go to the Dashboard and start a daily check-in to track your progress</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold" style={{ color: 'hsl(35 20% 90%)' }}>Check-In History</h2>
        <p className="text-sm font-sans mt-1" style={{ color: 'hsl(35 20% 55%)' }}>{checkInHistory.length} check-in{checkInHistory.length !== 1 ? 's' : ''} recorded</p>
      </div>

      <div className="space-y-4">
        {checkInHistory.map((checkIn) => {
          const isExpanded = expandedId === checkIn.id
          const healthColor = HEALTH_COLORS[checkIn.project_health] ?? 'hsl(35 20% 55%)'
          const updatedCount = Array.isArray(checkIn.tasks_updated) ? checkIn.tasks_updated.length : 0
          const blockerCount = Array.isArray(checkIn.blockers) ? checkIn.blockers.length : 0

          return (
            <Card key={checkIn.id} className="border" style={{ backgroundColor: 'hsl(20 25% 7%)', borderColor: 'hsl(20 18% 16%)' }}>
              <CardHeader className="pb-2 cursor-pointer" onClick={() => toggleExpand(checkIn.id)}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FiClock size={16} style={{ color: 'hsl(35 20% 50%)' }} />
                    <CardTitle className="font-sans text-sm font-medium" style={{ color: 'hsl(35 20% 88%)' }}>{checkIn.date}</CardTitle>
                    <Badge variant="outline" className="text-xs" style={{ borderColor: healthColor, color: healthColor }}>
                      {checkIn.project_health ?? 'N/A'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-4 text-xs font-sans" style={{ color: 'hsl(35 20% 55%)' }}>
                      <span>{updatedCount} updated</span>
                      {blockerCount > 0 && <span style={{ color: 'hsl(0 63% 45%)' }}>{blockerCount} blockers</span>}
                      <span>{checkIn.completion_rate ?? 0}% complete</span>
                    </div>
                    {isExpanded ? <FiChevronUp size={16} style={{ color: 'hsl(35 20% 50%)' }} /> : <FiChevronDown size={16} style={{ color: 'hsl(35 20% 50%)' }} />}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                <p className="text-sm font-sans mb-2" style={{ color: 'hsl(35 20% 75%)', lineHeight: '1.65' }}>{checkIn.summary}</p>

                {isExpanded && (
                  <div className="space-y-4 mt-4 pt-4 border-t" style={{ borderColor: 'hsl(20 18% 14%)' }}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-sans" style={{ color: 'hsl(35 20% 55%)' }}>Completion Rate:</span>
                      <Progress value={checkIn.completion_rate ?? 0} className="h-2 flex-1 max-w-xs" />
                      <span className="text-xs font-sans font-medium" style={{ color: 'hsl(35 20% 80%)' }}>{checkIn.completion_rate ?? 0}%</span>
                    </div>

                    {Array.isArray(checkIn.tasks_updated) && checkIn.tasks_updated.length > 0 && (
                      <div>
                        <h4 className="text-xs font-sans font-medium mb-2" style={{ color: 'hsl(35 20% 65%)' }}>Tasks Updated</h4>
                        <div className="space-y-2">
                          {checkIn.tasks_updated.map((tu, i) => (
                            <div key={i} className="flex items-center justify-between py-1.5 px-3 rounded-lg" style={{ backgroundColor: 'hsl(20 18% 10%)' }}>
                              <div>
                                <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 82%)' }}>{tu.title}</p>
                                {tu.notes && <p className="text-xs font-sans mt-0.5" style={{ color: 'hsl(35 20% 50%)' }}>{tu.notes}</p>}
                              </div>
                              <div className="flex items-center gap-2 text-xs font-sans shrink-0 ml-3">
                                <span style={{ color: 'hsl(35 20% 50%)' }}>{tu.previous_progress ?? 0}%</span>
                                <FiArrowRight size={10} style={{ color: 'hsl(35 20% 40%)' }} />
                                <span style={{ color: 'hsl(36 60% 31%)' }}>{tu.new_progress ?? 0}%</span>
                                <Badge variant="outline" className="text-[10px]" style={{ borderColor: 'hsl(20 18% 22%)', color: 'hsl(35 20% 65%)' }}>{tu.status}</Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {Array.isArray(checkIn.blockers) && checkIn.blockers.length > 0 && (
                      <div>
                        <h4 className="text-xs font-sans font-medium mb-2 flex items-center gap-1" style={{ color: 'hsl(0 63% 45%)' }}>
                          <FiAlertTriangle size={12} /> Blockers
                        </h4>
                        <div className="space-y-2">
                          {checkIn.blockers.map((b, i) => (
                            <div key={i} className="py-1.5 px-3 rounded-lg" style={{ backgroundColor: 'hsl(0 30% 8%)' }}>
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 82%)' }}>{b.title}</p>
                                <Badge variant="outline" className="text-[10px]" style={{ borderColor: 'hsl(0 63% 31%)', color: 'hsl(0 63% 45%)' }}>{b.severity}</Badge>
                              </div>
                              <p className="text-xs font-sans mt-0.5" style={{ color: 'hsl(35 20% 55%)' }}>{b.blocker_description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {Array.isArray(checkIn.at_risk) && checkIn.at_risk.length > 0 && (
                      <div>
                        <h4 className="text-xs font-sans font-medium mb-2" style={{ color: 'hsl(27 61% 45%)' }}>At Risk</h4>
                        <div className="space-y-2">
                          {checkIn.at_risk.map((r, i) => (
                            <div key={i} className="py-1.5 px-3 rounded-lg" style={{ backgroundColor: 'hsl(27 20% 8%)' }}>
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-sans" style={{ color: 'hsl(35 20% 82%)' }}>{r.title}</p>
                                <span className="text-xs font-sans" style={{ color: 'hsl(35 20% 50%)' }}>{r.deadline}</span>
                              </div>
                              <p className="text-xs font-sans mt-0.5" style={{ color: 'hsl(35 20% 55%)' }}>{r.risk_reason}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {Array.isArray(checkIn.highlights) && checkIn.highlights.length > 0 && (
                      <div>
                        <h4 className="text-xs font-sans font-medium mb-2" style={{ color: 'hsl(30 50% 40%)' }}>Highlights</h4>
                        {checkIn.highlights.map((h, i) => (
                          <p key={i} className="text-xs font-sans flex items-start gap-1.5 mb-1" style={{ color: 'hsl(35 20% 70%)' }}>
                            <FiCheckCircle size={11} className="mt-0.5 shrink-0" style={{ color: 'hsl(30 50% 40%)' }} />
                            {h}
                          </p>
                        ))}
                      </div>
                    )}

                    {Array.isArray(checkIn.priorities_tomorrow) && checkIn.priorities_tomorrow.length > 0 && (
                      <div>
                        <h4 className="text-xs font-sans font-medium mb-2" style={{ color: 'hsl(36 60% 31%)' }}>Tomorrow's Priorities</h4>
                        <ol className="list-decimal list-inside space-y-1">
                          {checkIn.priorities_tomorrow.map((p, i) => (
                            <li key={i} className="text-xs font-sans" style={{ color: 'hsl(35 20% 70%)' }}>{p}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

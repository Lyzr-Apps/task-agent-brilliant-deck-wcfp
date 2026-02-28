'use client'

import React from 'react'
import { FiHome, FiTarget, FiLayout, FiClock, FiChevronLeft, FiMenu } from 'react-icons/fi'

interface SidebarNavProps {
  activeSection: string
  onNavigate: (section: string) => void
  collapsed: boolean
  onToggleCollapse: () => void
  taskCount: number
  checkInCount: number
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: FiHome },
  { id: 'plan', label: 'Plan Goal', icon: FiTarget },
  { id: 'board', label: 'Task Board', icon: FiLayout },
  { id: 'history', label: 'Check-In History', icon: FiClock },
]

export default function SidebarNav({
  activeSection,
  onNavigate,
  collapsed,
  onToggleCollapse,
  taskCount,
  checkInCount,
}: SidebarNavProps) {
  return (
    <aside
      className={`fixed left-0 top-0 h-screen z-40 flex flex-col transition-all duration-300 border-r ${collapsed ? 'w-16' : 'w-60'}`}
      style={{
        backgroundColor: 'hsl(20 28% 6%)',
        borderColor: 'hsl(20 18% 16%)',
      }}
    >
      <div className="flex items-center justify-between px-4 py-5 border-b" style={{ borderColor: 'hsl(20 18% 16%)' }}>
        {!collapsed && (
          <h1 className="font-serif text-xl font-semibold tracking-wide" style={{ color: 'hsl(35 20% 90%)' }}>
            TaskForge
          </h1>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
          style={{ color: 'hsl(35 20% 90%)' }}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <FiMenu size={18} /> : <FiChevronLeft size={18} />}
        </button>
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-sans transition-all duration-200 ${collapsed ? 'justify-center' : ''}`}
              style={{
                backgroundColor: isActive ? 'hsl(36 60% 31% / 0.2)' : 'transparent',
                color: isActive ? 'hsl(36 60% 31%)' : 'hsl(35 20% 70%)',
                borderLeft: isActive ? '3px solid hsl(36 60% 31%)' : '3px solid transparent',
              }}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={18} />
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && item.id === 'board' && taskCount > 0 && (
                <span
                  className="ml-auto text-xs px-1.5 py-0.5 rounded-full"
                  style={{ backgroundColor: 'hsl(36 60% 31% / 0.25)', color: 'hsl(36 60% 31%)' }}
                >
                  {taskCount}
                </span>
              )}
              {!collapsed && item.id === 'history' && checkInCount > 0 && (
                <span
                  className="ml-auto text-xs px-1.5 py-0.5 rounded-full"
                  style={{ backgroundColor: 'hsl(36 60% 31% / 0.25)', color: 'hsl(36 60% 31%)' }}
                >
                  {checkInCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="px-3 py-4 border-t" style={{ borderColor: 'hsl(20 18% 16%)' }}>
        {!collapsed && (
          <div className="text-xs font-sans" style={{ color: 'hsl(35 20% 50%)' }}>
            <p>Goal Decomposition</p>
            <p>Daily Check-In</p>
            <p className="mt-1" style={{ color: 'hsl(35 20% 35%)' }}>2 agents connected</p>
          </div>
        )}
      </div>
    </aside>
  )
}

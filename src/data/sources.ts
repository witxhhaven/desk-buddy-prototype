import type { Source, SourceId } from '../types'

export const INITIAL_SOURCES: Source[] = [
  {
    id: 'outlook',
    name: 'M365 Outlook',
    shortName: 'Outlook',
    chipLabel: 'Outlook',
    description: 'All emails in your outlook',
    status: 'connected',
  },
  {
    id: 'teams',
    name: 'Microsoft Teams',
    shortName: 'Teams chat',
    chipLabel: 'Teams chat',
    description: 'Chats and channels you are in',
    status: 'connected',
  },
  {
    id: 'slack',
    name: 'Slack',
    shortName: 'Slack',
    chipLabel: 'Slack',
    description: 'Workspaces you choose',
    status: 'disconnected',
  },
  {
    id: 'calendar',
    name: 'Calendar',
    shortName: 'Calendar',
    chipLabel: 'Calendar',
    description: 'Meetings',
    status: 'disconnected',
  },
  {
    id: 'meeting-notes',
    name: 'Meeting notes & transcripts',
    shortName: 'Meeting notes',
    chipLabel: 'Meeting notes',
    description: 'Teams transcripts, OneNote',
    status: 'disconnected',
  },
]

export const SOURCE_LABEL: Record<SourceId, string> = {
  outlook: 'Outlook',
  teams: 'Teams chat',
  slack: 'Slack',
  calendar: 'Calendar',
  'meeting-notes': 'Meeting notes',
  manual: 'Manual',
}

export const SCAN_SCHEDULES = [
  { id: '1h', label: 'Every hour, 8am–7pm' },
  { id: '2h', label: 'Every 2 hours, 8am–7pm' },
  { id: '3x', label: '3 times a day (8:30am, 1pm, 5pm)' },
  { id: '1x', label: 'Once a day (8:30am)' },
] as const

export type ScanScheduleId = (typeof SCAN_SCHEDULES)[number]['id']

export const INSTRUCTION_EXAMPLES = [
  'Focus on asks from my manager',
  "Ignore emails where I'm only CC'd",
  'Skip automated notifications',
  'Flag anything due this week',
]

export const DEFAULT_INSTRUCTIONS =
  "Look out for direct asks from my director and HR, anything with a deadline, and requests in #supportgo-ops.\n\nIgnore newsletters, emails where I'm only CC'd, auto-replies and the #random channel."

/** Items the last scan skipped because of the instructions (Scan settings → See skipped items). */
export const SKIPPED_ITEMS = [
  { source: 'outlook' as SourceId, title: 'GovTech Weekly Digest #48', reason: 'Newsletter' },
  { source: 'outlook' as SourceId, title: 'RE: Venue booking for Q1 planning', reason: "You're only CC'd" },
  { source: 'outlook' as SourceId, title: 'Automatic reply: Out of office', reason: 'Auto-reply' },
  { source: 'slack' as SourceId, title: '#random · "anyone up for kopi at 3?"', reason: 'Ignored channel' },
  { source: 'teams' as SourceId, title: 'Planner: 3 tasks due this week', reason: 'Automated notification' },
  { source: 'outlook' as SourceId, title: 'FW: IT maintenance window this Saturday', reason: 'No ask for you' },
]

export const TAGS = ['Comms', 'Finance', 'HR', 'Ops', 'Procurement', 'Product', 'Team']

import { getFlow, getReply, getReviewedArtifact } from '../data/flows'
import { getPerson } from '../data/people'
import { SOURCE_FILES } from '../data/sourceFiles'
import type { Artifact, Task } from '../types'
import { formatStamp } from './time'

export type FileStatusTone = 'amber' | 'green' | 'neutral'

/** A file shown in the task's Files card and opened in the file viewer lightbox. */
export interface TaskFile {
  id: string
  name: string
  artifact: Artifact
  origin: 'source' | 'desk'
  /** Template straight from the requester: structure only, values not filled in yet. */
  blank: boolean
  meta: string
  status?: { tone: FileStatusTone; text: string }
}

const SOURCE_NOUN: Record<string, string> = {
  outlook: 'email',
  teams: 'Teams message',
  slack: 'Slack thread',
  calendar: 'invite',
  'meeting-notes': 'meeting notes',
  manual: 'note',
}

const HAS_FILE_STATES = new Set(['review_artifact', 'drafting', 'review_reply', 'done'])

function deskVerb(a: Artifact) {
  if (a.kind === 'findings') return 'Compiled by Desk'
  if (a.kind === 'document' || a.kind === 'slides') return 'Drafted by Desk'
  return 'Filled in by Desk'
}

/** Files attached to the original ask, plus whatever Desk produced for this task. */
export function taskFiles(task: Task): TaskFile[] {
  const flow = getFlow(task)
  const files: TaskFile[] = []

  const source = task.activity.find((a) => a.kind === 'source_message')
  if (source?.kind === 'source_message') {
    const who = source.personId === 'me' ? 'your' : `${getPerson(source.personId).shortName}'s`
    for (const name of source.attachments ?? []) {
      const preset = flow.sourceFiles?.[name] ?? SOURCE_FILES[name]
      if (preset) {
        files.push({ id: `src-${name}`, name, artifact: preset, origin: 'source', blank: false, meta: `From ${who} ${SOURCE_NOUN[source.source] ?? 'message'} · original` })
        continue
      }
      // Only spreadsheets share the flow's structure; other attachments (transcripts, drafts) have no preview.
      if (flow.replyOnly || flow.artifact.kind !== 'spreadsheet' || !/\.xlsx?$/i.test(name)) continue
      const blank = /template/i.test(name)
      files.push({
        id: `src-${name}`,
        name,
        artifact: { ...flow.artifact, fileName: name } as Artifact,
        origin: 'source',
        blank,
        meta: `From ${who} ${SOURCE_NOUN[source.source] ?? 'message'}${blank ? ' · blank template' : ' · original'}`,
      })
    }
  }

  const a = task.agent
  if (!flow.replyOnly && HAS_FILE_STATES.has(a.state)) {
    const artifact = getReviewedArtifact(task, flow)
    let status: TaskFile['status']
    if (a.state === 'review_artifact' || (flow.singleReview && a.state !== 'done')) status = { tone: 'amber', text: 'Draft · needs your review' }
    else if (a.state === 'done') status = { tone: 'green', text: `Sent to ${getReply(task, flow).to}` }
    else status = { tone: 'green', text: a.revised ? 'Approved with your changes' : 'Approved by you' }
    const when = a.sentAt ?? a.artifactApprovedAt ?? a.phaseStartedAt
    files.push({
      id: `desk-${artifact.fileName}`,
      name: artifact.fileName,
      artifact,
      origin: 'desk',
      blank: false,
      meta: `${deskVerb(artifact)} · ${formatStamp(when)}`,
      status,
    })
  }
  return files
}

# Desk Buddy · Prototype

A clickable prototype of **Desk Buddy**, the task feature in Desk. Desk Buddy scans Outlook, Teams, Slack and meetings, turns the asks it finds into a task list, and can work on a task for you, but it never sends anything without your review.

Built with Vite, React 19, TypeScript, Tailwind v4, Zustand (with immer and persist), React Router and lucide icons. All data is mocked, and state is saved in `localStorage`.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Sources

| Ref | What it gave us |
| --- | --- |
| `ref/latest Desk Buddy PRD .pdf` | PRD v1.3. The scope is V0.5 onboarding plus V1 (scan, evidence, Ask Desk Buddy → labelled chat, mark done, manual add/edit/delete) |
| `ref/historical data/CLAUDE.md` | The earlier "Task Buddy" brief. Gives the rules: drafts never send, human review, no confidence scores, dedup |
| `ref/wireframes/*.png` | Screenshots from the Figma "For Development" section (UT-01 to UT-24, BB-06 to BB-21) |

## Screen map

| Wireframe | Where it lives |
| --- | --- |
| UT-01 Welcome | `components/onboarding/WelcomeStep.tsx` |
| UT-02 Connect sources | `components/onboarding/ConnectSourcesStep.tsx`, `SourceRow.tsx` |
| UT-03 Instructions | `components/onboarding/InstructionsStep.tsx`, `InstructionsEditor.tsx` |
| UT-04 Fetching (can leave) | `components/onboarding/FetchingStep.tsx`; the sidebar spinner keeps running on any page |
| UT-05 Task list | `pages/TasksPage.tsx`, `components/tasks/*` |
| UT-15 ⋮ menu | `components/tasks/TaskPageHeader.tsx` |
| UT-20 Scan settings | `components/tasks/ScanSettingsModal.tsx` |
| UT-23 / BB-21 Multi-select | `components/tasks/TaskTable.tsx` (`BulkActionBar`) |
| UT-24 / BB-20 Requester tooltip | `components/tasks/TaskRow.tsx` (`RequesterAvatar`) |
| UT-06 / UT-07 / BB-08 / BB-10 / BB-12 Task details | `components/detail/*`; the live agent item is in `AgentActivity.tsx` |
| B-30 / B-25 Task list · By day | `components/tasks/DayBoard.tsx` (switch with ⋮ → View by day) |
| BB-06 / BB-09 / BB-11 Chat | `pages/ChatPage.tsx`, `components/chat/*` |

## How the agent simulation works

- `store/appStore.ts` holds all state. `tick()` runs every 250ms from `App.tsx` and moves things forward:
  - agent steps
  - background fetch
  - Scan now
- A task's `agent.state` goes through these states:
  `idle → working → review_artifact → drafting → review_reply → done`
- The list row, drawer button, activity timeline and chat all read their labels from `lib/agentStatus.ts`.
- Agent flows are in `data/flows/`:
  - **T042** is the Q4 headcount spreadsheet, simplified to the Figma "For UT" flow (UT-06 → UT-07 → UT-12 → UT-12a): Desk fills the file and drafts the reply in one go, and you review once (Send and Mark as Complete, or Review in chat). Asking for a change in chat applies its revision (include the 2 contractors, total 314). Set `singleReview: true` on another flow to give it the same flow.
  - **T038** is the budget spreadsheet.
  - **T041** is the options paper document.
  - **T043** is the login complaints findings, ending in a Slack reply.
  - **T045** is the year-end lunch headcount: a name list spreadsheet with dietary notes, built from the lunch poll and team calendar, ending in a Teams reply to Sarah. T045 only appears after a scan.
  - Every other task, including ones you add, gets a generic flow built from its own data.
- **Ask Desk Buddy runs in the background.** You stay on the page you're on (list, drawer, full page or a bulk selection). A toast confirms it started and has an "Open chat" link.
- **Review alerts.** When Desk needs you (first, to review its first cut; then the draft reply), you get a toast with a **Review** button, the row turns to "Ready to review", and the task's chat in the sidebar gets an amber dot. There's no alert if you already have that task's chat, drawer or full page open.
- **Review in chat or drawer.** You can approve the first cut and edit/send the reply from either the chat or the task drawer. Requesting changes happens in the chat.
- If you type a reply while Desk waits for you to review its first cut, that counts as "approve with changes". Scripted flows then use their `revision`; for example, T042 includes the 2 contractors, so the total becomes 314.

### Prototype controls (bottom-left pill)

These are for facilitators running user tests:

- Jump any scripted task to a wireframe state.
- Change the simulation speed (1×, 3× or 10×).
- Restart or skip onboarding. (Onboarding also has a subtle "Skip setup and go to my tasks" link at the bottom.)
- Reset task status: all tasks go back to fresh, and Desk Buddy runs and chats are cleared. Onboarding, sources and settings are kept.
- Trigger a scan.
- Expire the Slack sign-in.
- Reset everything.

## Decisions and gap-fills

- **Naming.** The feature is "Desk Buddy" and the agent is "Desk". The wireframes mixed in "Task Buddy".
- **Demo date.** The calendar is pinned to **Mon 1 Dec 2025**, the wireframes' week, so deadlines read correctly. The time of day is real.
- **Task IDs.** T042 is used everywhere. The chat header wireframe said T1042.
- **Counts.** All badge and tab counts are computed from the data. The wireframes showed 6, 7 and 8.
- **Statuses.** The task list is a list, not the brief's Kanban:
  - Task status is either *To do* or *Completed*.
  - What Desk is doing (*working*, *needs your review*) shows as a status on the row instead of separate columns.
  - The Status filter groups tasks as Not started, Desk Buddy working or Needs your review. There's no separate "Assigned to" filter, because Status already shows whether Desk Buddy is on a task.
- **Onboarding.** Onboarding has three steps plus fetching. The prioritisation preference (role or deadline) is left out, as agreed.
- **Screens designed here (not in the wireframes):**
  - Add task modal
  - Open full page view (`/tasks/:id`)
  - Filter dropdowns and the sort menu
  - Completed tab
  - Undo toasts
  - Schedule section in Scan settings
  - See skipped items list
  - Sign in again for an expired source
  - Editable draft reply
  - Chat task-tag popover
  - By day view details: the board opens on Today with the past week to the left (overdue tasks sit in their own day, marked red; anything older than a week moves to the top of Today), the day columns scroll sideways over at least two weeks ahead (‹ › scroll three days, Today jumps back) with No date pinned on the left, columns fill the window height, cards carry the Ask Desk Buddy button, and dragging a card onto a day (or No date) changes its deadline, with Undo. Switching is only in the ⋮ menu (no All/By day toggle), and the choice is remembered.
  - Files card in task details, with a file viewer lightbox: an Excel-like grid with clickable cells and a formula bar, or a Word-like page. Download saves a real CSV or .doc copy.
- **Not in this prototype:**
  - Other Desk pages. New Chat, Connectors, Agents and the old chats are visual only.
  - The "Assigned to others" tab, which is hidden in Figma and belongs to PRD V3.

## Open questions to validate in testing

- Should the AI ever finish a low-stakes task end to end? Right now it always stops for review.
- How many scans a day, and at what times? This is TBC in the PRD; the prototype defaults to 3 a day.
- What happens to a deleted or dismissed card: is it archived, or kept so Desk can learn from it?
- Do users expect bulk "Ask Desk Buddy" to open a chat for each task, or one combined chat?

## Deploy

Live at https://witxhhaven.github.io/desk-buddy-prototype/. Run `npm run deploy` to build with the Pages base path and push the site to the `gh-pages` branch. The `ref/` folder (PRD, wireframes) is git-ignored and stays local.

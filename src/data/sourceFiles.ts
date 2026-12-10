import type { Artifact } from '../types'

const doc = (fileName: string, heading: string, sections: { title: string; bullets: string[]; flagged?: string }[]): Artifact => ({
  kind: 'document',
  fileName,
  openLabel: 'Open in Word',
  heading,
  sections,
})

/**
 * Previews for files attached to the original asks (emails, Teams, meeting notes), by file name.
 * These are what the requester sent, before Desk does anything.
 */
export const SOURCE_FILES: Record<string, Artifact> = {
  'Weekly sync – transcript.docx': doc('Weekly sync – transcript.docx', 'SupportGo weekly sync · Fri 28 Nov', [
    { title: 'Attendees', bullets: ['Daniel Rahman (chair), Alvin Leu, Rachel Koh, Priya Nair'] },
    {
      title: 'Hotline feedback',
      bullets: [
        'Priya: “Top hotline reason this month is residents who lost a half-done application.”',
        'Rachel: “Most of them were logged out after 3.1. The timeout fix ships on 8 Dec.”',
      ],
    },
    {
      title: 'Save and continue later',
      bullets: [
        'Daniel: “Even with the fix, people can’t finish in one go. We need save-and-continue.”',
        'Daniel: “Alvin, can you write up a short PRD before we commit it to Q1? Problem, success measures, rough timeline. I want it for Wednesday.”',
      ],
    },
    { title: 'Actions', bullets: ['Alvin: PRD for save-and-continue, by Wed 3 Dec', 'Rachel: timeout fix in 3.1.1, 8 Dec'] },
  ]),

  'Analytics_tool_procurement_draft_v2.docx': doc('Analytics_tool_procurement_draft_v2.docx', 'Approval to procure a product analytics tool for SupportGo', [
    { title: '1. Purpose', bullets: ['Seek approval to buy a product analytics tool to track where residents drop off in SupportGo.'] },
    { title: '2. Background', bullets: ['Today the team relies on monthly reports from the hosting vendor, 4–6 weeks late.'] },
    {
      title: '3. Requirements',
      bullets: ['Funnel and drop-off tracking per screen', 'No personal data stored; IDs masked', 'Dashboards for product and ops teams'],
    },
    { title: '4. Options considered', bullets: ['Option 1: Subscription tool, 3-year term', 'Option 2: Build in-house on the data platform'] },
    { title: '5. Cost', bullets: ['3-year cost: $[TBC by Finance]'], flagged: 'Jason: waiting on Finance for the updated cost figures.' },
    { title: '6. Recommendation', bullets: ['Option 1, as it can be live within 8 weeks.'] },
  ]),

  'SLA_terms_rev2.pdf': doc('SLA_terms_rev2.pdf', 'SupportGo hosting renewal · Service levels (rev 2)', [
    { title: 'Clause 8.1 · Availability', bullets: ['Monthly uptime of at least 99.5%, measured at the app’s public endpoints.'] },
    { title: 'Clause 8.2 · Service credits', bullets: ['5% of the monthly fee for each 0.5% below target, capped at 25%.'] },
    { title: 'Clause 8.3 · Planned maintenance', bullets: ['Up to 4 hours a month, with 5 working days’ notice, outside 7am–11pm.'] },
    { title: 'Clause 8.4 · Incident response', bullets: ['Severity 1: respond in 30 minutes, restore in 4 hours.'] },
  ]),

  'Eligibility_checker_user_stories.docx': doc('Eligibility_checker_user_stories.docx', 'Eligibility checker · user stories (draft)', [
    {
      title: 'Story 1 · Check before applying',
      bullets: [
        'As a resident, I want to check if I may qualify for a grant before I apply, so I don’t waste time.',
        'AC: Resident answers up to 6 questions (household size, income, housing type).',
        'AC: Result shows an eligibility score out of 100.',
      ],
      flagged: 'Rachel: not sure about showing a score. Need PM call.',
    },
    {
      title: 'Story 2 · Start an application from the result',
      bullets: ['As a resident, I want to start my application with my answers filled in.', 'AC: Answers carry over to the application form after login.'],
    },
    {
      title: 'Story 3 · Access',
      bullets: ['AC: Resident must log in before using the checker.'],
      flagged: 'Rachel: login adds friction. Check with PM.',
    },
  ]),

  'Steering meeting notes – 24 Nov.docx': doc('Steering meeting notes – 24 Nov.docx', 'SupportGo steering committee · Mon 24 Nov', [
    { title: 'Updates', bullets: ['3.1 released on 27 Nov with live payment status.', 'Grant for the new scheme opens in January.'] },
    { title: 'Risks discussed', bullets: ['New: residents logged out mid-application after 3.1.', 'Peak load when the new grant opens.'] },
    { title: 'Actions', bullets: ['Alvin to send the top risks for the January grant launch, including the login issue, by next Thursday.'] },
  ]),

  'SupportGo_FY26_budget_v1.xlsx': {
    kind: 'spreadsheet',
    fileName: 'SupportGo_FY26_budget_v1.xlsx',
    openLabel: 'Open in Excel',
    columns: ['Budget line', 'FY26 ($k)', 'Note'],
    rows: [
      { label: 'Cloud hosting', value: 340 },
      { label: 'Vendor development team', value: 1200, note: 'Old contract rate' },
      { label: 'Software licences', value: 110 },
      { label: 'Security testing (VAPT)', value: 90 },
      { label: 'User research and usability testing', value: 60 },
    ],
    totalLabel: 'Total',
  },

  'SupportGo_roadmap_Q1-Q2_v3.xlsx': {
    kind: 'spreadsheet',
    fileName: 'SupportGo_roadmap_Q1-Q2_v3.xlsx',
    openLabel: 'Open in Excel',
    columns: ['Feature', 'Effort (sprints)', 'When · who'],
    rows: [
      { label: 'New payment gateway', value: 5, note: 'Q1 · Payments squad' },
      { label: 'App in 4 languages', value: 8, note: 'Q1 · Applications squad' },
      { label: 'Accessibility fixes', value: 3, note: 'Q2 · Design + QA' },
    ],
    totalLabel: 'Total sprints',
  },
}

import { useState } from 'react'
import { PEOPLE, ME_ID } from '../../data/people'
import { isoDay } from '../../lib/time'
import { useApp } from '../../store/appStore'
import { TAGS } from '../../data/sources'
import { Button } from '../ui/Button'
import { Label, Select, TextArea, TextInput } from '../ui/Field'
import { DateField } from '../ui/Calendar'
import { Modal } from '../ui/Overlay'


/** Not in the wireframes. Manual "+ Add task" from PRD V1, using the same visual language. */
export function AddTaskModal({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const addTask = useApp((s) => s.addTask)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [deadline, setDeadline] = useState('')
  const [requesterId, setRequesterId] = useState(ME_ID)
  const [tag, setTag] = useState('')

  const submit = () => {
    if (!title.trim()) return
    const id = addTask({ title: title.trim(), description: description.trim(), deadline: deadline || null, requesterId, tag })
    onCreated(id)
  }

  return (
    <Modal
      title="Add task"
      subtitle="Add something Desk didn't pick up. You can still ask Desk Buddy to help with it."
      onClose={onClose}
      width="max-w-[560px]"
      footer={
        <>
          <Button size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button size="md" variant="primary" disabled={!title.trim()} onClick={submit}>
            Add task
          </Button>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <div>
          <Label htmlFor="t-title">Title</Label>
          <TextInput id="t-title" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Prepare slides for Monday townhall" />
        </div>
        <div>
          <Label htmlFor="t-desc">Description (optional)</Label>
          <TextArea id="t-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What needs to be done? Desk uses this if you ask it for help." />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label htmlFor="t-deadline">Deadline</Label>
            <DateField id="t-deadline" min={isoDay(0)} value={deadline} onChange={setDeadline} />
          </div>
          <div>
            <Label htmlFor="t-req">Requested by</Label>
            <Select id="t-req" value={requesterId} onChange={(e) => setRequesterId(e.target.value)}>
              {PEOPLE.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id === ME_ID ? 'Me' : p.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="t-tag">Tag</Label>
            <Select id="t-tag" value={tag} onChange={(e) => setTag(e.target.value)}>
              <option value="">None</option>
              {TAGS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </div>
        </div>
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}

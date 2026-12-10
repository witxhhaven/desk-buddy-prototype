import { Navigate, useNavigate, useParams } from 'react-router'
import { TaskDetailPageContent } from '../components/detail/TaskDetail'
import { useApp } from '../store/appStore'

/** "Open full page" from the drawer. Not in the wireframes. */
export function TaskFullPage() {
  const { taskId } = useParams()
  const task = useApp((s) => s.tasks.find((t) => t.id === taskId && !t.deletedAt))
  const navigate = useNavigate()
  if (!task) return <Navigate to="/tasks" replace />
  return <TaskDetailPageContent task={task} onBack={() => navigate('/tasks')} />
}

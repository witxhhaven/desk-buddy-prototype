import { useConfirm } from '../../store/confirmStore'
import { Button } from './Button'
import { Modal } from './Overlay'

export function ConfirmDialog() {
  const request = useConfirm((s) => s.request)
  const close = useConfirm((s) => s.close)
  if (!request) return null
  return (
    <Modal
      title={request.title}
      onClose={close}
      width="max-w-[420px]"
      footer={
        <>
          <Button onClick={close} autoFocus>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              close()
              request.onConfirm()
            }}
          >
            {request.confirmLabel ?? 'Delete'}
          </Button>
        </>
      }
    >
      {request.body && <p className="text-sm text-ink-700">{request.body}</p>}
    </Modal>
  )
}

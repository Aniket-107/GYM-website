import { Printer } from 'lucide-react'
import type { Membership, Payment } from '../../data/types'
import { Button, Dialog } from '../ui'
import { PrintableReceipt } from './PrintableReceipt'

export interface ReceiptDialogProps {
  payment: Payment | null
  membership?: Membership | null
  open: boolean
  onClose: () => void
}

export function ReceiptDialog({ payment, membership, open, onClose }: ReceiptDialogProps) {
  if (!payment) return null

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Payment receipt"
      subtitle={`Receipt for ${payment.memberName}`}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        <PrintableReceipt payment={payment} membership={membership} mountPortal={open} />

        <div className="flex flex-col sm:flex-row gap-3 pt-1 no-print">
          <Button
            variant="primary"
            icon={<Printer size={18} />}
            onClick={() => window.print()}
          >
            Print receipt
          </Button>
          <Button variant="secondary" fullWidth onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Dialog>
  )
}

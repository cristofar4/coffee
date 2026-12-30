import { Icon } from './Icon'
import '../styles/stepper.css'

/** Two drops and a number. The drops lean in and touch the middle when pressed. */
export function Stepper({ value, onChange, label, min = 0, max = 20 }: { value: number; onChange: (n: number) => void; label: string; min?: number; max?: number }) {
  return (
    <span className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`One less ${label}`}><Icon name="minus" size={16} /></button>
      <span className="num" aria-live="off">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`One more ${label}`}><Icon name="plus" size={16} /></button>
    </span>
  )
}

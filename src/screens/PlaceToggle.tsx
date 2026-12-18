import { strings } from '../i18n'
import './OrderScreen.css'

const t = strings.order

// 매장/포장. 색이 아니라 ✓와 눌린 상태로 구분한다.
export default function PlaceToggle({ takeout, onChange }: { takeout: boolean; onChange: (takeout: boolean) => void }) {
  return (
    <div className="order__place" role="group" aria-label={t.placeLabel}>
      {([false, true] as const).map((value) => (
        <button
          key={String(value)}
          type="button"
          className={takeout === value ? 'btn btn--primary' : 'btn'}
          aria-pressed={takeout === value}
          onClick={() => onChange(value)}
        >
          {takeout === value && '✓ '}
          {value ? t.place.takeout : t.place.dineIn}
        </button>
      ))}
    </div>
  )
}

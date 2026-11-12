import { Icon } from './Icon'
import './NavigationChevron.css'

export function NavigationChevron({ className }: { className?: string }) {
  return (
    <span className={className ? `blank-navigation-chevron ${className}` : 'blank-navigation-chevron'} aria-hidden="true">
      <Icon name="chevron-right-medium" variant="stroke" />
    </span>
  )
}

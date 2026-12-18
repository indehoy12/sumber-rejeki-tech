import { useState } from 'react'

// Key by URL so switching from a menu screenshot to the arena resets the loading state.
export default function Picture(props) {
  return <Frame key={props.src} {...props} />
}
function Frame({ className = '', ...props }) {
  const [pending, setPending] = useState(true)
  const done = () => setPending(false)
  return (
    <img {...props} className={className} data-pending={pending || undefined} onLoad={done} onError={done} />
  )
}

import type { ComponentProps, MouseEvent } from 'react'
import { navigateTo } from './route-state'

export function Link({ href = '/', onClick, ...props }: ComponentProps<'a'>) {
  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || props.target || !href.startsWith('/') || href.startsWith('//')) return
    event.preventDefault()
    navigateTo(href)
  }
  return <a {...props} href={href} onClick={navigate} />
}

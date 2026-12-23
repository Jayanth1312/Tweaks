'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { animate, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import { springs } from '@/lib/motion-tokens'

const containedPressSpring = {
  type: 'spring',
  stiffness: 540,
  damping: 47,
  mass: 1,
  velocity: 0,
} as const

export const buttonVariants = cva(
  [
    'squircle-corners inline-flex items-center justify-center gap-1.5 whitespace-nowrap font-normal',
    'rounded-[11px]',
    'select-none touch-manipulation',
    'transition-[background-color,color,box-shadow,opacity] duration-(--motion-dur-fast) ease-(--motion-ease-out)',
    'motion-reduce:transition-none motion-reduce:transform-none',
    'focus-visible:ring-2 focus-visible:ring-(--color-accent) focus-visible:ring-offset-2 focus-visible:ring-offset-(--color-bg)',
    'focus-visible:outline-none',
    'disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45',
    'aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-45',
  ].join(' '),
  {
    variants: {
      variant: {
        solid: 'bg-(--color-fg) text-(--color-bg) hover:bg-(--color-fg)/90',
        soft:
          'bg-[color-mix(in_srgb,var(--color-fg)_8%,transparent)] text-(--color-fg) shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-fg)_14%,transparent)] hover:bg-[color-mix(in_srgb,var(--color-fg)_14%,transparent)]',
        outline:
          'bg-transparent text-(--color-fg) shadow-[inset_0_0_0_1.5px_var(--color-border-strong)] hover:bg-[color-mix(in_srgb,var(--color-fg)_6%,transparent)] hover:shadow-[inset_0_0_0_1.5px_var(--color-muted)]',
        ghost:
          'text-(--color-fg) hover:bg-[color-mix(in_srgb,var(--color-fg)_8%,transparent)]',
        link: 'text-(--color-fg) underline-offset-4 hover:underline',
        destructive:
          'bg-(--color-error) text-(--color-bg) hover:bg-(--color-error)/90 focus-visible:ring-(--color-error)',
      },
      size: {
        sm: 'min-h-8 rounded-[9px] px-2.5 text-xs',
        md: 'min-h-9 rounded-[11px] px-3.5 text-sm',
        lg: 'min-h-10 rounded-[12px] px-4 text-base',
        'icon-sm': 'size-8 shrink-0 rounded-[9px] p-0',
        icon: 'size-9 shrink-0 rounded-[11px] p-0',
        'icon-lg': 'size-10 shrink-0 rounded-[12px] p-0',
      },
    },
    defaultVariants: {
      variant: 'solid',
      size: 'md',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
  hoverSound?: boolean
  /** Keeps the press animation within the button's resting bounds. */
  containedPress?: boolean
  loading?: boolean
  /** Accessible label announced while an action is in progress. */
  loadingLabel?: string
  /** Replaces the default progress glyph without changing loading behavior. */
  loadingIndicator?: React.ReactNode
  /** @deprecated Use `variant="destructive"`. */
  destructive?: boolean
  className?: string
}

function DefaultLoadingIndicator() {
  return (
    <svg
      className="size-4 animate-spin motion-reduce:animate-none"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="opacity-25"
      />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="opacity-75"
      />
    </svg>
  )
}

function ButtonLoadingContent({
  children,
  indicator,
}: {
  children: React.ReactNode
  indicator?: React.ReactNode
}) {
  return (
    <span className="relative inline-flex min-w-0 items-center justify-center">
      <span className="invisible inline-flex items-center gap-2" aria-hidden="true">
        {children}
      </span>
      <span className="absolute inset-0 flex items-center justify-center">
        {indicator ?? <DefaultLoadingIndicator />}
      </span>
    </span>
  )
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      hoverSound = true,
      containedPress = false,
      loading = false,
      loadingLabel,
      loadingIndicator,
      destructive = false,
      disabled,
      type = 'button',
      tabIndex,
      onClick,
      onPointerDown,
      onPointerUp,
      onPointerCancel,
      onPointerLeave,
      onMouseEnter,
      children,
      style,
      'aria-label': ariaLabel,
      ...props
    },
    forwardedRef,
  ) => {
    const internalRef = React.useRef<HTMLButtonElement | null>(null)
    const pressedRef = React.useRef(false)
    const prefersReducedMotion = useReducedMotion()
    const isDisabled = disabled || loading
    const resolvedVariant =
      destructive && (variant === undefined || variant === 'solid') ? 'destructive' : variant
    const destructiveClasses = destructive
      ? variant === 'outline'
        ? 'text-(--color-error) shadow-[inset_0_0_0_1.5px_var(--color-error)] hover:bg-(--color-error)/10 hover:shadow-[inset_0_0_0_1.5px_var(--color-error)] focus-visible:ring-(--color-error)'
        : variant === 'ghost'
          ? 'text-(--color-error) hover:bg-(--color-error)/10 focus-visible:ring-(--color-error)'
          : variant === 'link'
            ? 'text-(--color-error) focus-visible:ring-(--color-error)'
            : undefined
      : undefined

    const setRefs = React.useCallback(
      (node: HTMLButtonElement | null) => {
        internalRef.current = node
        if (typeof forwardedRef === 'function') {
          forwardedRef(node)
        } else if (forwardedRef) {
          forwardedRef.current = node
        }
      },
      [forwardedRef],
    )

    const settle = React.useCallback(() => {
      if (!pressedRef.current) return
      pressedRef.current = false
      const element = internalRef.current
      if (!element) return
      animate(
        element,
        { scaleX: 1, scaleY: 1, y: 0 },
        containedPress ? containedPressSpring : springs.overshoot,
      )
    }, [containedPress])

    const handlePointerDown = React.useCallback(
      (event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerDown?.(event)
        if (event.defaultPrevented || isDisabled || prefersReducedMotion) return

        const element = internalRef.current
        if (!element) return
        pressedRef.current = true
        animate(
          element,
          { scaleX: containedPress ? 1 : 1.025, scaleY: 0.935, y: containedPress ? 0 : 1 },
          containedPress ? containedPressSpring : springs.press,
        )
      },
      [onPointerDown, isDisabled, prefersReducedMotion, containedPress],
    )

    const handlePointerUp = React.useCallback(
      (event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerUp?.(event)
        settle()
      },
      [onPointerUp, settle],
    )

    const handlePointerCancel = React.useCallback(
      (event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerCancel?.(event)
        settle()
      },
      [onPointerCancel, settle],
    )

    const handlePointerLeave = React.useCallback(
      (event: React.PointerEvent<HTMLButtonElement>) => {
        onPointerLeave?.(event)
        settle()
      },
      [onPointerLeave, settle],
    )

    const handleClick = React.useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        if (isDisabled) {
          event.preventDefault()
          event.stopPropagation()
          return
        }
        onClick?.(event)
      },
      [onClick, isDisabled],
    )

    const handleMouseEnter = React.useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        onMouseEnter?.(event)
      },
      [onMouseEnter],
    )

    const loadingContent = (content: React.ReactNode) => (
      <ButtonLoadingContent indicator={loadingIndicator}>{content}</ButtonLoadingContent>
    )

    let renderedChildren: React.ReactNode = loading ? loadingContent(children) : children
    if (asChild) {
      const child = React.Children.only(children) as React.ReactElement<{
        children?: React.ReactNode
      }>
      renderedChildren = React.cloneElement(
        child,
        undefined,
        loading ? loadingContent(child.props.children) : child.props.children,
      )
    }

    const Comp = asChild ? Slot : 'button'

    return (
      <Comp
        ref={setRefs}
        type={asChild ? undefined : type}
        className={cn(
          buttonVariants({ variant: resolvedVariant, size }),
          destructiveClasses,
          className,
        )}
        disabled={asChild ? undefined : isDisabled}
        tabIndex={asChild && isDisabled ? -1 : tabIndex}
        aria-label={loading && loadingLabel ? loadingLabel : ariaLabel}
        aria-disabled={isDisabled || undefined}
        aria-busy={loading || undefined}
        data-loading={loading ? '' : undefined}
        data-disabled={isDisabled ? '' : undefined}
        data-variant={resolvedVariant ?? 'solid'}
        data-size={size ?? 'md'}
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={handlePointerLeave}
        onMouseEnter={handleMouseEnter}
        {...props}
        style={style}
      >
        {renderedChildren}
      </Comp>
    )
  },
)

Button.displayName = 'Button'

export function ButtonPreview() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 p-6">
      <Button variant="solid">Solid</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
    </div>
  )
}

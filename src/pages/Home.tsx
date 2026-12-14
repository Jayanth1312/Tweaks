import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "motion/react"
import { Check } from "runeicons-react/icons/Check"
import { Copy } from "runeicons-react/icons/Copy"
import { Link } from "wouter"
import { HeaderControls } from "@/components/layout/Header"
import { Button } from "@/components/ui/button"
import { springs } from "@/lib/motion-tokens"
import { playClickSound, playStringPluckSound } from "@/lib/sound"
import { cn } from "@/lib/utils"

const CONTACT_EMAIL = "hello@tweak.dev"

function XLogoIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function GitHubLogoIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  )
}

async function copyEmailToClipboard(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    return
  } catch {
    const textarea = document.createElement("textarea")
    textarea.value = value
    textarea.setAttribute("readonly", "")
    textarea.style.position = "fixed"
    textarea.style.opacity = "0"
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand("copy")
    document.body.removeChild(textarea)
  }
}

function HeroCtaArrowIcon({ active }: { active: boolean }) {
  const reduceMotion = useReducedMotion()
  const transition = reduceMotion ? { duration: 0 } : springs.fast

  return (
    <span
      aria-hidden="true"
      className="relative inline-flex size-3.5 shrink-0 translate-y-[0.5px] items-center justify-center overflow-hidden"
    >
      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute inset-0 size-full"
        initial={false}
        animate={
          reduceMotion
            ? { opacity: active ? 0 : 1 }
            : active
              ? { opacity: 0, x: -5, scale: 0.92 }
              : { opacity: 1, x: 0, scale: 1 }
        }
        transition={transition}
      >
        <path d="m9 18 6-6-6-6" />
      </motion.svg>
      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute inset-0 size-full"
        initial={false}
        animate={
          reduceMotion
            ? { opacity: active ? 1 : 0 }
            : active
              ? { opacity: 1, x: 0, scale: 1 }
              : { opacity: 0, x: -7, scale: 0.92 }
        }
        transition={
          reduceMotion
            ? transition
            : { ...transition, delay: active ? 0.05 : 0 }
        }
      >
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </motion.svg>
    </span>
  )
}

function ArrowCtaLink({ href, label }: { href: string; label: string }) {
  const [active, setActive] = useState(false)

  return (
    <Button
      asChild
      size="sm"
      hoverSound={false}
      className="squircle-corners min-h-10 touch-manipulation rounded-2xl bg-(--color-fg) px-4 font-normal text-(--color-bg) hover:bg-(--color-fg)/90"
    >
      <Link
        href={href}
        className="gap-1.5"
        onClick={() => playClickSound()}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") setActive(true)
        }}
        onPointerLeave={() => setActive(false)}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
      >
        <span className="text-center text-base leading-none font-normal sm:text-lg">
          {label}
        </span>
        <HeroCtaArrowIcon active={active} />
      </Link>
    </Button>
  )
}

export function Home() {
  const [emailCopied, setEmailCopied] = useState(false)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  async function handleCopyEmail() {
    await copyEmailToClipboard(CONTACT_EMAIL)
    playStringPluckSound()
    setEmailCopied(true)
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
    }
    copyTimerRef.current = window.setTimeout(() => {
      setEmailCopied(false)
      copyTimerRef.current = null
    }, 1800)
  }

  return (
    <section className="mx-auto flex w-full max-w-[524px] flex-col gap-7">
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-[17px] leading-tight font-medium tracking-tight text-foreground sm:text-xl">
              Tweaks
            </h1>
            <p className="text-[17px] text-muted-foreground sm:text-xl">
              <span className="border-b border-dashed border-blue-500 dark:border-blue-600">
                Components
              </span>{ " " }
              <span>
                &
              </span>{ " " }
              <span className="border-b border-dashed border-amber-500 dark:border-amber-600">
                Pages
              </span>
            </p>
          </div>

          <HeaderControls />
        </div>

        <div className="h-1"></div>

        <p className="text-[17px] leading-relaxed text-muted-foreground sm:text-xl">
          A collection of crafted React components with smooth motion and
          tactile details.
        </p>

        <div className="h-1"></div>

        <nav
          aria-label="Contact and social links"
          className="flex flex-col gap-3 text-[17px] leading-relaxed text-muted-foreground sm:text-xl"
        >
          <p>
            Reach out on{" "}
            <a
              href="https://x.com/Jay_paladugu3"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playClickSound()}
              className="group relative inline-flex touch-manipulation items-center rounded-xs text-foreground hover:text-(--color-accent) focus-visible:text-(--color-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span>Twitter</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 -right-3 text-foreground opacity-0 transition-opacity duration-150 group-focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
              >
                <XLogoIcon />
              </span>
            </a>{" "}
            or email me at{" "}
            <span className="whitespace-nowrap">
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={
                  emailCopied
                    ? `Copied ${CONTACT_EMAIL}`
                    : `Copy ${CONTACT_EMAIL}`
                }
                className={cn(
                  "group relative inline-flex cursor-pointer touch-manipulation items-center outline-none focus:outline-none focus-visible:outline-none",
                  emailCopied
                    ? "text-(--color-accent)/85"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span
                  className={cn(
                    "underline underline-offset-4",
                    emailCopied
                      ? "decoration-(--color-accent)/45"
                      : "decoration-border-strong"
                  )}
                >
                  hello
                </span>
                <span>@</span>
                <span
                  className={cn(
                    "underline underline-offset-4",
                    emailCopied
                      ? "decoration-(--color-accent)/45"
                      : "decoration-border-strong"
                  )}
                >
                  tweaks.dev
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute -top-1.5 -right-4.5 transition-opacity duration-150",
                    emailCopied
                      ? "text-(--color-accent)/85 opacity-100"
                      : "opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
                  )}
                >
                  {emailCopied ? <Check size={14} /> : <Copy size={14} />}
                </span>
                <span className="sr-only" aria-live="polite">
                  {emailCopied ? "Email address copied to clipboard" : ""}
                </span>
              </button>
              .
            </span>
          </p>
          <div className="h-1"></div>
          <p>
            See more of my work on{" "}
            <span className="whitespace-nowrap">
              <a
                href="https://github.com/Jayanth1312"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClickSound()}
                className="group relative inline-flex touch-manipulation items-center rounded-xs text-foreground hover:text-(--color-accent) focus-visible:text-(--color-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span>GitHub</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 -right-3.5 text-foreground opacity-0 transition-opacity duration-150 group-focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
                >
                  <GitHubLogoIcon />
                </span>
              </a>
              .
            </span>
          </p>
        </nav>
      </div>
      <div className="h-1"></div>
      <div className="flex items-center">
        <ArrowCtaLink href="/components" label="Browse all components" />
      </div>
    </section>
  )
}

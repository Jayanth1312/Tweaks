import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Input, PasswordInput } from "@/components/ui/input"

type AuthMode = "signin" | "signup"

const AUTH_BG_SRC = "/images/auth-bg.jpg"
const AUTH_BG_FALLBACK = "https://tweaks.w1ne.workers.dev/images/auth-bg.jpg"
const FAVICON_SRC = "/favicon.svg"
const FAVICON_FALLBACK = "https://tweaks.w1ne.workers.dev/favicon.svg"

function BrandMark({
  forceWhite = false,
}: {
  forceWhite?: boolean
}) {
  return (
    <div className="inline-flex items-center gap-2">
      <img
        src={FAVICON_SRC}
        onError={(e) => {
          if (e.currentTarget.src !== FAVICON_FALLBACK) {
            e.currentTarget.src = FAVICON_FALLBACK
          }
        }}
        alt=""
        className="size-6 shrink-0 -translate-y-[1px]"
      />
      <span
        className={
          forceWhite
            ? "text-sm leading-none font-medium tracking-tight text-white"
            : "text-sm leading-none font-medium tracking-tight text-(--color-fg)"
        }
      >
        Tweaks
      </span>
    </div>
  )
}

function GitHubIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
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

function GoogleIcon() {
  return (
    <svg width="15" height="15" viewBox="-1.5 -1.5 27 27" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.25 0-6-2.19-6.98-5.14H1.01v3.14C3.02 21.18 7.19 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.02 14.03c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.17H1.01A11.98 11.98 0 0 0 0 11.67c0 1.94.46 3.77 1.01 5.5l4.01-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.19 0 3.02 2.82 1.01 6.83l4.01 3.14C6 6.94 8.75 4.75 12 4.75Z"
      />
    </svg>
  )
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateName(value: string): string | undefined {
  if (!value.trim()) return "Name is required"
  return undefined
}

function validateEmail(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return "Email is required"
  if (!trimmed.includes("@")) return "Email must include an '@'"
  if (!EMAIL_REGEX.test(trimmed)) return "Enter a valid email address"
  return undefined
}

function validatePassword(value: string): string | undefined {
  if (!value) return "Password is required"
  if (value.length < 8) return "Min 8 characters required"
  if (!/[A-Z]/.test(value)) return "Add at least one uppercase letter"
  if (!/[a-z]/.test(value)) return "Add at least one lowercase letter"
  if (!/\d/.test(value)) return "Add at least one number"
  if (!/[^A-Za-z0-9]/.test(value)) return "Add at least one special character"
  return undefined
}

function AuthFormFields({ mode }: { mode: AuthMode }) {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<{
    name?: string
    email?: string
    password?: string
  }>({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [prevMode, setPrevMode] = useState(mode)

  if (prevMode !== mode) {
    setPrevMode(mode)
    setErrors({})
    setHasSubmitted(false)
    setSubmitted(false)
  }

  const isSignUp = mode === "signup"

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setHasSubmitted(true)

    const nextErrors = {
      name: isSignUp ? validateName(name) : undefined,
      email: validateEmail(email),
      password: validatePassword(password),
    }
    setErrors(nextErrors)

    if (nextErrors.name || nextErrors.email || nextErrors.password) {
      return
    }

    setSubmitted(true)
    window.setTimeout(() => setSubmitted(false), 1800)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
      {isSignUp && (
        <div className="flex flex-col gap-1.5">
          {errors.name ? (
            <span
              role="alert"
              className="truncate text-xs font-medium text-(--color-error)"
            >
              {errors.name}
            </span>
          ) : (
            <label
              htmlFor="auth-name"
              className="text-xs font-medium text-(--color-fg)"
            >
              Name
            </label>
          )}
          <Input
            id="auth-name"
            type="text"
            autoComplete="name"
            placeholder="Enter your name"
            value={name}
            invalid={Boolean(errors.name)}
            onChange={(e) => {
              const val = e.target.value
              setName(val)
              if (hasSubmitted) {
                setErrors((prev) => ({ ...prev, name: validateName(val) }))
              }
            }}
          />
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        {errors.email ? (
          <span
            role="alert"
            className="truncate text-xs font-medium text-(--color-error)"
          >
            {errors.email}
          </span>
        ) : (
          <label
            htmlFor="auth-email"
            className="text-xs font-medium text-(--color-fg)"
          >
            Email
          </label>
        )}
        <Input
          id="auth-email"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          value={email}
          invalid={Boolean(errors.email)}
          onChange={(e) => {
            const val = e.target.value
            setEmail(val)
            if (hasSubmitted) {
              setErrors((prev) => ({ ...prev, email: validateEmail(val) }))
            }
          }}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        {errors.password ? (
          <span
            role="alert"
            className="truncate text-xs font-medium text-(--color-error)"
          >
            {errors.password}
          </span>
        ) : (
          <label
            htmlFor="auth-password"
            className="text-xs font-medium text-(--color-fg)"
          >
            Password
          </label>
        )}
        <PasswordInput
          id="auth-password"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          placeholder="Enter your password"
          value={password}
          invalid={Boolean(errors.password)}
          onChange={(e) => {
            const val = e.target.value
            setPassword(val)
            if (hasSubmitted) {
              setErrors((prev) => ({
                ...prev,
                password: validatePassword(val),
              }))
            }
          }}
        />
        {!isSignUp && (
          <div className="pt-0.5">
            <button
              type="button"
              className="cursor-pointer text-xs text-(--color-muted) underline underline-offset-4 transition-colors hover:text-(--color-fg)"
            >
              Forgot password?
            </button>
          </div>
        )}
      </div>

      <Button type="submit" className="mt-1 w-full">
        {submitted
          ? isSignUp
            ? "Account created"
            : "Signed in"
          : isSignUp
            ? "Sign up"
            : "Sign in"}
      </Button>

      <div className="relative flex items-center py-1">
        <div className="grow border-t border-(--color-border)" />
        <span className="mx-3 shrink-0 text-xs text-(--color-muted)">or</span>
        <div className="grow border-t border-(--color-border)" />
      </div>

      <div className="flex flex-col gap-2.5 @3xl/auth:grid @3xl/auth:grid-cols-2">
        <Button type="button" variant="outline" className="w-full gap-2">
          <GitHubIcon />
          <span>GitHub</span>
        </Button>
        <Button type="button" variant="outline" className="w-full gap-2">
          <GoogleIcon />
          <span>Google</span>
        </Button>
      </div>

      {!isSignUp && (
        <p className="pt-0.5 text-center text-xs text-(--color-muted)">
          Can&apos;t sign in?{" "}
          <button
            type="button"
            className="cursor-pointer font-medium text-(--color-fg) underline-offset-4 hover:underline"
          >
            Reset password
          </button>
        </p>
      )}
    </form>
  )
}

export function AuthPage({
  defaultMode = "signin",
  embedded = false,
}: {
  defaultMode?: AuthMode
  embedded?: boolean
}) {
  const [mode, setMode] = useState<AuthMode>(defaultMode)
  const isSignUp = mode === "signup"
  const toggleMode = () => setMode((m) => (m === "signin" ? "signup" : "signin"))

  const heightClass = embedded ? "h-full min-h-full" : "min-h-dvh"

  return (
    <div
      className={`@container/auth relative w-full overflow-x-hidden bg-black text-(--color-fg) ${heightClass}`}
    >
      {/* Full-page stretched scenic background */}
      <img
        src={AUTH_BG_SRC}
        onError={(e) => {
          if (e.currentTarget.src !== AUTH_BG_FALLBACK) {
            e.currentTarget.src = AUTH_BG_FALLBACK
          }
        }}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      {/* Mobile Header + Bottom Sheet */}
      <div className={`relative z-10 flex flex-col @3xl/auth:hidden ${heightClass}`}>
        <div className="relative flex h-52 shrink-0 flex-col justify-between px-6 pt-6 pb-12 text-white">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-b from-black/45 via-black/30 to-black/75"
          />

          <div className="relative z-10">
            <BrandMark forceWhite />
          </div>

          <div className="relative z-10 flex flex-col gap-1">
            <h1 className="text-2xl font-medium tracking-tight">
              {isSignUp ? "Create account" : "Sign In"}
            </h1>
            <p className="text-xs text-white/80">
              {isSignUp
                ? "Create your account to start building with Tweaks."
                : "Sign in to access your components and pages."}
            </p>
          </div>
        </div>

        <div className="relative z-10 -mt-6 flex flex-1 flex-col justify-between rounded-t-3xl bg-(--color-bg) px-6 pt-3 pb-8 shadow-2xl">
          <div>
            <div
              aria-hidden="true"
              className="mx-auto mb-5 h-1 w-10 rounded-full bg-(--color-border)"
            />
            <AuthFormFields mode={mode} />
          </div>

          <p className="mt-auto pt-6 text-center text-xs text-(--color-muted)">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              type="button"
              onClick={toggleMode}
              className="cursor-pointer font-medium text-(--color-fg) underline underline-offset-4"
            >
              {isSignUp ? "Sign in" : "Sign up"}
            </button>
          </p>
        </div>
      </div>

      {/* Desktop Centered Card over Full-Page Background */}
      <div
        className={`relative z-10 hidden w-full items-center justify-center p-6 @3xl/auth:flex @5xl/auth:p-10 ${heightClass}`}
      >
        <div className="grid w-full max-w-[940px] grid-cols-2 overflow-hidden rounded-xl shadow-2xl ring-1 ring-(--color-border)/50">
          {/* Left Panel: Theme-Aware Form */}
          <div className="flex flex-col justify-between bg-(--color-bg) px-7 py-6 text-(--color-fg) @5xl/auth:px-10 @5xl/auth:py-8">
            <div>
              <BrandMark />
            </div>

            <div className="mx-auto flex w-full max-w-[310px] flex-col gap-4 py-6">
              <div className="flex flex-col gap-1 text-center">
                <h1 className="text-xl font-medium tracking-tight text-(--color-fg)">
                  {isSignUp ? "Create your account" : "Sign into your account"}
                </h1>
                <p className="text-xs text-(--color-muted)">
                  {isSignUp
                    ? "Get started with your Tweaks workspace."
                    : "Pick up right where you left off."}
                </p>
              </div>

              <AuthFormFields mode={mode} />
            </div>

            <p className="text-center text-xs text-(--color-muted)">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={toggleMode}
                className="cursor-pointer font-medium text-(--color-fg) underline underline-offset-4"
              >
                {isSignUp ? "Sign in" : "Sign up"}
              </button>
            </p>
          </div>

          {/* Right Panel: Transparent Window Showing Full-Page Background */}
          <div className="relative flex min-h-[630px] flex-col justify-end overflow-hidden border-y-[10px] border-r-[10px] border-(--color-bg) bg-transparent p-7 @5xl/auth:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-black/65 via-black/25 to-transparent"
            />

            <blockquote className="relative z-10 w-full self-start text-left">
              <p className="max-w-md text-base leading-relaxed font-medium text-white drop-shadow-md lg:text-lg">
                &ldquo;Make every detail perfect, and limit the number of
                details to perfect.&rdquo;
              </p>
              <footer className="mt-2 text-sm font-medium text-white/85 drop-shadow-sm">
                &mdash; Jack Dorsey
              </footer>
            </blockquote>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuthPage

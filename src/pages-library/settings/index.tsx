import { Dialog } from "@base-ui/react/dialog"
import { useState, useId, useRef } from "react"
import { CheckCircle2, Laptop, Monitor, ShieldCheck, Smartphone } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { OtpInput } from "@/components/ui/otp-input"
import { Button } from "@/components/ui/button"
import type { ComponentShowcaseProps } from "@/components-library/registry"
import { defaultSettings } from "@/lib/chat-settings"
import { SettingsPage, SettingsList } from "./settings-page"

const muted = "text-(--color-muted) text-xs leading-5"
const row =
  "grid gap-3 border-b border-(--color-border) py-(--row-space) @sm/settings:grid-cols-[40%_1fr] @sm/settings:items-center @sm/settings:gap-4"
const panel =
  "flex flex-wrap items-center gap-4 rounded-2xl border border-(--color-border) bg-(--color-surface) p-4"

function Heading({ title, hint }: { title: string; hint: string }) {
  return (
    <div>
      <h2 className="text-base font-medium tracking-tight">{title}</h2>
      <p className={muted}>{hint}</p>
    </div>
  )
}

const devices = [
  {
    name: "Safari on MacBook Pro",
    location: "Melbourne, Australia",
    when: "Current session",
    icon: Laptop,
  },
  {
    name: "Safari on iPhone",
    location: "Melbourne, Australia",
    when: "2 hours ago",
    icon: Smartphone,
  },
  { name: "Chrome on Windows", location: "Sydney, Australia", when: "5 days ago", icon: Monitor },
]

function Security({
  verified,
  setVerified,
  sessions,
  setSessions,
}: {
  verified: boolean
  setVerified: (value: boolean) => void
  sessions: typeof devices
  setSessions: (value: typeof devices) => void
}) {
  const [setup, setSetup] = useState(false)
  const codeId = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const host = useRef<HTMLElement | null>(null)
  function toggleSetup(next: boolean) {
    host.current = trigger.current?.closest('[role="dialog"]') ?? null
    setCode("")
    setMessage("")
    setSetup(next)
  }
  const [code, setCode] = useState("")
  const [message, setMessage] = useState("")
  return (
    <>
      <Heading title="Security" hint="Manage sign-in verification and review your devices." />
      <div className={panel + " my-5"}>
        <ShieldCheck size={22} className={verified ? "text-(--color-success)" : ""} />
        <div className="min-w-0 flex-1">
          <p className="font-medium">
            {verified ? "Two-step verification is on" : "Add a second sign-in step"}
          </p>
          <p className={muted}>This preview uses a sample code and simulated sessions.</p>
        </div>
      </div>
      <div className={row}>
        <div>
          Two-step verification
          <p className={muted}>Require a code when signing in on a new device.</p>
        </div>
        <Dialog.Root open={setup} onOpenChange={toggleSetup}>
          <div className="flex items-center gap-3 @sm/settings:justify-end">
            <Switch
              ref={trigger}
              size="sm"
              aria-label="Authenticator app"
              aria-haspopup="dialog"
              checked={verified}
              onCheckedChange={(on) => {
                if (on) toggleSetup(true)
                else {
                  setVerified(false)
                  setMessage("Verification disabled for this preview.")
                }
              }}
            />
            Authenticator app
            {verified && <CheckCircle2 size={16} className="text-(--color-success)" />}
          </div>
          <Dialog.Portal container={host}>
            <Dialog.Backdrop forceRender className="absolute inset-0 z-70 bg-black/45" />
            <div className="pointer-events-none absolute inset-0 z-71 grid place-items-center p-3">
              <Dialog.Popup
                finalFocus={trigger}
                initialFocus={() => document.getElementById(codeId)}
                className="pointer-events-auto max-h-full w-full max-w-[360px] min-w-0 overflow-auto rounded-2xl border border-(--color-border) bg-(--color-panel-float) p-4 text-(--color-fg) shadow-2xl outline-none"
              >
                <Dialog.Title className="text-base font-medium">
                  Set up two-step verification
                </Dialog.Title>
                <Dialog.Description className={muted + " mt-1 mb-4"}>
                  <label htmlFor={codeId}>
                    Enter the demo code{" "}
                    <strong className="font-mono text-(--color-fg)">123456</strong> to verify your
                    authenticator app.
                  </label>
                </Dialog.Description>
                <form
                  onSubmit={(event) => {
                    event.preventDefault()
                    if (code !== "123456") {
                      setMessage("Code didn’t match. Try 123456.")
                      return
                    }
                    toggleSetup(false)
                    setVerified(true)
                    setMessage("Verification enabled for this preview.")
                  }}
                >
                  <OtpInput
                    id={codeId}
                    variant="double"
                    value={code}
                    onValueChange={(value) => {
                      setCode(value)
                      setMessage("")
                    }}
                  />
                  <p role="alert" className="mt-2 text-xs text-(--color-error) empty:hidden">
                    {message}
                  </p>
                  <div className="mt-5 flex justify-end gap-2">
                    <Dialog.Close render={<Button variant="ghost" size="sm" type="button" />}>
                      Cancel
                    </Dialog.Close>
                    <Button size="sm" type="submit" disabled={code.length !== 6}>
                      Verify
                    </Button>
                  </div>
                </form>
              </Dialog.Popup>
            </div>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
      <SettingsList
        title="Browsers and devices"
        hint="Sign out of any session you no longer use."
        action={
          <Button
            size="sm"
            variant="outline"
            disabled={sessions.length < 2}
            onClick={() => setSessions([devices[0]])}
          >
            Sign out other devices
          </Button>
        }
        rows={sessions.map(({ name, location, when, icon: Icon }) => ({
          id: name,
          label: name,
          description: location,
          status: when,
          icon: <Icon size={18} />,
          action: name !== devices[0].name && (
            <Button
              variant="outline"
              size="sm"
              aria-label={"Sign out of " + name}
              onClick={() => {
                setSessions(sessions.filter((device) => device.name !== name))
                setMessage("Signed out of " + name + ".")
              }}
            >
              Sign out
            </Button>
          ),
        }))}
      />
      {!setup && (
        <p role="status" className={muted}>
          {message}
        </p>
      )}
    </>
  )
}

export default function SettingsShowcase({ standalone, thumbnail }: ComponentShowcaseProps) {
  const [verified, setVerified] = useState(false)
  const [sessions, setSessions] = useState(devices)
  const [links, setLinks] = useState(["Planning a portfolio review", "Ideas for a weekend trip"])
  const [compare, setCompare] = useState(false)
  const [connected, setConnected] = useState(["Calendar"])
  const [report, setReport] = useState(false)
  return (
    <SettingsPage
      embedded={!standalone}
      thumbnail={thumbnail}
      background="/images/auth-bg.jpg"
      defaultValue={{
        ...defaultSettings,
        photo: "/images/portrait-44.jpg",
        profile: {
          "Full name": "Olivia Bennett",
          Username: "oliviab",
          "Contact email": "olivia@example.com",
          Nickname: "Olivia",
          Occupation: "Product designer",
        },
      }}
      account={
        <Security
          verified={verified}
          setVerified={setVerified}
          sessions={sessions}
          setSessions={setSessions}
        />
      }
      billing={{
        plan: "Free plan",
        summary: "Personal workspace · Sample billing history",
        details: compare ? (
          <p className={panel + " mt-4"}>
            Pro adds higher message limits, longer conversations and priority access. This preview
            does not process payments.
          </p>
        ) : null,
        features: [
          "Chat on desktop and mobile",
          "Search the web and summarize files",
          "Create charts and documents",
          "Personalize answers with saved instructions",
        ],
        manage: (
          <Button size="sm" onClick={() => setCompare(!compare)} aria-expanded={compare}>
            {compare ? "Hide comparison" : "Compare plans"}
          </Button>
        ),
        invoices: ["Jul 1, 2026", "Jun 1, 2026", "May 1, 2026"].map((date, i) => ({
          id: String(107 - i),
          date,
          total: "$20.00",
          status: "Paid",
          details: "Sample invoice #" + (107 - i) + " · Pro subscription · One month",
        })),
      }}
      privacy={
        <SettingsList
          title="Shared chats"
          hint="Removing a sample link keeps the original conversation."
          empty="No shared links."
          rows={links.map((link) => ({
            id: link,
            label: link,
            action: (
              <Button
                size="sm"
                variant="outline"
                aria-label={"Revoke link to " + link}
                onClick={() => setLinks(links.filter((item) => item !== link))}
              >
                Revoke link
              </Button>
            ),
          }))}
        />
      }
      plugins={
        <SettingsList
          title="Connected apps"
          hint="Preview connections without granting access."
          rows={["Calendar", "Drive", "Notes"].map((name) => {
            const active = connected.includes(name)
            const label = active ? "Disconnect" : "Connect"
            return {
              id: name,
              label: name,
              action: (
                <Button
                  size="sm"
                  variant="outline"
                  aria-label={label + " " + name}
                  onClick={() =>
                    setConnected(
                      active ? connected.filter((n) => n !== name) : [...connected, name],
                    )
                  }
                >
                  {label}
                </Button>
              ),
            }
          })}
        />
      }
      report={
        <section className="mt-8">
          <Button
            size="sm"
            variant="outline"
            aria-expanded={report}
            onClick={() => setReport(!report)}
          >
            {report ? "Hide report" : "View weekly report"}
          </Button>
          {report && (
            <p className={panel + " mt-3"}>
              Sample week · 12 conversations · 4 active days · 3 breaks
            </p>
          )}
        </section>
      }
    />
  )
}

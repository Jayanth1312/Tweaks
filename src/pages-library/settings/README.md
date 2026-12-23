# Settings integration

The registry installs `src/pages/settings.tsx`, `src/lib/chat-settings.ts` and the Tweak primitives they use. The gallery wrapper in `index.tsx` contains the sample profile, verification code, invoices and connections. Those records stay out of the installation.

Use React 19 and Tailwind v4 with the Tweak [theme tokens](../../index.css). Map the background, foreground, panel, surface, border, muted text, error and accent roles in both themes if your application uses different token names.

## Connect your app

```tsx
import { useState } from "react"
import { SettingsPage, type BillingInfo } from "@/pages/settings"
import { defaultSettings, type SettingsValue } from "@/lib/chat-settings"

export function Preferences({ billing }: { billing?: BillingInfo }) {
  const [settings, setSettings] = useState<SettingsValue>(defaultSettings)
  return (
    <SettingsPage
      value={settings}
      onChange={setSettings}
      billing={billing}
      hiddenSections={["Code", "Plugins"]}
    />
  )
}
```

Initialize from the signed-in account and update local state immediately in `onChange`. Persist through your app's API, debounce free-text edits and surface save failures. Photo changes provide a data URL. Replace it with your uploaded image URL after saving. The JSON download includes profile fields and custom instructions. It excludes the photo, invoices and sessions.

| Integration | Where to connect it |
| --- | --- |
| Dialog | Use `open` and `onOpenChange` together for controlled visibility. Use `embedded` in a parent with a defined height. Pass a local image URL to `background`. |
| Account | Pass your verification and device management UI to `account`. Use `SettingsList` for session rows. Verify email and identity changes through your provider. |
| Billing | Supply `billing.plan`, `summary`, `features` and `invoices`. Pass a portal action to `manage` and invoice links to each row's `details`. Billing is hidden when omitted. |
| Privacy and integrations | Use `privacy` for link management, `plugins` for connection actions and `apiKeysUrl` for the developer console. |
| Wellbeing | Use `report` for usage data. Interpret quiet hours in local time. A later start than end crosses midnight. Equal times mean the entire selected day. |
| Preferences | Edit groups in `lib/chat-settings.ts`. Keep keys stable when changing labels. Use `requires` to disable dependent options and `clearWhenDisabled` to reset them. |

The controls report preferences. The host application applies them to chat responses, notification delivery, scheduling, privacy and integrations. Keep credentials and service tokens outside the settings value.

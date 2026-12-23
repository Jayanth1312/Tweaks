export const initialProfile = {
  "Full name": "",
  Username: "",
  "Contact email": "",
  Nickname: "",
  Occupation: "",
}
export type Field = keyof typeof initialProfile

export const styles = {
  Balanced: "Here’s a plan for your week.",
  Friendly: "Let’s make this week a little easier!",
  Direct: "Weekly plan",
}
export const initialStyle = {
  tone: "Balanced" as keyof typeof styles,
  concise: true,
  instructions: "",
}

// Stable keys keep stored preferences independent of display copy.
type Option = {
  key: string
  label: string
  hint?: string
  choices?: readonly string[]
  requires?: string
  clearWhenDisabled?: boolean
  initial: boolean | string
}
export type Group = { title: string; options: readonly Option[] }
export const groups = {
  Appearance: [
    {
      title: "General",
      options: [
        {
          key: "theme",
          label: "Theme",
          initial: "App default",
          choices: ["App default", "Light", "Dark"],
        },
        {
          key: "interfaceFont",
          label: "Interface font",
          initial: "Default",
          choices: ["Default", "System", "Serif"],
        },
        {
          key: "responseFont",
          label: "Response font",
          initial: "Sans serif",
          choices: ["Sans serif", "Serif", "Monospace"],
        },
        {
          key: "width",
          label: "Conversation width",
          initial: "Standard",
          choices: ["Narrow", "Standard", "Wide"],
        },
      ],
    },
    {
      title: "Accessibility",
      options: [
        {
          key: "motion",
          label: "Reduce motion",
          hint: "Skip the window animation.",
          initial: false,
        },
        { key: "contrast", label: "Increase text contrast", initial: false },
        { key: "scroll", label: "Scroll to new messages", initial: true },
        { key: "shortcuts", label: "Single-key shortcuts", initial: true },
      ],
    },
  ],
  Personalization: [
    {
      title: "Memory",
      options: [
        {
          key: "memory",
          label: "Use saved preferences",
          hint: "Apply details you’ve asked the assistant to remember.",
          initial: false,
        },
        {
          key: "history",
          label: "Reference previous chats",
          initial: false,
          requires: "memory",
          clearWhenDisabled: true,
        },
      ],
    },
  ],
  Capabilities: [
    {
      title: "Chat tools",
      options: [
        {
          key: "documents",
          label: "Document workspace",
          hint: "Open drafts and code beside the conversation.",
          initial: true,
        },
        {
          key: "files",
          label: "Create and edit files",
          requires: "documents",
          clearWhenDisabled: true,
          initial: true,
        },
        { key: "charts", label: "Charts and diagrams", initial: true },
        { key: "web", label: "Web search", initial: false },
      ],
    },
    {
      title: "Voice",
      options: [
        {
          key: "language",
          label: "Spoken language",
          initial: "Automatic",
          choices: ["Automatic", "English", "Spanish", "French", "Hindi", "Japanese"],
        },
        {
          key: "dictation",
          label: "Dictation language",
          initial: "Automatic",
          choices: ["Automatic", "English", "Spanish", "French", "Hindi", "Japanese"],
        },
        {
          key: "speed",
          label: "Playback speed",
          initial: "1×",
          choices: ["0.75×", "1×", "1.25×", "1.5×", "2×"],
        },
      ],
    },
  ],
  Notifications: [
    {
      title: "Push notifications",
      options: [
        { key: "responses", label: "Finished responses", initial: true },
        { key: "requests", label: "Questions and approval requests", initial: true },
      ],
    },
    {
      title: "Email notifications",
      options: [
        { key: "mentions", label: "Mentions and replies", initial: true },
        {
          key: "comments",
          label: "Comments on shared work",
          hint: "Include comments that don’t mention you directly.",
          initial: false,
        },
        { key: "invitations", label: "Shared chat invitations", initial: true },
      ],
    },
  ],
  Privacy: [
    {
      title: "Preferences",
      options: [
        {
          key: "location",
          label: "Use approximate location",
          hint: "Include your region when suggesting local results.",
          initial: false,
        },
        { key: "analytics", label: "Share usage analytics", initial: false },
        { key: "training", label: "Allow chats to improve models", initial: false },
      ],
    },
  ],
  Wellbeing: [
    {
      title: "Time and focus",
      options: [
        {
          key: "breaks",
          label: "Break reminders",
          initial: "Off",
          choices: ["Off", "15 minutes", "30 minutes", "45 minutes", "1 hour", "2 hours"],
        },
        {
          key: "quiet",
          label: "Quiet hours",
          hint: "Pause notifications during the selected times.",
          initial: false,
        },
      ],
    },
  ],
  Plugins: [
    {
      title: "Permissions",
      options: [
        { key: "plugins", label: "Use connected apps in chats", initial: false },
        { key: "confirm", label: "Ask before sharing a file", initial: true, requires: "plugins" },
      ],
    },
  ],
  Code: [
    {
      title: "Editor",
      options: [
        { key: "wrap", label: "Wrap long lines", initial: true },
        { key: "lineNumbers", label: "Show line numbers", initial: true },
        {
          key: "indent",
          label: "Indentation",
          initial: "2 spaces",
          choices: ["2 spaces", "4 spaces", "Tabs"],
        },
      ],
    },
    {
      title: "Review",
      options: [
        { key: "diff", label: "Show changes before applying edits", initial: true },
        { key: "tests", label: "Suggest tests after edits", initial: false },
      ],
    },
  ],
} as const satisfies Record<string, readonly Group[]>

export type GroupName = keyof typeof groups
type Setting = (typeof groups)[GroupName][number]["options"][number]
export type Options = {
  [K in Setting["key"]]: Extract<Setting, { key: K }>["initial"] extends boolean ? boolean : string
}
const defaults = Object.fromEntries(
  Object.values(groups).flatMap((list) =>
    list.flatMap((group) => group.options.map((option) => [option.key, option.initial])),
  ),
) as Options

export const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

/** Starting values for the host app. Keep billing, session identifiers and secrets outside this object. */
export const defaultSettings = {
  profile: initialProfile,
  photo: "",
  personalization: initialStyle,
  options: defaults,
  schedule: { days: days.slice(1, 6), start: "22:00", end: "07:00" },
}
export type SettingsValue = typeof defaultSettings

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import {
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard as CreditCardIcon,
  ShieldCheck,
  Tag,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CardField, type CardDetails } from "@/components/ui/card-field"
import { Checkbox } from "@/components/ui/checkbox"
import { EmailInput, Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Toaster, toast } from "@/components/ui/sonner"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type PaymentMethodTab = "card" | "paypal" | "apple"

const BACKDROP_SRC = "/images/auth-bg.jpg"
const BACKDROP_FALLBACK = "https://tweaks.w1ne.workers.dev/images/auth-bg.jpg"
const WIDE_LAYOUT_REM = 56 // Tailwind's @4xl container breakpoint.
const FAVICON_SRC = "/favicon.svg"
const FAVICON_FALLBACK = "https://tweaks.w1ne.workers.dev/favicon.svg"
const PROMO_CODE = "TWEAK20"
const INPUT_CLASS =
  "h-12 rounded-[14px] bg-(--color-bg) text-base sm:text-[15px]"

const PLAN_PERKS = [
  "Unlimited projects and workspaces",
  "Registry CLI and custom theme tokens",
  "Priority builds and email support",
]

function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`
}

function validateCardholderName(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return "Enter the cardholder name."
  if (trimmed.length < 2 || /\d/.test(trimmed)) {
    return "Enter a valid full name (letters only)."
  }
  return undefined
}

function PayPalMark() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 3.72a.77.77 0 0 1 .76-.648h6.416c2.885 0 4.864 1.384 4.462 4.303-.384 2.785-2.37 4.458-5.342 4.458H8.836l-1.14 7.856a.641.641 0 0 1-.62.648Zm12.373-11.27c-.45 2.707-2.345 4.374-5.228 4.374h-2.16l-.932 6.417a.55.55 0 0 1-.543.47H7.82a.45.45 0 0 1-.444-.52l.16-.993h2.15a.64.64 0 0 0 .632-.542l.84-5.78h1.855c3.412 0 5.792-1.91 6.322-5.174.167-.997.073-1.855-.252-2.548.43.845.553 1.933.366 3.296Z" />
    </svg>
  )
}

function AppleMark() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
    </svg>
  )
}

export function BillingPage({ embedded = false }: { embedded?: boolean }) {
  const pageRef = useRef<HTMLDivElement>(null)
  const [showBackdrop, setShowBackdrop] = useState(false)
  const [method, setMethod] = useState<PaymentMethodTab>("card")
  const [annual, setAnnual] = useState(true)
  const [promoInput, setPromoInput] = useState("")

  const [holderName, setHolderName] = useState("")
  const [nameTouched, setNameTouched] = useState(false)
  const [billingEmail, setBillingEmail] = useState("")
  const [billingAddress, setBillingAddress] = useState("")
  const [saveCard, setSaveCard] = useState(true)

  const [paypalAccount, setPaypalAccount] = useState("primary")
  const [appleDevice, setAppleDevice] = useState("macbook")
  const cardPanelRef = useRef<HTMLDivElement | null>(null)
  const [cardPanelHeight, setCardPanelHeight] = useState<number | null>(null)

  useLayoutEffect(() => {
    const page = pageRef.current
    if (!page) return

    const update = (width: number) => {
      const rootFontSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
      setShowBackdrop(width >= WIDE_LAYOUT_REM * rootFontSize)
    }
    update(page.clientWidth)
    const observer = new ResizeObserver(([entry]) => {
      if (entry) update(entry.contentRect.width)
    })
    observer.observe(page)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const el = cardPanelRef.current
    if (!el || method !== "card") return

    const update = (height: number) => {
      if (height > 0) setCardPanelHeight(height)
    }
    // Keep fractional CSS pixels so switching tabs doesn't recenter the checkout.
    update(Number.parseFloat(getComputedStyle(el).height))

    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) update(entry.contentRect.height)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [method])

  const nameError = nameTouched ? validateCardholderName(holderName) : undefined
  const promoApplied = promoInput.trim().toUpperCase() === PROMO_CODE

  const monthlyBase = 24
  const subtotal = annual ? monthlyBase * 12 : monthlyBase
  const annualDiscount = annual ? Number((subtotal * 0.2).toFixed(2)) : 0
  const afterAnnual = subtotal - annualDiscount
  const promoDiscount = promoApplied
    ? Number((afterAnnual * 0.2).toFixed(2))
    : 0
  const totalDue = Math.max(0, Number((afterAnnual - promoDiscount).toFixed(2)))
  const annualSavings = Number((monthlyBase * 12 * 0.2).toFixed(2))

  const handleCardPay = async (card: CardDetails) => {
    setNameTouched(true)
    const holderIssue = validateCardholderName(holderName)
    if (holderIssue) {
      toast.error(holderIssue)
      throw new Error(holderIssue)
    }
    if (!billingEmail.trim()) {
      toast.error("Please enter a contact email")
      throw new Error("Missing contact email")
    }
    await new Promise((resolve) => setTimeout(resolve, 600))
    toast.success(
      `Payment of ${formatCurrency(totalDue)} confirmed (•••• ${card.last4})`
    )
  }

  const billingCycle = (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-xl border border-(--color-border) bg-(--color-bg)/40 px-3 py-2 @lg/billing:px-4 @lg/billing:py-3">
      <div className="flex items-center gap-2.5">
        <Switch
          size="xs"
          checked={annual}
          onCheckedChange={setAnnual}
          label="Annual billing"
          aria-label="Toggle annual billing"
        />
        <Badge
          variant="success"
          size="sm"
          className="h-[18px] px-1.5 text-[10px] leading-none"
        >
          Save 20%
        </Badge>
      </div>
      <span className="font-mono text-xs tabular-nums text-(--color-muted)">
        {annual
          ? `You save ${formatCurrency(annualSavings)}`
          : `Save ${formatCurrency(annualSavings)}/yr`}
      </span>
    </div>
  )

  const planPerks = (
    <div className="space-y-1.5 @4xl/billing:space-y-4">
      <p className="text-sm font-medium text-(--color-fg)">
        Included in Pro
      </p>
      <ul className="space-y-1 @4xl/billing:space-y-3">
        {PLAN_PERKS.map((perk) => (
          <li
            key={perk}
            className="flex items-center gap-2.5 text-[13px] text-(--color-muted)"
          >
            <Check className="size-4 shrink-0 text-(--color-success)" />
            <span>{perk}</span>
          </li>
        ))}
      </ul>
    </div>
  )

  const discountField = (
    <Input
      label="Discount code"
      labelClassName="text-sm"
      value={promoInput}
      onChange={(e) => setPromoInput(e.target.value)}
      placeholder="Promo code (try TWEAK20)"
      leadingIcon={<Tag className="size-3.5" />}
      trailingElement={
        promoApplied ? (
          <CheckCircle2
            aria-label="Valid discount code"
            className="size-4 text-(--color-success)"
          />
        ) : undefined
      }
      className={INPUT_CLASS}
    />
  )

  const priceBreakdown = (
    <div className="flex flex-col gap-1.5 @4xl/billing:min-h-[104px] @4xl/billing:gap-3">
      <div className="flex items-center justify-between">
        <span className="text-(--color-muted)">
          Subtotal ({annual ? "12 months" : "1 month"})
        </span>
        <span className="font-mono tabular-nums text-(--color-fg)">
          {formatCurrency(subtotal)}
        </span>
      </div>

      {annualDiscount > 0 && (
        <div className="flex items-center justify-between text-(--color-success)">
          <span className="inline-flex items-center gap-1.5">
            Annual discount
            <Badge
              variant="success"
              size="sm"
              className="h-[18px] px-1.5 text-[10px] leading-none"
            >
              20%
            </Badge>
          </span>
          <span className="font-mono tabular-nums">
            -{formatCurrency(annualDiscount)}
          </span>
        </div>
      )}

      {promoApplied && (
        <div className="flex items-center justify-between text-(--color-success)">
          <span className="inline-flex items-center gap-1.5">
            Promo
            <Badge
              variant="success"
              size="sm"
              className="h-[18px] px-1.5 text-[10px] leading-none"
            >
              TWEAK20
            </Badge>
          </span>
          <span className="font-mono tabular-nums">
            -{formatCurrency(promoDiscount)}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-(--color-muted)">Estimated tax</span>
        <span className="font-mono tabular-nums text-(--color-fg)">
          $0.00
        </span>
      </div>
    </div>
  )

  const contactFields = (
    <>
      <EmailInput
        label="Contact email"
        labelClassName="text-sm"
        value={billingEmail}
        onChange={(e) => setBillingEmail(e.target.value)}
        placeholder="john.doe@acme.app"
        className={INPUT_CLASS}
      />

      <Input
        label="Name on card"
        labelClassName="text-sm"
        error={nameError}
        value={holderName}
        onChange={(e) => setHolderName(e.target.value)}
        onBlur={() => setNameTouched(true)}
        placeholder="John Doe"
        autoComplete="cc-name"
        className={INPUT_CLASS}
      />
    </>
  )

  const heightClass = embedded
    ? "min-h-full"
    : "min-h-[calc(100dvh-var(--preview-controls-inset,0px))]"

  return (
    <div
      ref={pageRef}
      className={`@container/billing relative flex w-full flex-col items-center justify-center overflow-hidden bg-(--color-surface) font-sans text-(--color-fg) ${heightClass}`}
    >
      {!embedded && <Toaster position="bottom-right" closeButton />}

      {showBackdrop && (
        <>
          <img
            src={BACKDROP_SRC}
            onError={(e) => {
              if (e.currentTarget.src !== BACKDROP_FALLBACK) {
                e.currentTarget.src = BACKDROP_FALLBACK
              }
            }}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 backdrop-blur-[2px]"
          />
        </>
      )}

      <div className="relative z-10 grid w-full flex-1 grid-cols-1 grid-rows-[auto_1fr] bg-(--color-surface) @4xl/billing:my-6 @4xl/billing:w-[calc(100%-4rem)] @4xl/billing:max-w-5xl @4xl/billing:flex-none @4xl/billing:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] @4xl/billing:grid-rows-1 @4xl/billing:overflow-hidden @4xl/billing:rounded-3xl @4xl/billing:border @4xl/billing:border-(--color-border) @4xl/billing:shadow-2xl">
        {/* Left column: Summary, Plan & Bill Breakdown */}
        <div className="flex min-w-0 flex-col gap-4 border-b border-(--color-border) bg-(--color-surface-2)/70 px-4 py-3 @lg/billing:px-6 @4xl/billing:gap-8 @4xl/billing:border-r @4xl/billing:border-b-0 @4xl/billing:p-8">
          <div className="flex flex-col gap-3 @4xl/billing:gap-8">
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2">
                <img
                  src={FAVICON_SRC}
                  onError={(e) => {
                    if (e.currentTarget.src !== FAVICON_FALLBACK) {
                      e.currentTarget.src = FAVICON_FALLBACK
                    }
                  }}
                  alt=""
                  className="size-5 shrink-0"
                />
                <span className="text-sm font-semibold tracking-tight text-(--color-fg)">
                  Tweaks
                </span>
              </div>
              <span className="font-mono text-[11px] text-(--color-muted)/70">
                Order #TWK-2049
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 @4xl/billing:items-start">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-base font-semibold leading-tight text-(--color-fg)">
                    Pro Plan
                  </span>
                  <Badge
                    variant="accent"
                    size="sm"
                    className="hidden h-[18px] px-1.5 text-[10px] leading-none @4xl/billing:inline-flex"
                  >
                    Popular
                  </Badge>
                </div>
                <p className="text-xs leading-tight text-(--color-muted)">
                  {annual ? "Billed annually" : "Billed monthly"}
                  <span className="hidden @4xl/billing:inline">, unlimited projects</span>
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 @4xl/billing:hidden">
                <span className="text-xs leading-tight text-(--color-muted)">Due today</span>
                <span className="font-mono text-xl font-semibold leading-none tabular-nums">
                  {formatCurrency(totalDue)}
                </span>
              </div>
              <div className="hidden shrink-0 items-baseline justify-end gap-0.5 text-right @4xl/billing:flex">
                <span className="font-mono text-xl font-semibold leading-none @lg/billing:text-2xl tabular-nums text-(--color-fg)">
                  {annual ? "$19.20" : "$24.00"}
                </span>
                <span className="text-xs font-medium text-(--color-muted)">
                  /mo
                </span>
              </div>
            </div>

            <div className="hidden @4xl/billing:grid @4xl/billing:gap-8">
              {billingCycle}
              {planPerks}
            </div>
          </div>

          <div className="mt-auto hidden flex-col gap-5 pt-2 @4xl/billing:flex">
            {discountField}

            <div className="flex flex-col gap-2.5 text-xs">
              {priceBreakdown}

              <div className="flex items-center justify-between border-t border-(--color-border) pt-3 text-base font-semibold">
                <span>Due today</span>
                <span className="font-mono text-xl tabular-nums @lg/billing:text-2xl">
                  {formatCurrency(totalDue)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Payment Details */}
        <div className="flex min-w-0 flex-col gap-3 p-4 @lg/billing:p-6 @4xl/billing:gap-6 @4xl/billing:p-8">
          <div className="space-y-1">
            <h2 className="text-base font-semibold leading-tight text-(--color-fg)">
              Payment details
            </h2>
            <p className="hidden text-xs leading-tight text-(--color-muted) @4xl/billing:block">
              Complete your purchase by providing your payment information.
            </p>
          </div>

          <details className="group rounded-xl border border-(--color-border) @4xl/billing:hidden">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-3 text-sm font-medium text-(--color-fg) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-accent) [&::-webkit-details-marker]:hidden">
              <span>Billing &amp; discounts</span>
              <span className="flex items-center gap-2">
                {promoApplied && (
                  <span className="text-xs text-(--color-success)">Code applied</span>
                )}
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 shrink-0 text-(--color-muted) group-open:rotate-180"
                />
              </span>
            </summary>
            <div className="flex flex-col gap-4 border-t border-(--color-border) p-3">
              {billingCycle}
              {discountField}
              <div className="border-b border-(--color-border) pb-4 text-xs">
                {priceBreakdown}
              </div>
              {planPerks}
            </div>
          </details>

          <div className="flex flex-1 flex-col gap-3">
            <span className="hidden text-sm font-medium text-(--color-fg) @4xl/billing:block">
              Payment method
            </span>

            <Tabs
              value={method}
              onValueChange={(v) => setMethod(v as PaymentMethodTab)}
              variant="segmented"
              size="sm"
              className="flex-1 gap-4 @4xl/billing:gap-6"
              style={
                cardPanelHeight
                  ? ({ "--card-tab-h": `${cardPanelHeight}px` } as CSSProperties)
                  : undefined
              }
            >
              <TabsList aria-label="Payment method" className="grid h-12 w-full grid-cols-3 @lg/billing:h-10">
                <TabsTrigger value="card" className="min-w-0 px-1 text-xs @lg/billing:px-3">
                  <CreditCardIcon className="hidden size-3.5 shrink-0 -translate-y-[0.5px] @xs/billing:block" />
                  <span>Credit card</span>
                </TabsTrigger>
                <TabsTrigger value="paypal" className="min-w-0 px-1 text-xs @lg/billing:px-3">
                  <span className="hidden -translate-y-[0.5px] items-center @xs/billing:inline-flex">
                    <PayPalMark />
                  </span>
                  <span>PayPal</span>
                </TabsTrigger>
                <TabsTrigger value="apple" className="min-w-0 px-1 text-xs @lg/billing:px-3">
                  <span className="hidden -translate-y-[1px] items-center @xs/billing:inline-flex">
                    <AppleMark />
                  </span>
                  <span>Apple Pay</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="card" className="mt-0">
                <div ref={cardPanelRef} className="flex flex-col gap-4 @4xl/billing:gap-5">
                  <div className="hidden flex-col gap-5 @4xl/billing:flex">
                    {contactFields}
                  </div>

                  <CardField
                    amount={totalDue}
                    currency="$"
                    testMode={false}
                    onPay={handleCardPay}
                    className="max-w-none border-0 bg-transparent p-0 shadow-none sm:p-0 dark:shadow-none [&_button[type=submit]]:h-12 [&_button[type=submit]]:w-full [&_button[type=submit]]:rounded-[14px] [&_button[type=submit]]:bg-(--color-fg) [&_button[type=submit]]:text-(--color-bg) [&_button[type=submit]:disabled]:opacity-70"
                    beforeSubmit={
                      <div className="flex flex-col gap-4 pb-2.5 @4xl/billing:gap-5">
                        <div className="flex flex-col gap-4 @4xl/billing:hidden">
                          {contactFields}
                        </div>

                        <Input
                          label="Billing address"
                          labelClassName="text-sm"
                          value={billingAddress}
                          onChange={(e) => setBillingAddress(e.target.value)}
                          placeholder="123 Market St, San Francisco, CA"
                          autoComplete="street-address"
                          className={INPUT_CLASS}
                        />

                        <Checkbox
                          checked={saveCard}
                          onCheckedChange={(checked) =>
                            setSaveCard(Boolean(checked))
                          }
                          label="Save card for future purchases"
                        />
                      </div>
                    }
                  />
                </div>
              </TabsContent>

              <TabsContent
                value="paypal"
                className="mt-0 @4xl/billing:min-h-(--card-tab-h)"
              >
                <div className="flex flex-col gap-4">
                  <RadioGroup
                    variant="card"
                    value={paypalAccount}
                    onValueChange={setPaypalAccount}
                    className="gap-2.5"
                  >
                    <RadioGroupItem
                      value="primary"
                      label={
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-medium text-(--color-fg)">
                            <PayPalMark />
                            John Doe
                          </span>
                          <span className="text-xs text-(--color-muted)">
                            Connected
                          </span>
                        </div>
                      }
                      description="john.doe@acme.app"
                    />
                  </RadioGroup>

                  <div className="flex items-center gap-3 text-xs text-(--color-muted)">
                    <div className="h-px flex-1 bg-(--color-border)" />
                    <span>Or link another account</span>
                    <div className="h-px flex-1 bg-(--color-border)" />
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    className="w-full gap-2 font-semibold italic"
                    onClick={() => toast.info("Redirecting to PayPal...")}
                  >
                    <PayPalMark />
                    PayPal
                  </Button>

                  <Button
                    type="button"
                    className="w-full gap-1.5"
                    onClick={() =>
                      toast.success(
                        `PayPal payment of ${formatCurrency(totalDue)} confirmed`
                      )
                    }
                  >
                    <Check className="size-3.5" />
                    Pay {formatCurrency(totalDue)} with PayPal
                  </Button>
                </div>
              </TabsContent>

              <TabsContent
                value="apple"
                className="mt-0 @4xl/billing:min-h-(--card-tab-h)"
              >
                <div className="flex flex-col gap-4">
                  <RadioGroup
                    variant="card"
                    value={appleDevice}
                    onValueChange={setAppleDevice}
                    className="gap-2.5"
                  >
                    <RadioGroupItem
                      value="macbook"
                      label={
                        <span className="inline-flex items-center gap-1.5 font-medium text-(--color-fg)">
                          <AppleMark />
                          MacBook Pro · Touch ID
                        </span>
                      }
                      description="Apple Card •••• 6190"
                    />
                  </RadioGroup>

                  <div className="flex items-center gap-2 rounded-xl border border-(--color-border) bg-(--color-surface-2) px-3 py-2.5 text-xs text-(--color-muted)">
                    <ShieldCheck className="size-4 shrink-0 text-(--color-success)" />
                    <span>
                      Biometric verification keeps your card number private.
                    </span>
                  </div>

                  <Button
                    type="button"
                    className="w-full gap-1.5"
                    onClick={() =>
                      toast.success(
                        `Apple Pay payment of ${formatCurrency(totalDue)} confirmed`
                      )
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-2 leading-none">
                      <AppleMark />
                      <span>Pay {formatCurrency(totalDue)} with Apple Pay</span>
                    </span>
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}

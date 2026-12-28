import type { ComponentShowcaseProps } from "@/components-library/registry"
import { AuthPage } from "./auth-page"

export default function AuthPageShowcase({
  standalone = false,
  thumbnail = false,
}: ComponentShowcaseProps) {
  if (standalone) {
    return <AuthPage background="/images/auth-bg.jpg" />
  }

  if (thumbnail) {
    return <AuthPage background="/images/auth-bg.jpg" embedded />
  }

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-[484px] w-[800px] max-w-full overflow-hidden">
        <div className="h-[153.85%] w-[153.85%] origin-top-left scale-[0.65]">
          <AuthPage background="/images/auth-bg.jpg" embedded />
        </div>
      </div>
    </div>
  )
}

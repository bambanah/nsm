import { useEffect, useState } from 'react'
import type { ZxcvbnResult } from '@zxcvbn-ts/core'
import { checkPasswordStrength, MIN_PASSWORD_LENGTH } from '@/auth/password-strength'
import { cn } from 'cn'

const LABELS = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong']
const COLORS = [
  'bg-destructive',
  'bg-destructive',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-emerald-600',
]

export function PasswordStrengthMeter({
  password,
  userInputs,
}: {
  password: string
  userInputs: string[]
}) {
  const [result, setResult] = useState<ZxcvbnResult>()
  const inputsKey = userInputs.join('\n')

  useEffect(() => {
    if (password.length < MIN_PASSWORD_LENGTH) return
    let cancelled = false
    void checkPasswordStrength(password, inputsKey.split('\n').filter(Boolean)).then((r) => {
      if (!cancelled) setResult(r)
    })
    return () => {
      cancelled = true
    }
  }, [password, inputsKey])

  if (password.length < MIN_PASSWORD_LENGTH) {
    return (
      <p id="password-hint" className="text-muted-foreground text-sm">
        At least {MIN_PASSWORD_LENGTH} characters. A few unrelated words work well.
      </p>
    )
  }
  if (!result) return null

  const message = result.feedback.warning ?? result.feedback.suggestions[0]
  return (
    <div id="password-hint" className="flex flex-col gap-1.5" aria-live="polite">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={cn(
              'h-1 flex-1 rounded-full',
              i < Math.max(result.score, 1) ? COLORS[result.score] : 'bg-muted',
            )}
          />
        ))}
      </div>
      <p className="text-muted-foreground text-sm">
        {LABELS[result.score]}
        {message && ` - ${message}`}
      </p>
    </div>
  )
}

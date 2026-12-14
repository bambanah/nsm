import { useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function DeleteAccountDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const router = useRouter()
  const [error, setError] = useState<string>()
  const [deleting, setDeleting] = useState(false)

  const changeOpen = (next: boolean) => {
    onOpenChange(next)
    if (!next) setError(undefined)
  }

  const deleteAccount = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setDeleting(true)
    setError(undefined)
    const password = String(new FormData(event.currentTarget).get('password'))
    const { authClient } = await import('@/auth/auth-client')
    const { error } = await authClient.deleteUser({ password })
    setDeleting(false)
    if (error) return setError(error.message ?? 'Could not delete your account')
    changeOpen(false)
    await router.invalidate()
    toast.success('Account deleted')
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent>
        <form onSubmit={deleteAccount} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Delete account</DialogTitle>
            <DialogDescription>
              This permanently deletes your account, your Plan Settings and Session Choices, your
              Scheduled Sync and Sync History, and your intervals.icu API key. Workouts already
              synced to intervals.icu stay there.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="delete-account-password">Password</Label>
            <Input
              id="delete-account-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
            {error && (
              <p role="alert" className="text-destructive">
                {error}
              </p>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" variant="destructive" disabled={deleting}>
              Delete account
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

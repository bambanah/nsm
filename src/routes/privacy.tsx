import { createFileRoute } from '@tanstack/react-router'
import { AppHeader } from '@/components/app-header'

export const Route = createFileRoute('/privacy')({
  head: () => ({ meta: [{ title: 'NSM | Privacy' }] }),
  component: Privacy,
})

const CONTACT = 'hello@lachie.xyz'

function Privacy() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto flex max-w-3xl flex-col gap-8 p-4 sm:p-8">
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight">Privacy Policy</h1>
          <p className="text-muted-foreground">Effective 27 November 2026</p>
          <p>
            NSM Planner is a personal project run by Lachie Hughes in Australia. This policy
            explains what the app stores, why it stores it, and how you can remove it. If you have
            questions, email <Email />.
          </p>
        </div>

        <Section title="What we store">
          <p>
            If you use NSM Planner without signing in, your plan stays in your browser and never
            reaches our server.
          </p>
          <p>If you create an account, we store:</p>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>
              your name, email address and a hashed password (we never store the password itself)
            </li>
            <li>
              the IP address and browser details of each signed-in session, so we can keep you
              signed in securely
            </li>
            <li>
              your Plan Settings and Session Choices, including your 5K time and your Easy Heart
              Rate range
            </li>
            <li>your intervals.icu API key, if you connect intervals.icu, encrypted at rest</li>
            <li>your Scheduled Sync settings, including your time zone</li>
            <li>a history of your syncs, recording when each one ran and whether it succeeded</li>
          </ul>
          <p>
            If you connect Garmin Connect, we also store your Garmin user ID and the access tokens
            Garmin issues to us. We use them only to send the workouts you plan to your Garmin
            Connect calendar. We do not read your activities, health data or any other information
            from your Garmin account.
          </p>
        </Section>

        <Section title="How we use it">
          <p>
            We use your data only to plan your training and to send workouts to the services you
            connect. We do not sell your data, use it for advertising, or share it with anyone
            except the services you choose to connect. The app sets a single cookie to keep you
            signed in. It does not use analytics or tracking.
          </p>
          <p>
            When you choose a password, we check it against the Have I Been Pwned list of passwords
            exposed in data breaches. Only the first five characters of a hash of the password are
            sent, so the service never sees your password or learns who you are.
          </p>
        </Section>

        <Section title="Where it is stored">
          <p>
            Your data is stored in Australia, on a server that Lachie Hughes operates, and is not
            backed up to any third party. All traffic to the app is encrypted with HTTPS.
          </p>
          <p>
            When you connect intervals.icu or Garmin Connect, your planned workouts are sent to that
            service, which may store them outside Australia. Its own privacy policy then applies:{' '}
            <ExternalLink href="https://www.intervals.icu/privacy-policy/">
              intervals.icu's privacy policy
            </ExternalLink>{' '}
            and{' '}
            <ExternalLink href="https://www.garmin.com/privacy">
              Garmin's privacy policy
            </ExternalLink>
            .
          </p>
        </Section>

        <Section title="Disconnecting and deleting your data">
          <p>
            You can disconnect Garmin Connect from within NSM Planner or from your Garmin Connect
            account settings. When you disconnect, we delete your Garmin user ID and access tokens.
            Workouts that have already been sent stay in Garmin Connect until you delete them there.
          </p>
          <p>
            To delete your account and all the data listed above, choose Delete account from the
            account menu. It takes effect immediately. Workouts already sent to intervals.icu or
            Garmin Connect stay there until you delete them there. If you can't sign in, email{' '}
            <Email /> and we will delete your account within 30 days.
          </p>
        </Section>

        <Section title="Accessing and correcting your data">
          <p>
            You can see and change your plan data in the app at any time. To get a copy of
            everything we hold about you, or to have it corrected, email <Email />.
          </p>
        </Section>

        <Section title="Complaints">
          <p>
            If you have a concern about how we handle your data, email <Email />. If we don't
            resolve it, you can complain to the Office of the Australian Information Commissioner at{' '}
            <ExternalLink href="https://www.oaic.gov.au">oaic.gov.au</ExternalLink>.
          </p>
        </Section>

        <Section title="Changes">
          <p>
            If this policy changes in a way that affects you, we will tell signed-in users before
            the change takes effect.
          </p>
        </Section>
      </main>
    </>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
      {children}
    </section>
  )
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="font-semibold text-primary hover:underline">
      {children}
    </a>
  )
}

const Email = () => <ExternalLink href={`mailto:${CONTACT}`}>{CONTACT}</ExternalLink>

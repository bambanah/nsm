import { useEffect, useRef, useState } from 'react'
import { createFileRoute, Link, useLocation } from '@tanstack/react-router'
import { CheckIcon, LinkIcon } from 'lucide-react'
import type { HowItWorksSection } from '@/components/explained'
import { AppHeader } from '@/components/app-header'
import { Button } from '@/components/ui/button'
import {
  DEFAULT_EASY_HEART_RATE_MAX_PERCENT,
  DEFAULT_EASY_HEART_RATE_MIN_PERCENT,
  LONG_RUN_RATIO,
  MAX_LONG_RUN_MINUTES,
  MAX_WEEKLY_DURATION_MINUTES,
  MIN_LONG_RUN_MINUTES,
  MIN_SUB_THRESHOLD_PERCENT,
  MIN_WEEKLY_DURATION_MINUTES,
  SESSION_CAP_UNTIL_MINUTES,
  SESSION_WORK_CAP_MINUTES,
  SHORT_EASY_RUN_MINUTES,
  SUB_THRESHOLD_PERCENT,
  SUB_THRESHOLD_SESSIONS,
  TAPER_FROM_MINUTES,
  TOLERANCE,
} from '@/planner/planner'
import { RACE_PACES, RECOVERY_MINUTES, REP_FORMATS, type RepLength } from '@/planner/rep-formats'
import {
  EASY_PACE_MAS_PERCENT,
  formatDuration,
  REP_PACE_FIXED_WIDTH_FROM_SECONDS,
  REP_PACE_FIXED_WIDTH_SECONDS,
  REP_PACE_WIDTH_PERCENT,
} from '@/planner/rep-paces'
import {
  DAY_PREFERENCE_LIMITS,
  MAX_WARM_UP_COOL_DOWN_MINUTES,
  MIN_WARM_UP_COOL_DOWN_MINUTES,
} from '@/planner/validate'

export const Route = createFileRoute('/how-it-works')({
  head: () => ({ meta: [{ title: 'NSM | How this works' }] }),
  component: HowItWorks,
})

const hours = (minutes: number) => `${minutes / 60}h`

const NSM_GUIDE = 'https://norwegiansingles.run/'

function HowItWorks() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto flex max-w-3xl flex-col gap-8 p-4 sm:p-8">
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight">How this works</h1>
          <p>
            You tell the planner how much time you want to run each week, anywhere from{' '}
            {hours(MIN_WEEKLY_DURATION_MINUTES)} to {hours(MAX_WEEKLY_DURATION_MINUTES)}, and it
            builds a Week of Norwegian Singles Method training from that time. This page explains
            each step the planner takes, in the order it takes them. To learn about the method
            itself, read the <ExternalLink href={NSM_GUIDE}>Norwegian Singles guide</ExternalLink>.
          </p>
          <p>
            The planner follows the guide and the posts sirpoc wrote in the original LetsRun thread
            about the method. Those sources leave some details open, such as exact rep lengths or
            which days to train on. Where they do, the planner makes its own choice, and this page
            labels it <em>planner choice</em> so you can tell it apart from the method itself.
          </p>
          <p>
            <Link to="/" className="font-semibold text-primary hover:underline">
              ← Back to the planner
            </Link>
          </p>
        </div>

        <Section id="budget" title="Sub-threshold budget">
          <p>
            <strong>Sub-threshold Work</strong> is the total time you spend running reps across the
            Week. Warm-ups, cool-downs and the Recoveries between reps all count as easy running.{' '}
            <strong>Sub-threshold Share</strong> is your Sub-threshold Work as a percentage of your
            total running time for the Week.
          </p>
          <p>
            The guide suggests that once you are established in the method, 20-25% of your weekly
            time should be sub-threshold. The planner aims for {SUB_THRESHOLD_PERCENT}% for Weekly
            Durations up to {hours(TAPER_FROM_MINUTES)} (<em>planner choice</em>). Above that, the
            target gradually drops to {MIN_SUB_THRESHOLD_PERCENT}% at{' '}
            {hours(MAX_WEEKLY_DURATION_MINUTES)}. This follows the sources, which say that as weekly
            time goes up, the share of sub-threshold running tends to settle nearer 20-22%, rather
            than the sessions growing longer to keep the share the same. The planner works out the
            target like this:
          </p>
          <Formula>
            target = {SUB_THRESHOLD_PERCENT}% − {SUB_THRESHOLD_PERCENT - MIN_SUB_THRESHOLD_PERCENT}{' '}
            × (Weekly Duration − {TAPER_FROM_MINUTES}) ÷{' '}
            {MAX_WEEKLY_DURATION_MINUTES - TAPER_FROM_MINUTES}
          </Formula>
          <p>
            The planner accepts a Week if its Sub-threshold Share is within {TOLERANCE} percentage
            points of the target, above or below (<em>planner choice</em>). If none of the session
            combinations it tries gets that close, it uses the closest one.
          </p>
        </Section>

        <Section id="sessions" title="Sub-threshold Sessions">
          <p>
            Every Week has {SUB_THRESHOLD_SESSIONS} Sub-threshold Sessions. Running a third session
            each week is what lets you build up more training load over time. Each session is a
            warm-up, a set of reps with a short Recovery after each rep except the last, and a
            cool-down. You set the length of the warm-up and cool-down in Plan Settings, anywhere
            from {MIN_WARM_UP_COOL_DOWN_MINUTES} to {MAX_WARM_UP_COOL_DOWN_MINUTES} minutes each (
            <em>planner choice</em>). A session's total time is:
          </p>
          <Formula>
            session = warm-up + reps × rep minutes + (reps − 1) × Recovery + cool-down
          </Formula>
          <p>
            Each Recovery is a whole number of minutes, within the ranges the guide gives: 60
            seconds for short reps, 60-90 seconds for medium reps and 90-120 seconds for long reps (
            <em>planner choice</em>). Recoveries are kept short so that your effort stays steady
            through the session, while the breaks still let you run more time at this effort than
            you could in one continuous tempo run.
          </p>
          <p>
            To build the Week, the planner first picks one 30K session at random. It then picks the
            15K session and the HM session that each come closest to half of the sub-threshold time
            that is left (<em>planner choice</em>). For Weekly Durations up to{' '}
            {hours(SESSION_CAP_UNTIL_MINUTES)}, no session has more than {SESSION_WORK_CAP_MINUTES}{' '}
            minutes of reps (<em>planner choice</em>, matching what sirpoc ran at 7h). Above{' '}
            {hours(SESSION_CAP_UNTIL_MINUTES)}, the falling target described above is what keeps
            sessions from growing too long.
          </p>
          <p>
            The three Rep Lengths are there for variety: every Rep Format is meant to be run at the
            same sub-threshold effort. The guide describes reps of about 3, 6 and 10 minutes, and
            the Rep Formats in the table below are the planner's picks within those durations (
            <em>planner choice</em>).
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-sm text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Rep Length</th>
                  <th className="py-2 pr-4 font-semibold">Recovery</th>
                  <th className="py-2 font-semibold">Rep Formats</th>
                </tr>
              </thead>
              <tbody>
                {(Object.keys(RACE_PACES) as RepLength[]).map((repLength) => (
                  <tr key={repLength} className="border-t border-foreground/10 align-top">
                    <td className="py-2 pr-4">
                      <span className="font-bold">{repLength}</span>
                      <br />
                      <span className="text-sm text-muted-foreground">{RACE_PACES[repLength]}</span>
                    </td>
                    <td className="py-2 pr-4 whitespace-nowrap">
                      {RECOVERY_MINUTES[repLength]} min
                    </td>
                    <td className="py-2">
                      {REP_FORMATS.filter((f) => f.repLength === repLength)
                        .map((f) => `${f.reps}×${f.repMinutes}′`)
                        .join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            You can swap the planner's pick for any Sub-threshold Session with a Rep Format of your
            own. This is called a <strong>Session Choice</strong>. Open the session in your Week and
            choose a Rep Format from the list. Next to each option, the list shows the Sub-threshold
            Share your Week would have with it, so you can see how far a choice moves you from the
            target. For Weekly Durations up to {hours(SESSION_CAP_UNTIL_MINUTES)}, Rep Formats with
            more than {SESSION_WORK_CAP_MINUTES} minutes of reps are greyed out, because they go
            over the per-session limit described above. Your Weekly Duration stays the same, so a
            longer or shorter session changes the length of your Easy Runs and Long Run to match. A
            Session Choice stays in place until that day is no longer a Sub-threshold Session, for
            example after you change your Day Preferences or reshuffle. To go back to the planner's
            pick, choose the option marked (planner).
          </p>
          <p>
            If you are new to structured hard running, the sources suggest starting with two
            sessions a week. To do that, run one of the three sessions as an Easy Run at first.
          </p>
        </Section>

        <Section id="days" title="Placing the days">
          <p>
            Sub-threshold Sessions are never on back-to-back days, and that includes Sunday followed
            by Monday. This means there is always an easy day after each session, and each session
            is sized so that one easy day is enough to recover from it. If you have not set any Day
            Preferences, the sessions go on Tuesday, Thursday and Saturday, the same days as the
            example week in the guide (<em>planner choice</em>). Reshuffling changes which session
            falls on which day.
          </p>
        </Section>

        <Section id="long-run" title="Long Run">
          <p>
            The Long Run is {LONG_RUN_RATIO} times as long as an Easy Run, as Copeland suggests. It
            is never shorter than {MIN_LONG_RUN_MINUTES} minutes or longer than{' '}
            {MAX_LONG_RUN_MINUTES} minutes (<em>planner choice</em>, in line with the guide's
            examples). The Long Run is kept fairly modest so that it does not take energy away from
            the three Sub-threshold Sessions. The planner works out the Long Run and the Easy Runs
            like this:
          </p>
          <Formula>
            base Easy Run = (Weekly Duration − session minutes) ÷ (Easy Run days + {LONG_RUN_RATIO})
            <br />
            Long Run = {LONG_RUN_RATIO} × base Easy Run, kept between {MIN_LONG_RUN_MINUTES} and{' '}
            {MAX_LONG_RUN_MINUTES} min
            <br />
            Easy Run = (Weekly Duration − session minutes − Long Run) ÷ Easy Run days
          </Formula>
          <p>
            Because of those limits, at lower Weekly Durations the {MIN_LONG_RUN_MINUTES}-minute
            minimum makes the Long Run more than {LONG_RUN_RATIO} times an Easy Run, and at higher
            Weekly Durations the {MAX_LONG_RUN_MINUTES}-minute maximum makes it less. The Long Run
            goes on Sunday, as in the guide's example week. If Sunday is already taken, it goes on
            Saturday, and if Saturday is taken too, it goes on any free day (<em>planner choice</em>
            ).
          </p>
        </Section>

        <Section id="easy-runs" title="Easy Runs and Rest Days">
          <p>
            The time left after the Sub-threshold Sessions and the Long Run is split evenly into
            Easy Runs on the remaining days. If that would make Easy Runs of{' '}
            {SHORT_EASY_RUN_MINUTES} minutes or less, the planner joins them in pairs, so each pair
            becomes one longer Easy Run and the day it frees up becomes a Rest Day (
            <em>planner choice</em>).
          </p>
          <p>
            At around 8h a week and above, the sources suggest adding easy doubles (two runs in one
            day) rather than making single runs longer and longer. The planner does not do this: it
            always plans one run per day.
          </p>
        </Section>

        <Section id="day-preferences" title="Day Preferences">
          <p>You can set a Day Preference for each day of the week in Plan Settings:</p>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>
              <strong>Default</strong>: the planner decides what goes on this day.
            </li>
            <li>
              <strong>Rest</strong>: no run.
            </li>
            <li>
              <strong>Easy</strong>: an Easy Run, or a Rest Day if the planner has joined short Easy
              Runs together. It is never the Long Run or a Sub-threshold Session.
            </li>
            <li>
              <strong>Long</strong>: the Long Run.
            </li>
            <li>
              <strong>SubT</strong>: a Sub-threshold Session.
            </li>
          </ul>
          <p>
            You can set at most {DAY_PREFERENCE_LIMITS.rest} days to Rest,{' '}
            {DAY_PREFERENCE_LIMITS.easy} to Easy, {DAY_PREFERENCE_LIMITS.long} to Long and{' '}
            {DAY_PREFERENCE_LIMITS.subT} to SubT, and two SubT days cannot be next to each other.
            The limits on Rest and Easy days are a <em>planner choice</em>; the guide's example week
            has six running days and one rest day.
          </p>
        </Section>

        <Section id="pacing" title="Pacing">
          <p>
            Each session's Rep Length tells you the race pace to run its reps at: @15K means your
            15K race pace, @HM your half-marathon race pace and @30K your 30K race pace. The guide
            gives a range of race paces for each kind of rep: 12-15K, 20K to half-marathon, and
            25-30K. The planner names each Rep Length after the slowest pace in its range, because
            the guide advises starting at the slower end (<em>planner choice</em>).
          </p>
          <p>
            If you enter a 5K Time in Plan Settings, the planner shows the Rep Pace for each
            session, both in the settings summary and in each Sub-threshold Session's breakdown. Use
            a recent 5K race or time trial that reflects your current fitness, not a personal best
            or a goal time.
          </p>
          <p>
            The guide says to base your paces on equivalent race times for your current fitness, and
            links to the{' '}
            <ExternalLink href="https://lactrace.com/norwegian-singles">
              Lactrace calculator
            </ExternalLink>{' '}
            for this. The planner works the same way as Lactrace: it uses Jack Daniels' VDOT formula
            to find the 15K, half-marathon and 30K times that match your 5K Time. Each Rep Pace is a
            range from that race pace to {REP_PACE_WIDTH_PERCENT}% slower. For paces of{' '}
            {formatDuration(REP_PACE_FIXED_WIDTH_FROM_SECONDS)}/km or slower, the range is a fixed{' '}
            {REP_PACE_FIXED_WIDTH_SECONDS} seconds per km instead (<em>planner choice</em>, matching
            Lactrace).
          </p>
          <p>
            Treat these paces as a starting point. The{' '}
            <ExternalLink href={NSM_GUIDE}>Norwegian Singles guide</ExternalLink> advises starting
            at the slower end of each range, retesting with a race or time trial every 4-8 weeks,
            and keeping an eye on your heart rate and how hard the effort feels as you go.
          </p>
          <p>
            When the planner Syncs a Week to intervals.icu, your Easy Runs, Long Runs, warm-ups and
            cool-downs get a heart rate target of {DEFAULT_EASY_HEART_RATE_MIN_PERCENT}-
            {DEFAULT_EASY_HEART_RATE_MAX_PERCENT}% of your maximum heart rate, using the maximum
            heart rate in your intervals.icu settings. The guide caps easy running at about{' '}
            {DEFAULT_EASY_HEART_RATE_MAX_PERCENT}% of your measured maximum heart rate. That number
            is a ceiling to stay under, not a goal to aim for. The{' '}
            {DEFAULT_EASY_HEART_RATE_MIN_PERCENT}% lower end is only there so that intervals.icu has
            a range to show (<em>planner choice</em>).
          </p>
          <p>
            You can set your own Easy Heart Rate in the planner, and Syncs will use it instead. This
            is your own choice and not part of the method. The guide never raises the cap for
            conditions; instead, it suggests slowing down and paying attention to your breathing and
            how you feel.
          </p>
          <p>
            If you have entered a 5K Time, the planner also shows an Easy Pace for Easy Runs, Long
            Runs, warm-ups and cool-downs. sirpoc ran all of these at roughly the same pace:{' '}
            <ExternalLink href="https://www.letsrun.com/forum/flat_read.php?thread=12130781&page=6#post-130">
              {EASY_PACE_MAS_PERCENT}% of maximal aerobic speed
            </ExternalLink>
            . The planner estimates your maximal aerobic speed from your 5K Time, using Jack
            Daniels' vVO2max (<em>planner choice</em>). Like the heart rate cap, Easy Pace is a
            limit to stay under, not a goal. The guide says Copeland now prefers the heart rate cap
            to a pace, because a pace can still lead runners to push too hard. For that reason, when
            the planner Syncs your easy running, heart rate is the only target it sets.
          </p>
          <p>
            The Week's Weekly Distance is an estimate. It counts your easy running at Easy Pace,
            your reps at the middle of their Rep Pace range, and your Recoveries as no distance (
            <em>planner choice</em>). Because Easy Pace is the fastest your easy running should be,
            Weekly Distance is the most you are likely to cover, and you will usually cover the same
            or less.
          </p>
        </Section>

        <Section id="shuffle" title="Shuffle">
          <p>
            Your Week is built from your Plan Settings, so it stays the same until you change them.
            Reshuffling gives you a new Week, with different Rep Formats and sessions on different
            days. If you want some variety from one week to the next, reshuffle between Syncs.
          </p>
        </Section>
      </main>
    </>
  )
}

function Section({
  id,
  title,
  children,
}: {
  id: HowItWorksSection
  title: string
  children: React.ReactNode
}) {
  const hash = useLocation({ select: (l) => l.hash })
  const heading = useRef<HTMLHeadingElement>(null)
  const [copied, setCopied] = useState(false)
  const uncopying = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(uncopying.current), [])
  useEffect(() => {
    if (hash !== id) return
    const flash = heading.current?.animate(
      {
        backgroundColor: [
          'color-mix(in oklab, var(--primary) 20%, transparent)',
          'color-mix(in oklab, var(--primary) 8%, transparent)',
        ],
      },
      { duration: 1500, easing: 'ease-out', fill: 'forwards' },
    )
    return () => flash?.cancel()
  }, [hash, id])

  return (
    <section id={id} className="group/section flex scroll-mt-4 flex-col gap-3">
      <h2
        ref={heading}
        className="-mx-2 flex items-center gap-1 rounded-md px-2 text-xl font-extrabold tracking-tight"
      >
        {title}
        <Button
          variant="ghost"
          size="icon-xs"
          className="text-muted-foreground opacity-0 group-hover/section:opacity-100 focus-visible:opacity-100"
          aria-label={`Copy link to ${title}`}
          onClick={() =>
            navigator.clipboard
              .writeText(`${location.origin}${location.pathname}#${id}`)
              .then(() => {
                setCopied(true)
                clearTimeout(uncopying.current)
                uncopying.current = setTimeout(() => setCopied(false), 1500)
              })
          }
        >
          {copied ? <CheckIcon /> : <LinkIcon />}
        </Button>
      </h2>
      {children}
    </section>
  )
}

function Formula({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg bg-muted px-3 py-2 font-mono text-sm">{children}</p>
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="font-semibold text-primary hover:underline">
      {children}
    </a>
  )
}

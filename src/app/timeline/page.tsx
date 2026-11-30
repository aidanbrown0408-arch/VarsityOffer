import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Recruiting timeline · VarsityOffer" };

// General planning steps only. NCAA rules (contact dates, eligibility) are never restated here:
// each step that touches a rule links to NCAA's own page instead.
const NCAA = {
  recruiting: "https://www.ncaa.org/eligibility-center/recruiting/",
  calendars: "https://www.ncaa.org/sports/2018/5/8/division-i-and-ii-recruiting-calendars.aspx",
  register: "https://www.ncaa.org/eligibility-center/register/",
  guide: "http://fs.ncaa.org/Docs/eligibility_center/Student_Resources/CBSA.pdf",
};

type Step = { t: string; d: string; link?: { href: string; label: string; internal?: boolean } };

const GRADES: { grade: string; focus: string; steps: Step[] }[] = [
  {
    grade: "9th grade",
    focus: "Build the base",
    steps: [
      { t: "Take school seriously from day one", d: "Every grade from 9th on can count toward college eligibility. Read NCAA's guide to see which courses matter.", link: { href: NCAA.guide, label: "NCAA college-bound guide ↗" } },
      { t: "Start a game-film folder", d: "Save clips from every season. A good highlight video is built over years, not weeks." },
      { t: "Learn how recruiting works", d: "Read NCAA's recruiting overview so you know what coaches can and can't do.", link: { href: NCAA.recruiting, label: "NCAA recruiting overview ↗" } },
    ],
  },
  {
    grade: "10th grade",
    focus: "Get on radars",
    steps: [
      { t: "Make your first highlight video", d: "Three to five minutes, best clips first, with your jersey number and position clear in the first frame." },
      { t: "Build a list of 20 to 40 schools", d: "Mix Reach, Target and Likely schools. Think about academics, location and cost, not only soccer.", link: { href: "/", label: "Browse programs", internal: true } },
      { t: "Fill out recruiting questionnaires", d: "Most programs link one from their athletics site. It puts you in the coaches' system." },
      { t: "Check when coaches can reply", d: "Contact dates differ by sport and division. Look them up on NCAA's official calendars.", link: { href: NCAA.calendars, label: "NCAA recruiting calendars ↗" } },
    ],
  },
  {
    grade: "11th grade",
    focus: "Start the conversations",
    steps: [
      { t: "Email coaches, one at a time", d: "A short, personal email with your video and schedule. Follow up when you have new film or results.", link: { href: "/email", label: "Open the email writer", internal: true } },
      { t: "Register with the NCAA Eligibility Center", d: "Needed for Division I and II. NCAA's page explains when and how.", link: { href: NCAA.register, label: "NCAA registration ↗" } },
      { t: "Go to camps at schools on your list", d: "Pick camps where the coaches you're emailing will be watching, and tell them you're coming." },
      { t: "Track every school", d: "Move each school along your board as things happen, and set follow-up dates.", link: { href: "/my-list", label: "Open My list", internal: true } },
    ],
  },
  {
    grade: "12th grade",
    focus: "Decide",
    steps: [
      { t: "Narrow your list and visit", d: "Focus on the schools that are talking to you. Ask about playing time, academics and cost." },
      { t: "Compare offers carefully", d: "Ask each school in writing what is being offered. Talk it over with your family and school counselor." },
      { t: "Confirm your eligibility status", d: "Check your Eligibility Center account and send final transcripts when NCAA asks for them.", link: { href: NCAA.register, label: "NCAA Eligibility Center ↗" } },
    ],
  },
];

export default function TimelinePage() {
  return (
    <>
      <section className="bg-ink text-white">
        <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] pt-10 pb-20">
          <h1 className="text-[clamp(30px,4.5vw,48px)] leading-[1.05] font-extrabold tracking-[-0.02em]">Recruiting timeline</h1>
          <p className="text-white/70 mt-3 max-w-[62ch]">
            What to work on each year of high school. For official rules and dates, always go to NCAA&apos;s own pages,
            linked below.
          </p>
        </div>
      </section>
      <div className="max-w-[1240px] mx-auto px-[max(4vw,16px)] -mt-12 grid gap-5 md:grid-cols-2">
        {GRADES.map((g) => (
          <section key={g.grade} className="bg-surface border border-line rounded-2xl shadow-card p-5">
            <p className="text-[12px] font-bold uppercase tracking-wide text-blue">{g.focus}</p>
            <h2 className="text-xl font-extrabold">{g.grade}</h2>
            <ol className="mt-4 grid gap-4">
              {g.steps.map((s) => (
                <li key={s.t} className="flex gap-3">
                  <span aria-hidden="true" className="mt-1.5 size-2.5 shrink-0 rounded-full bg-blue" />
                  <div>
                    <p className="font-bold">{s.t}</p>
                    <p className="text-sm text-muted mt-0.5">{s.d}</p>
                    {s.link &&
                      (s.link.internal ? (
                        <Link href={s.link.href} className="text-sm font-semibold text-blue underline inline-flex min-h-9 items-center">
                          {s.link.label}
                        </Link>
                      ) : (
                        <a href={s.link.href} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-blue underline inline-flex min-h-9 items-center">
                          {s.link.label}
                        </a>
                      ))}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
        <p className="md:col-span-2 text-[13px] text-muted">
          General planning guidance, not official NCAA advice. VarsityOffer is not affiliated with the NCAA.
        </p>
      </div>
    </>
  );
}

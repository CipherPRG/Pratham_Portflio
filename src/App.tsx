import type { ReactNode } from 'react';
import Hero from './hero/Hero';
import LoadTest from './demos/LoadTest';
import Match from './demos/Match';
import Network from './demos/Network';
import Pipeline from './demos/Pipeline';
import Scrub from './demos/Scrub';

const MAIL = 'prathamr428@gmail.com';

type ProjectProps = {
  id: string;
  name: string;
  claim: string;
  children: ReactNode;
  lesson: [string, string];
  facts: [string, string][];
  links: [string, string][];
  demo: ReactNode;
  caption: string;
};

function Project({ id, name, claim, children, lesson, facts, links, demo, caption }: ProjectProps) {
  return (
    <article className={`project ${id}`} id={id} aria-labelledby={`${id}-name`}>
      <div className="project-head">
        <h3 id={`${id}-name`}>{name}</h3>
        <p className="claim">{claim}</p>
      </div>
      <figure>
        {demo}
        <figcaption>{caption}</figcaption>
      </figure>
      <div className="project-text">
        {children}
        <div className="lesson">
          <h4>{lesson[0]}</h4>
          <p>{lesson[1]}</p>
        </div>
        <dl className="facts">
          {facts.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <ul className="links">
          {links.map(([label, href]) => (
            <li key={href}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>
          ))}
        </ul>
      </div>
    </article>
  );
}

const BRIEF: [string, string, string, string][] = [
  ['SVNT', 'Backend intern since September 2025', 'I lead the collector that monitors switches, cameras and servers', '#experience'],
  ['OnboardIQ', 'AI agent for network monitoring, built alone', 'Right 73% of the time on 94 unseen devices, against 34% for a keyword parser', '#onboardiq'],
  ['MLingo', 'Site for learning machine learning, team lead', 'Live, with 35 lessons and 10 labs', '#mlingo'],
  ['TriNetra', 'Network analysis for investigators, team lead', '11.4 times better than guessing at finding hidden links', '#trinetra'],
  ['Amazon ML Challenge', 'Matching messy business names, team of four', '0.953 on the public leaderboard, top 2,500', '#matching'],
];

const MORE: { name: string; text: string; href?: string; link?: string }[] = [
  {
    name: 'RaRo Studio',
    text: 'Website and backend for a video editing studio. I built and secured it, and I run client relations.',
    href: 'https://raro-studio.vercel.app', link: 'Visit the site',
  },
  {
    name: 'Antarctic Twin',
    text: 'Digital twin for India’s Maitri and Bharati stations, for Smart India Hackathon 2026. It simulates power, fuel and failures, and is designed to keep working when the satellite link drops.',
  },
  {
    name: 'Mr Kernel',
    text: 'A channel that explains how tech works, with an automated pipeline that builds and posts the videos.',
    href: 'https://www.instagram.com/mrkernel.tech/', link: 'Watch on Instagram',
  },
  {
    name: 'Power Emergency Monitor',
    text: 'Spots power problems on servers with a random forest that checks every 60 seconds, then emails alerts. Tested on simulated servers and shown at the Lenovo Innovation Expo at NIE.',
    href: 'https://github.com/CipherPRG/EnergyAnamolyFinal', link: 'Read the code',
  },
  {
    name: 'Placement Insights',
    text: 'Turns NIE’s scattered placement sheets and PDFs into a searchable API with company matching. Team project; I designed the architecture.',
    href: 'https://github.com/CipherPRG/Placement-Information-Web', link: 'Read the code',
  },
  {
    name: 'Festival Waste Forecast',
    text: 'Hackathon build that predicts organic, plastic and metal waste for each Mysuru ward during festivals.',
    href: 'https://github.com/CipherPRG/Wealth_Out_Of_Waste-WoW-', link: 'Read the code',
  },
];

export default function App() {
  return (
    <>
      <a className="skip" href="#work">Skip to the work</a>
      <nav aria-label="Main">
        <a href="#top" className="nav-name">Pratham Rampurmath</a>
        <a href="#work">Work</a>
        <a href="#experience">Experience</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </nav>
      <Hero />
      <main>
        <section className="brief" aria-labelledby="brief-title">
          <h2 id="brief-title">If you only have a minute</h2>
          <ul>
            {BRIEF.map(([name, what, proof, href]) => (
              <li key={href}>
                <a href={href}>{name}</a>
                <span>{what}</span>
                <span>{proof}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="work" aria-labelledby="work-title">
          <h2 id="work-title" className="sr-only">Selected work</h2>

          <Project
            id="onboardiq"
            name="OnboardIQ"
            claim="An AI agent that sets up monitoring for network devices, then checks its own answers on the device."
            demo={<LoadTest />}
            caption="Replays measurements from a real recorded run on a Linux laptop."
            lesson={[
              'What went wrong',
              'My own checker rejected a correct answer. The router was already busy before the load test began, so nothing could rise. Now it checks for that first and says “run it again” instead of “wrong”.',
            ]}
            facts={[
              ['Result', 'Picked the right object 73% of the time on 94 devices held back from tuning. A keyword parser got 34%.'],
              ['My part', 'Solo build for the Meta Global AI Developer Hackathon, 2026'],
              ['Built with', 'Python, SNMP, Muse Spark, React, TypeScript, Docker'],
            ]}
            links={[
              ['Replay a run', 'https://cipherprg.github.io/onboardiq/'],
              ['Watch the 3-minute demo', 'https://youtu.be/qBE-j0qqIVo'],
              ['Read the code', 'https://github.com/CipherPRG/onboardiq'],
            ]}
          >
            <p>
              Adding a new kind of network device to a monitoring system means someone reads its manual and wires it up by
              hand. OnboardIQ gives the manual to a language model, then tests each pick on the device under real load. A
              wrong pick goes back to the model with the numbers that disproved it.
            </p>
          </Project>

          <Project
            id="mlingo"
            name="MLingo"
            claim="A site for learning machine learning, where you can rewind the training."
            demo={<Scrub />}
            caption="Real gradient descent on 26 points. Drag the slider, or break it with a bad learning rate."
            lesson={[
              'A decision I made',
              'I put the backend on Vercel, next to the site. Render’s free tier goes to sleep between visits, and a learner should not have to wait for a server to wake up.',
            ]}
            facts={[
              ['On the site', '35 lessons and 10 labs that record every training step'],
              ['My part', 'I lead the team. It began as our minor project at NIE.'],
              ['Built with', 'Next.js, TypeScript, FastAPI, NumPy'],
            ]}
            links={[
              ['Open MLingo', 'https://mlingo-web.vercel.app'],
            ]}
          >
            <p>
              Most courses give you the formula, then the code, then a final score. We got stuck on the part in between, so
              we built it. MLingo keeps every step of a training run, and you scrub through it like video: the line, the
              error, the weights and the maths all move together.
            </p>
          </Project>

          <Project
            id="trinetra"
            name="TriNetra"
            claim="A tool that helps investigators see who a network depends on."
            demo={<Network />}
            caption="53 people and 106 email links from GAStech, a fictional company in the VAST Challenge dataset. Bigger dots carry more paths. Drag to turn it, click someone to remove them."
            lesson={[
              'What went wrong',
              'Our first test made one of our methods look better than it was, because some of the networks shared people. We held related networks out together and ran it again. The number here is from the stricter test.',
            ]}
            facts={[
              ['Result', 'Its ranker recovers hidden links 11.4 times better than random guessing, tested on 24 real covert networks'],
              ['My part', 'Team lead, working on the machine learning side'],
              ['Built with', 'Python, FastAPI, PostgreSQL, Neo4j, React'],
            ]}
            links={[['Read the code', 'https://github.com/Nishit1909/TriNetra']]}
          >
            <p>
              An investigation tool built for a Smart India Hackathon problem. It ranks who matters in a case, suggests links
              nobody recorded, and shows the evidence and the innocent explanations next to every lead. The person with the
              most contacts is often not the one holding things together.
            </p>
          </Project>

          <Project
            id="matching"
            name="1.7 million businesses, 10 million messy names"
            claim="Our Amazon ML Challenge entry: work out which listings are the same business."
            demo={<Match />}
            caption="Uses the name-cleaning rules from our entry with a much simpler score. The businesses are made up."
            lesson={[
              'What went wrong',
              'Our own score kept coming out about 1.5 points better than the leaderboard. In our sample each listing had about 2 lookalikes to beat, and in the real data about 9.5. Fixing the sample helped more than any new model.',
            ]}
            facts={[
              ['Result', '0.953 F0.5 on the public leaderboard, and a top 2,500 finish'],
              ['My part', 'Features and model, in a team of four'],
              ['Built with', 'Python, LightGBM, pandas'],
            ]}
            links={[['Read the code', 'https://github.com/CipherPRG/ML-Chads']]}
          >
            <p>
              Our entry for the Amazon ML Challenge 2026. The same business shows up with typos, short forms and names in
              Indian scripts, and the test set added a country the model had never seen.
            </p>
          </Project>
        </section>

        <section id="experience" className="experience" aria-labelledby="exp-title">
          <h2 id="exp-title">At SVNT, I lead the backend of a collector that monitors switches, cameras and servers.</h2>
          <div className="exp-body">
            <p className="exp-when">Backend intern, September 2025 to now</p>
            <p>
              It only ever reads from the devices, never changes them, and turns many vendors’ formats into one clean
              stream. A new brand is a data file, not new code, and it covers 16 brands so far. When a value can’t be trusted, the
              design is to say so rather than report a believable wrong number.
            </p>
            <p>I also help bring new interns in, from interviewing to reviewing their work.</p>
          </div>
          <Pipeline />
        </section>

        <section className="more" aria-labelledby="more-title">
          <h2 id="more-title">More things I’ve built</h2>
          <ul>
            {MORE.map((m) => (
              <li key={m.name}>
                <h3>{m.name}</h3>
                <p>{m.text}</p>
                {m.href && <a href={m.href} target="_blank" rel="noreferrer" aria-label={`${m.link}: ${m.name}`}>{m.link}</a>}
              </li>
            ))}
          </ul>
        </section>

        <section className="about" id="about" aria-labelledby="about-title">
          <h2 id="about-title">About me</h2>
          <div>
            <p>
              I’m from Bangalore and study AI and ML at NIE Mysuru, where I live in the hostel during term. I started with a
              command-line tic-tac-toe game in 2025. These days most of my work is Python, FastAPI and PostgreSQL, with
              TypeScript when a project needs a front end.
            </p>
            <p>
              I’ve led our Lenovo Alpha project team and a six-person Smart India Hackathon team that was shortlisted from
              NIE. I also handle events and marketing for The 4th Wall, our filmmaking club.
            </p>
            <p>Outside of that, it’s Formula 1. I support Red Bull and Max Verstappen.</p>
          </div>
        </section>
      </main>

      <footer id="contact">
        <h2>I’m looking for a summer 2027 internship in backend or ML.</h2>
        <a className="mail" href={`mailto:${MAIL}`}>{MAIL}</a>
        <ul className="links">
          <li><a href="/Pratham_Rampurmath_Resume.pdf" target="_blank" rel="noreferrer">Resume (PDF)</a></li>
          <li><a href="https://github.com/CipherPRG" target="_blank" rel="noreferrer">GitHub</a></li>
          <li><a href="https://www.linkedin.com/in/pratham-rampurmath-6461792b2/" target="_blank" rel="noreferrer">LinkedIn</a></li>
          <li><a href="#top">Back to the top</a></li>
        </ul>
      </footer>
    </>
  );
}

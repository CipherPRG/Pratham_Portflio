import type { ReactNode } from 'react';
import Clip from './demos/Clip';
import Match from './demos/Match';
import Network from './demos/Network';
import Pipeline from './demos/Pipeline';
import Training from './demos/Training';
import { useCurrent } from './hooks';

const MAIL = 'prathamr428@gmail.com';
const RESUME = '/Pratham_Rampurmath_Resume.pdf';

/** The list on the left: each project with the one fact worth remembering. */
const INDEX: [string, string, string][] = [
  ['mlingo', 'MLingo', 'Live, with 35 lessons and 10 labs'],
  ['onboardiq', 'OnboardIQ', '73% right on unseen devices; a keyword parser got 34%'],
  ['trinetra', 'TriNetra', '11.4 times better than guessing'],
  ['amazon', 'Amazon ML Challenge', '0.953 on the public leaderboard'],
  ['svnt', 'SVNT', 'Backend intern since September 2025'],
  ['more', 'More projects', ''],
  ['about', 'About', ''],
];
const IDS = INDEX.map(([id]) => id);

type ProjectProps = {
  id: string;
  title: string;
  media: ReactNode;
  caption: string;
  children: ReactNode;
  facts: [string, ReactNode][];
  links?: [string, string][];
};

function Project({ id, title, media, caption, children, facts, links }: ProjectProps) {
  return (
    <article id={id} className={`project ${id}`} aria-labelledby={`${id}-title`}>
      <figure>
        {media}
        <figcaption>{caption}</figcaption>
      </figure>
      <div className="text">
        <h2 id={`${id}-title`}>{title}</h2>
        <div className="lead">{children}</div>
        {links && (
          <ul className="links">
            {links.map(([label, href]) => (
              <li key={href}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>
            ))}
          </ul>
        )}
        <dl>
          {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </div>
    </article>
  );
}

const MORE: { name: string; text: string; href?: string; link?: string }[] = [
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
  const current = useCurrent(IDS);
  return (
    <div className="page">
      <a className="skip" href="#mlingo">Skip to the projects</a>
      <header>
        <div className="who">
          <h1>Pratham Rampurmath</h1>
          <p>
            I build machine learning systems and the backends they run on. I’m looking for a summer 2027 internship.
          </p>
        </div>
        <nav aria-label="Projects">
          <ul>
            {INDEX.map(([id, name, fact]) => (
              <li key={id} className={id}>
                <a href={`#${id}`} aria-current={current === id ? 'true' : undefined}>
                  <b>{name}</b>{fact && <span>{fact}</span>}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="contact">
          <li><a href={RESUME} target="_blank" rel="noreferrer">Resume</a></li>
          <li><a href={`mailto:${MAIL}`}>Email</a></li>
          <li><a href="https://github.com/CipherPRG" target="_blank" rel="noreferrer">GitHub</a></li>
          <li><a href="https://www.linkedin.com/in/pratham-rampurmath-6461792b2/" target="_blank" rel="noreferrer">LinkedIn</a></li>
        </ul>
      </header>

      <main>
        <Project
          id="mlingo"
          title="MLingo teaches machine learning by letting you rewind the training."
          media={<Training />}
          caption="The neural network lab on the live site, from its first step to its last."
          links={[['Open MLingo', 'https://mlingo-web.vercel.app']]}
          facts={[
            ['Result', 'Live, with 35 lessons and 10 labs that record every training step'],
            ['My part', 'I lead the team. It began as our minor project at NIE.'],
            ['A decision', 'I put the backend on Vercel, next to the site. Render’s free tier goes to sleep between visits, and a learner should not have to wait for a server to wake up.'],
            ['Built with', 'Next.js, TypeScript, FastAPI, NumPy'],
          ]}
        >
          <p>
            Most courses give you the formula, the code and a final score. We got stuck on the part in between, so we built
            it. You move through a training run like a video, and the picture, the error and the maths move together.
          </p>
        </Project>

        <Project
          id="onboardiq"
          title="OnboardIQ is an AI agent that checks its own answers on the real device."
          media={(
            <Clip
              src="/media/onboardiq.mp4" poster="/media/onboardiq.webp"
              label="Screen recording of the OnboardIQ console. The agent picks a CPU reading, the device test rejects it, and its second pick is proven."
            />
          )}
          caption="The console replaying a recorded run on a Linux server, sped up. Its first CPU pick is rejected and its second is proven."
          links={[
            ['Replay a run', 'https://cipherprg.github.io/onboardiq/'],
            ['Watch the 3-minute demo', 'https://youtu.be/qBE-j0qqIVo'],
            ['Read the code', 'https://github.com/CipherPRG/onboardiq'],
          ]}
          facts={[
            ['Result', 'Right 73% of the time on 94 devices held back from tuning. A keyword parser got 34%.'],
            ['Cost', 'About $0.27 in model calls per run'],
            ['My part', 'All of it. A solo build for the Meta Global AI Developer Hackathon, 2026.'],
            ['What went wrong', 'My checker rejected a correct answer, because the router was already busy before the load test began. Now it looks for that first and says “run it again” instead of “wrong”.'],
            ['Built with', 'Python, SNMP, Muse Spark, React, TypeScript, Docker'],
          ]}
        >
          <p>
            To monitor a new kind of network device, someone has to read its manual and wire it up by hand. OnboardIQ gives
            the manual to a language model, then tests each pick on the device under real load. A wrong pick goes back to
            the model with the numbers that disproved it.
          </p>
        </Project>

        <Project
          id="trinetra"
          title="TriNetra shows investigators who a network depends on."
          media={<Network />}
          caption="53 people and 106 email links from GAStech, a fictional company in the VAST Challenge dataset. Drag to turn it, or click someone to remove them."
          links={[['Read the code', 'https://github.com/Nishit1909/TriNetra']]}
          facts={[
            ['Result', 'Finds hidden links 11.4 times better than random guessing, tested on 24 real covert networks'],
            ['My part', 'Team lead, working on the machine learning side'],
            ['What went wrong', 'Our first test flattered one of our methods, because some of the networks shared people. We held related networks out together and ran it again. The number here is from the stricter test.'],
            ['Built with', 'Python, FastAPI, PostgreSQL, Neo4j, React'],
          ]}
        >
          <p>
            Built for a Smart India Hackathon problem. It ranks who matters in a case, suggests links nobody recorded, and
            shows the evidence and the innocent explanations next to every lead. The person with the most contacts is often
            not the one holding things together.
          </p>
        </Project>

        <Project
          id="amazon"
          title="Matching 10 million messy listings to 1.7 million businesses."
          media={<Match />}
          caption="Uses the name-cleaning rules from our entry with a much simpler score. These businesses are made up."
          links={[['Read the code', 'https://github.com/CipherPRG/ML-Chads']]}
          facts={[
            ['Result', '0.953 F0.5 on the public leaderboard, and a top 2,500 finish'],
            ['My part', 'Features and model, in a team of four'],
            ['What went wrong', 'Our own score kept coming out about 1.5 points better than the leaderboard. In our sample each listing had about 2 lookalikes to beat, and in the real data about 9.5. Fixing the sample helped more than any new model.'],
            ['Built with', 'Python, LightGBM, pandas'],
          ]}
        >
          <p>
            Our entry for the Amazon ML Challenge 2026. The same business shows up with typos, short forms and names in
            Indian scripts, and the test set added a country the model had never seen.
          </p>
        </Project>

        <Project
          id="svnt"
          title="At SVNT, I lead the backend of a collector that watches switches, cameras and servers."
          media={<Pipeline />}
          caption="The path of one reading, from the device to the message it is sent in."
          facts={[
            ['Role', 'Backend intern, September 2025 to now'],
            ['Coverage', '16 brands so far. A new brand is a data file, not new code.'],
            ['A decision', 'When a value can’t be trusted, the design is to say so rather than report a believable wrong number.'],
            ['Team', 'I also help bring in new interns, from interviewing to reviewing their work.'],
          ]}
        >
          <p>
            It only ever reads from the devices, never changes them, and turns many vendors’ formats into one clean stream.
          </p>
        </Project>

        <section id="more" aria-labelledby="more-title">
          <figure className="raro">
            <img src="/media/raro.webp" width={1378} height={860} loading="lazy" alt="RaRo Studio home page, with its two founders and the headline Cut for the replay" />
            <figcaption>RaRo Studio’s home page, with founders Rohan and Rahul.</figcaption>
          </figure>
          <div className="text">
            <h2 id="more-title">More projects</h2>
            <ul className="rows">
              <li>
                <h3>RaRo Studio</h3>
                <div>
                  <p>Website and backend for a video editing studio. I built and secured it, and I run client relations.</p>
                  <a href="https://raro-studio.vercel.app" target="_blank" rel="noreferrer">Visit RaRo Studio</a>
                </div>
              </li>
              {MORE.map((m) => (
                <li key={m.name}>
                  <h3>{m.name}</h3>
                  <div>
                    <p>{m.text}</p>
                    {m.href && <a href={m.href} target="_blank" rel="noreferrer" aria-label={`${m.link}: ${m.name}`}>{m.link}</a>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="about" aria-labelledby="about-title">
          <div className="text">
            <h2 id="about-title">About</h2>
            <div className="lead">
              <p>
                I’m from Bangalore and study AI and ML at NIE Mysuru, graduating in 2028. I started with a command-line
                tic-tac-toe game in 2025. These days most of my work is Python, FastAPI and PostgreSQL, with TypeScript when
                a project needs a front end.
              </p>
              <p>
                I’ve led our Lenovo Alpha project team and a six-person Smart India Hackathon team that was shortlisted from
                NIE. I also handle events and marketing for The 4th Wall, our filmmaking club.
              </p>
              <p>Outside of that, it’s Formula 1. I support Red Bull and Max Verstappen.</p>
            </div>
            <a className="mail" href={`mailto:${MAIL}`}>{MAIL}</a>
          </div>
        </section>
      </main>
    </div>
  );
}

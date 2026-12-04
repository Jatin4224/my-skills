import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@ui-sdk/react/accordion";
import { pad, segSvg } from "./reel-kit/art";
import { FAQ, FEATURES, ICONS } from "./reel-kit/content";
import { LivePreview } from "./reel-kit/live-preview";
import { Reel } from "./reel-kit/reel";
import { Reveal } from "./reel-kit/reveal";
import { SkillDialogProvider, SkillLink } from "./reel-kit/skill-dialog";
import { SkillGroups } from "./reel-kit/skill-groups";
import { byId } from "./reel-kit/skills";

const HERO_REELS = ["stickmanskill", "hooded-cat-reel", "faceless-shorts"];

// TODO(jatin): replace both with the real checkout links before sharing this page.
// Any absolute http(s) URL here opens in a new tab automatically.
const STARTER_URL = "https://REPLACE-ME.gumroad.com/l/reel-kit-free";
const FULL_KIT_URL = "https://REPLACE-ME.gumroad.com/l/reel-kit";

const isExternal = (href: string) => /^https?:\/\//.test(href);

function Buy({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  const ext = isExternal(href);
  return (
    <a className={className} href={href} {...(ext && { target: "_blank", rel: "noopener noreferrer" })}>
      {children}
    </a>
  );
}

const STEPS = [
  { title: "Add the skills", body: <>Add the Reel Kit skills to Claude once. They show up as slash commands.</> },
  { title: "Type the command", body: <>Run <code>/stickmanskill</code> or any other skill with a topic, a script or your voiceover file.</> },
  { title: "Approve and post", body: <>Read the script, say yes, and get a 9:16 MP4 ready for Shorts, Reels or TikTok.</> },
];

const FOOTER_SKILLS: [id: string, label: string][] = [
  ["stickmanskill", "Stickman"],
  ["faceless-shorts", "Faceless Shorts"],
  ["hooded-cat-reel", "Hooded cat"],
  ["podcast-clipper", "Podcast clipper"],
  ["stream-clips", "Stream clips"],
];

function Logo() {
  return (
    <a className="logo" href="#top">
      <i aria-hidden="true" />
      Reel Kit
    </a>
  );
}

export default function Page() {
  return (
    <SkillDialogProvider>
      <a className="skip" href="#main">Skip to content</a>
      <div className="announce">
        <b>New</b> · 18 video skills with Hindi and English voiceovers <a href="#skills">See the skills →</a>
      </div>
      <header className="nav">
        <div className="wrap">
          <Logo />
          <nav className="links" aria-label="Main">
            <a href="#skills">Skills</a>
            <a href="#features">Features</a>
            <a href="#preview">Preview</a>
            <a href="#how">How it works</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a className="btn hot" href="#pricing">Get the kit</a>
        </div>
      </header>

      <main id="main">
        <div className="wrap" id="top">
          <section className="hero">
            <p className="pilltag rise">
              <b>New</b>
              <span>
                For faceless{" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="2" y="5" width="20" height="14" rx="4" fill="#ff4b12" />
                  <path d="M10 9v6l5-3z" fill="#111" />
                </svg>{" "}
                Shorts &amp;{" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="#ff8a5c" strokeWidth="2" />
                  <circle cx="12" cy="12" r="4" fill="none" stroke="#ff8a5c" strokeWidth="2" />
                  <circle cx="17" cy="7" r="1.2" fill="#ff8a5c" />
                </svg>{" "}
                Reels
              </span>
            </p>
            <h1 className="rise">
              Type a topic. Get a finished <em>video reel.</em>
            </h1>
            <p className="sub rise">
              A kit of 18 Claude skills. Claude writes the script, you approve it, and the skill renders the reel with
              voice, captions and music. Stickman and Roblox stories, podcast and stream clips, talking cartoons, launch
              videos and Hindi voiceovers.
            </p>
            <div className="ctas rise">
              <a className="btn hot big" href="#pricing">
                Get the kit <span aria-hidden="true">→</span>
              </a>
              <a className="btn ghost big" href="#skills">See all 18 skills</a>
            </div>
            <ul className="trust rise">
              <li>9:16, ready to post</li>
              <li>Hindi + English</li>
              <li>Pay once, keep it</li>
            </ul>
            <div className="herotrio rise">
              {HERO_REELS.map((id) => {
                const { s, i } = byId[id];
                return (
                  <div className="bezel screen" key={id}>
                    <span className="print">Reel {pad(i)}</span>
                    <span className="print r">● Loop</span>
                    <Reel skill={s} artKey={`h${i}`} />
                  </div>
                );
              })}
            </div>
          </section>

          <section className="sec" id="skills">
            <div className="head">
              <div className="ctr">
                <p className="eyebrow">The skills</p>
                <h2>
                  Eighteen skills. <mark>One command.</mark>
                </h2>
                <p className="lead">
                  Every skill is a complete workflow. Type its slash command with a topic, a script or a voiceover,
                  approve the script, and the reel renders. Tap any card to watch it large.
                </p>
              </div>
              <div className="youtype bezel">
                <span className="print">You type</span>
                <div className="lcd">
                  <b>›</b> /stickmanskill make a 30 second short: what happens if you never sleep for a week
                </div>
              </div>
            </div>
            <SkillGroups />
            <p className="footnote">
              Cards show a style preview until each sample reel is added. Reels play muted; open one to turn the sound on.
            </p>
          </section>

          <section className="sec" id="features" data-split="">
            <p className="eyebrow">Features</p>
            <h2>
              Everything a reel needs. <mark>Nothing extra.</mark>
            </h2>
            <p className="lead">The boring parts are done for you, so you spend your time on the idea.</p>
            <div className="feats" style={{ marginTop: 40 }}>
              {FEATURES.map(([icon, title, body]) => (
                <article className="feat" key={title}>
                  <div className="ic bezel">
                    <div className="lcd">
                      <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[icon] }} />
                    </div>
                  </div>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="sec" id="preview">
            <p className="eyebrow">Live preview</p>
            <h2>
              What happens <mark>after you type</mark>
            </h2>
            <p className="lead">Pick a skill to see the command, the steps it runs and the reel it hands back.</p>
            <LivePreview />
          </section>

          <section className="sec" id="how">
            <p className="eyebrow">How it works</p>
            <h2>
              Three steps <mark>to posted</mark>
            </h2>
            <div className="steps" style={{ marginTop: 40 }}>
              {STEPS.map(({ title, body }, k) => (
                <article className="step" key={title}>
                  <div className="num bezel">
                    <span className="print">Step</span>
                    <div className="lcd">
                      <svg className="seg" viewBox="0 0 150 96" aria-hidden="true" dangerouslySetInnerHTML={{ __html: segSvg(pad(k)) }} />
                    </div>
                  </div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="sec" id="pricing" data-split="">
            <p className="eyebrow">Pricing</p>
            <h2>
              Pay once. <mark>Keep making reels.</mark>
            </h2>
            <p className="lead">Start with two free skills, or get all eighteen.</p>
            <div className="prices" style={{ marginTop: 40 }}>
              <article className="price">
                <h3>Starter</h3>
                <div className="amount bezel">
                  <span className="print">Price</span>
                  <div className="lcd"><b>₹0</b><small>forever</small></div>
                </div>
                <ul>
                  <li>Hooded figure &amp; cat reel</li>
                  <li>Excalidraw explainer</li>
                  <li>Hindi or English captions</li>
                  <li>Setup guide</li>
                </ul>
                <Buy className="btn big" href={STARTER_URL}>Start free</Buy>
              </article>
              <article className="price" data-pop="">
                <span className="flag">Most popular</span>
                <h3>Full kit</h3>
                <div className="amount bezel">
                  <span className="print">Price</span>
                  <div className="lcd"><b>₹1,499</b><small>one time</small></div>
                </div>
                <ul>
                  <li>All 18 video skills</li>
                  <li>Faceless Shorts in five styles</li>
                  <li>Podcast and stream clippers</li>
                  <li>Launch, pitch and news videos</li>
                  <li>Reel respin for your winners</li>
                  <li>New styles as they ship</li>
                  <li>Help on WhatsApp or email</li>
                </ul>
                <Buy className="btn hot big" href={FULL_KIT_URL}>Get the kit</Buy>
              </article>
            </div>
          </section>

          <section className="sec" id="faq">
            <p className="eyebrow">FAQ</p>
            <h2>
              Questions, <mark>answered</mark>
            </h2>
            <Accordion style={{ marginTop: 36 }}>
              {FAQ.map(([q, a]) => (
                <AccordionItem key={q} value={q}>
                  <AccordionHeader>
                    <AccordionTrigger>{q}</AccordionTrigger>
                  </AccordionHeader>
                  <AccordionPanel>
                    <p>{a}</p>
                  </AccordionPanel>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <section className="cta">
            <p className="eyebrow">Ready when you are</p>
            <h2>
              Your next reel is <mark>one line away</mark>
            </h2>
            <p>Type a topic, approve the script, post the video. Eighteen skills, Hindi and English, one slash command each.</p>
            <div className="ctas">
              <a className="btn hot big" href="#pricing">
                Get the kit <span aria-hidden="true">→</span>
              </a>
              <a className="btn big" href="#skills">See the styles</a>
            </div>
          </section>

          <footer>
            <div className="foot">
              <div>
                <Logo />
                <p>Claude skills that turn an idea, a script or a voiceover into a finished reel.</p>
              </div>
              <div>
                <h4>Product</h4>
                <ul>
                  <li><a href="#skills">Skills</a></li>
                  <li><a href="#features">Features</a></li>
                  <li><a href="#pricing">Pricing</a></li>
                  <li><a href="#faq">FAQ</a></li>
                </ul>
              </div>
              <div>
                <h4>Skills</h4>
                <ul>
                  {FOOTER_SKILLS.map(([id, label]) => (
                    <li key={id}><SkillLink id={id}>{label}</SkillLink></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>Made by</h4>
                <ul>
                  <li>Jatin</li>
                  <li>Built with Claude</li>
                </ul>
              </div>
            </div>
            <div className="legal">
              <span>© 2026 Reel Kit · Jatin</span>
              <span>Every skill runs as a slash command in Claude</span>
            </div>
          </footer>
        </div>
      </main>
      <Reveal />
    </SkillDialogProvider>
  );
}

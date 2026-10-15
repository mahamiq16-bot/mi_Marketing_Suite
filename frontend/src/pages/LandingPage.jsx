import { Link } from 'react-router-dom'
import Logo from '../components/ui/Logo'
import { TOOL_LIST } from '../lib/content'
import heroPhoto from '../assets/login-photo.jpg'

// One short line for each tool, in the same order as the dashboard
const TOOL_TEXT = {
  facebook_ad: 'Ad copy that gets people to click.',
  social_caption: 'Posts for Instagram and Facebook.',
  hashtag_set: 'Tags that help new people find you.',
  email_subject: 'Subject lines people want to open.',
  campaign_strategy: 'A month of marketing, planned for you.',
}

const STEPS = [
  { num: 'I', title: 'Tell us about your business', text: 'A two-minute profile. You only do it once.' },
  { num: 'II', title: 'Choose what you need', text: "An ad, captions, hashtags, emails or a whole month's plan." },
  { num: 'III', title: 'Copy, post, grow', text: 'Edit if you like. Everything is saved in your history.' },
]

// The same springy hover as the Button component, for the links on dark backgrounds
const spring = 'transition-transform duration-420 ease-spring hover:scale-105 active:scale-95'

// The first page a visitor sees: what MI Studio is, and one clear way to start
export default function LandingPage() {
  return (
    <div className="flex flex-col">
      {/* 1 · Welcome */}
      <section aria-label="Welcome" className="relative bg-ink text-paper min-h-190 flex flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 px-6 md:px-12 py-6">
          <Logo variant="line" />
          <nav aria-label="Page sections" className="hidden md:flex gap-8 eyebrow">
            <a href="#tools" className="hover:text-gold">Tools</a>
            <a href="#how" className="hover:text-gold">How it works</a>
            <a href="#learn" className="hover:text-gold">Learn</a>
          </nav>
          <div className="flex items-center gap-5 eyebrow">
            <Link to="/login" className="hover:text-gold">
              Log in
            </Link>
            <Link to="/register" className={`min-h-11 px-4.5 flex items-center border border-paper ${spring}`}>
              Start free
            </Link>
          </div>
        </header>

        <div className="flex-1 flex flex-wrap items-center gap-12 px-6 md:px-12 pt-8 pb-40 md:pb-16 max-w-295 w-full mx-auto">
          <div className="flex-[1_1_420px] flex flex-col gap-6">
            <p className="eyebrow text-gold">For small businesses in Pakistan</p>
            <h1 className="font-sans font-light text-[44px] md:text-[58px] leading-[1.05] tracking-tight flex flex-col">
              <span>MARKETING,</span>
              <span className="font-serif italic normal-case">made simple.</span>
            </h1>
            <p className="max-w-110 text-[17px] leading-relaxed opacity-85">
              Tell us about your business once. Get ads, captions, hashtags, emails and a monthly plan, written for you
              in seconds.
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 eyebrow opacity-70">
              <li>Facebook ads</li>
              <li>Captions</li>
              <li>Hashtags</li>
              <li>Email subjects</li>
              <li>4-week plans</li>
              <li>Budget advice</li>
            </ul>
          </div>

          {/* The photo, black and white and blended, like the login page */}
          <div aria-hidden="true" className="flex-[1_1_380px] relative h-105 overflow-hidden bg-charcoal">
            <img
              src={heroPhoto}
              alt=""
              className="absolute inset-0 w-full h-full object-cover grayscale opacity-60 mix-blend-luminosity"
            />
          </div>
        </div>

        {/* The round "Start free" badge */}
        <Link
          to="/register"
          className={`absolute bottom-9 left-1/2 -ml-16 w-32 h-32 rounded-full border border-paper bg-ink/40 flex flex-col items-center justify-center gap-1.5 text-[10px] tracking-[0.28em] ${spring}`}
        >
          <span>START</span>
          <span>FREE</span>
          <span aria-hidden="true" className="text-[14px]">
            ↓
          </span>
        </Link>
      </section>

      {/* 2 · The five tools */}
      <section id="tools" aria-labelledby="tools-heading" className="w-full max-w-295 mx-auto px-6 md:px-12 py-22 flex flex-col gap-10">
        <div className="flex flex-wrap justify-between items-end gap-4">
          <h2 id="tools-heading" className="text-[40px] md:text-[48px] leading-none">
            Five tools. <em>No prompts.</em>
          </h2>
          <p className="text-muted max-w-90">Every tool reads your business profile, so the words always sound like you.</p>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {TOOL_LIST.map((tool) => (
            <li key={tool.slug} className={`border border-line border-t-4 ${tool.bar} p-5 flex flex-col gap-3 min-h-44`}>
              <div className="flex justify-between items-center">
                <span className="font-serif text-[28px] leading-none">{tool.num}</span>
                <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full ${tool.dot}`} />
              </div>
              <h3 className="eyebrow font-sans font-medium">{tool.name}</h3>
              <p className="text-[14px] text-muted leading-normal">{TOOL_TEXT[tool.slug]}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 3 · How it works */}
      <section id="how" aria-labelledby="how-heading" className="bg-cream">
        <div className="w-full max-w-295 mx-auto px-6 md:px-12 py-22 flex flex-wrap gap-12 items-center">
          {/* A calm panel with the three numerals, in place of a photo */}
          <div aria-hidden="true" className="flex-[1_1_380px] h-105 bg-charcoal text-paper flex items-center justify-center gap-8 font-serif italic text-[64px]">
            <span>I</span>
            <span className="w-10 h-px bg-gold" />
            <span>II</span>
            <span className="w-10 h-px bg-gold" />
            <span>III</span>
          </div>
          <div className="flex-[1_1_420px] flex flex-col gap-6">
            <p className="eyebrow text-muted">How it works</p>
            <h2 id="how-heading" className="text-[40px] md:text-[48px] leading-none">
              Three steps, <em>then you're posting.</em>
            </h2>
            <ol className="flex flex-col">
              {STEPS.map((step) => (
                <li key={step.num} className="flex gap-5 py-5 border-b border-line last:border-b-0">
                  <span className="font-serif text-[26px] leading-none w-10 shrink-0">{step.num}</span>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-sans text-[17px] font-normal">{step.title}</h3>
                    <p className="text-muted text-[15px]">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 4 · The MI Academy */}
      <section id="learn" aria-labelledby="learn-heading" className="w-full max-w-295 mx-auto px-6 md:px-12 py-22 flex flex-wrap gap-12 items-center">
        <div className="flex-[1_1_420px] flex flex-col gap-5 items-start">
          <p className="eyebrow text-muted flex items-center gap-3">
            <span aria-hidden="true" className="w-6 h-px bg-gold" />
            The MI Academy
          </p>
          <h2 id="learn-heading" className="text-[40px] md:text-[48px] leading-none">
            Learn marketing <em>in coffee breaks.</em>
          </h2>
          <p className="text-muted max-w-110">
            Five short modules in everyday words. Each one ends with something to try in the studio.
          </p>
          <Link to="/register" className={`eyebrow min-h-12 px-6 flex items-center border border-ink ${spring}`}>
            Start learning free
          </Link>
        </div>
        <blockquote className="flex-[1_1_420px] h-80 bg-charcoal text-paper p-10 flex flex-col justify-end gap-3">
          <span aria-hidden="true" className="w-10 h-px bg-lavender" />
          <p className="font-serif italic text-[30px] leading-tight">Every small business has a story worth telling.</p>
          <p className="eyebrow opacity-80">The MI Studio promise</p>
        </blockquote>
      </section>

      {/* 5 · Get started */}
      <section aria-labelledby="start-heading" className="bg-ink text-paper">
        <div className="w-full max-w-295 mx-auto px-6 md:px-12 pt-22 pb-10 flex flex-col items-center gap-8 text-center">
          <h2 id="start-heading" className="text-[40px] md:text-[52px] leading-tight">
            Your business deserves <em>to be seen.</em>
          </h2>
          <Link
            to="/register"
            className={`min-h-14 px-9 flex items-center bg-paper text-ink text-[12px] tracking-[0.3em] ${spring}`}
          >
            CREATE YOUR FREE STUDIO
          </Link>

          <footer className="w-full mt-14 pt-6 border-t border-paper/20 flex flex-wrap items-center justify-between gap-4 eyebrow opacity-80">
            <Logo variant="lockup" />
            <span>A final-year project by Maham Iqbal</span>
            <span>© 2026</span>
          </footer>
        </div>
      </section>
    </div>
  )
}
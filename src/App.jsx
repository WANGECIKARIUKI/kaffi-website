
import { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { AdminRouter } from './admin/Admin'
import { supabase } from './lib/supabase'
import './App.css'
import heroCommunity from "./assets/images/hero-community.jpg"
import ourApproach from "./assets/images/our-approach.jpg"

const KAFFI_EMAIL = "kaffi.org@gmail.com"
const KAFFI_WHATSAPP = "254742023374"

const whatsappMessage = (message) =>
  `https://wa.me/${KAFFI_WHATSAPP}?text=${encodeURIComponent(message)}`

const partnershipMessage = whatsappMessage(
  "Hello KAFFI! I'm interested in learning more about your work and exploring how I can support, partner with, sponsor, or contribute to your first community care pilot."
)

const programmeMessages = {
  menstrual: "Hello KAFFI! I'd like to support the Menstrual Dignity programme. I can contribute menstrual products, sponsor care packs, donate towards supplies, or discuss another way to help. Please let me know what is currently needed.",
  family: "Hello KAFFI! I'd like to support Baby & Family Care. I may be able to contribute diapers, wipes, baby clothes, baby-care essentials, sponsor a care pack, or support in another way. Please let me know what is currently needed.",
  safe: "Hello KAFFI! I'd like to explore how I can support the Safe Space work, including shelter/safe-space partnerships, referrals, professional support, or practical help. Please let me know how we can connect discreetly.",
  volunteer: "Hello KAFFI! I'd like to volunteer my time or skills and learn how I can support your work.",
  sponsor: "Hello KAFFI! I'm interested in sponsoring or contributing towards your first community care pilot. Please share how I can help.",
  shelter: "Hello KAFFI! I may be able to help with a shelter, safe space, referral service, or other support for people seeking safety. I'd like to discuss a partnership discreetly.",
  donation: "Hello KAFFI! I'd like to arrange a donation of supplies. Please let me know what is currently needed and how we can arrange delivery."
}

const programmes = [
  {
    number: '01',
    title: 'Menstrual Dignity',
    description: 'Supporting women and girls with menstrual products, hygiene resources and education.',
    color: 'terracotta',
    key: 'menstrual',
    details: [
      'Provide sanitary pads and other essential menstrual products.',
      'Put together practical menstrual care packs.',
      'Share accessible menstrual-health information and encourage stigma-free conversations.',
      'Support girls and women who may struggle to afford menstrual products.',
    ],
    support: [
      'Donate pads and menstrual essentials',
      'Sponsor menstrual care packs',
      'Contribute towards purchasing supplies',
      'Help us source products affordably',
      'Partner through schools, community groups or organisations'
    ],
  },
  {
    number: '02',
    title: 'Baby & Family Care',
    description: 'Practical essentials and support for parents, caregivers and families.',
    color: 'sage',
    key: 'family',
    details: [
      'Provide diapers, wipes and baby-care essentials.',
      'Collect clean, good-quality baby clothes.',
      'Assemble practical baby and family care packs.',
      'Support parents and caregivers facing difficult circumstances.',
    ],
    support: [
      'Donate diapers, wipes and baby essentials',
      'Donate clean baby clothes in good condition',
      'Sponsor baby or family care packs',
      'Contribute towards purchasing essentials',
      'Partner to help reach families who need support'
    ],
  },
  {
    number: '03',
    title: 'Safe Space',
    description: 'Building discreet pathways to support, safety resources and trusted referrals.',
    color: 'plum',
    key: 'safe',
    details: [
      'Connect people experiencing unsafe or difficult circumstances with trusted support and appropriate referrals.',
      'Build partnerships with shelters, safe-space providers and organisations that can help people access safety.',
      'Explore discreet ways to help someone get situated in a safer place, where partner capacity allows.',
      'Work towards compassionate, privacy-conscious support without requiring people to publicly share their stories.',
    ],
    support: [
      'Connect us with shelters or safe-space providers',
      'Partner as a community or professional organisation',
      'Offer qualified support or referral expertise',
      'Help with practical support through trusted partnerships'
    ],
  },
]

const values = [
  {
    title: 'Dignity',
    description: 'Every person deserves respect, care and support without judgement.',
  },
  {
    title: 'Hope',
    description: 'We believe small acts of care can create meaningful change.',
  },
  {
    title: 'Compassion',
    description: 'We respond to people with kindness, empathy and humanity.',
  },
]

function App() {
  const location = useLocation()
  const [expandedProgramme, setExpandedProgramme] = useState(null)
  // Always show the welcome on a fresh app mount while we verify the intro.
  // This avoids stale sessionStorage values accidentally skipping the overlay.
  const [showWelcome, setShowWelcome] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setShowWelcome(false), 2600)
    return () => window.clearTimeout(timer)
  }, [])

  // Reveal key public sections as they enter view. If reduced motion is enabled,
  // the CSS keeps content visible and removes the transitions.
  useEffect(() => {
    if (location.pathname.startsWith('/admin') || location.pathname !== '/') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const targets = document.querySelectorAll(
      '.hero-content, .hero-image-wrapper, main > section, .programme-card, .community-recipient-grid article, .support-options-grid article, .public-event-card, .public-photo-grid figure'
    )

    targets.forEach((target) => target.classList.add('kaffi-reveal'))
    document.documentElement.classList.add('kaffi-motion-enabled')

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('kaffi-revealed')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -45px 0px' }
    )

    targets.forEach((target) => observer.observe(target))

    return () => {
      observer.disconnect()
      document.documentElement.classList.remove('kaffi-motion-enabled')
      targets.forEach((target) => {
        target.classList.remove('kaffi-reveal', 'kaffi-revealed')
      })
    }
  }, [location.pathname])

  if (location.pathname.startsWith('/admin')) return <AdminRouter />

  // Keep the public homepage available at the root and show a clear page for unknown URLs.
  if (location.pathname !== '/') {
    return (
      <main className="not-found-page">
        <div className="not-found-content">
          <span className="not-found-label">KAFFI · HUMANITY IN ACTION</span>
          <p className="not-found-code">404</p>
          <h1>This page couldn't be found.</h1>
          <p className="not-found-message">
            The page may have moved, or the link may be incorrect. You can return
            to KAFFI's homepage or explore the programmes we are working towards.
          </p>
          <div className="not-found-actions">
            <a className="not-found-primary" href="/">Back to homepage</a>
            <a className="not-found-secondary" href="/#programmes">Explore programmes</a>
          </div>
        </div>
      </main>
    )
  }


  const toggleProgramme = (key) =>
    setExpandedProgramme((current) => current === key ? null : key)

  return (
    <>
      {showWelcome && <KaffiWelcome />}
      <header className="site-header">
        <a href="#home" className="brand" aria-label="KAFFI home">
          <span className="brand-mark" aria-hidden="true">
            <span className="mark-person mark-person-left"></span>
            <span className="mark-person mark-person-right"></span>
          </span>

          <span className="brand-name">KAFFI</span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#programmes">Programmes</a>
          <a href="#events">Events</a>
          <a href="#gallery">Gallery</a>
          <a href="#community">Community</a>
          <a href="#impact">Our Approach</a>
          <a href="#partner">Partner With Us</a>
          <a href="#help-now">Safe Space</a>
        </nav>

        <a href="#partner" className="header-cta">
          Get involved
        </a>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <p className="eyebrow">
              DIGNITY <span>·</span> HOPE <span>·</span> COMPASSION
            </p>

            <h1>
              Humanity
              <br />
              <em>in action.</em>
            </h1>

            <p className="hero-description">
              We believe every woman, girl, parent and family deserves dignity,
              care and support. We're building a community where compassion
              becomes practical action.
            </p>

            <div className="hero-actions">
              <a href="#programmes" className="button button-primary">
                Explore our programmes
              </a>

              <a href="#partner" className="button button-secondary">
                Partner with us
              </a>
            </div>

            <div className="hero-note">
              <span className="note-dot"></span>
              A community initiative rooted in care
            </div>
          </div>

          <div className="hero-image-wrapper">
            <img
              src={heroCommunity}
              alt="Women gathered together in a community setting, sharing a warm moment"
              className="hero-image"
            />

            <div className="hero-image-caption">
              <span>Humanity first.</span>
              <span>Always.</span>
            </div>

            <div className="hero-image-accent"></div>
          </div>
        </section>

        <section className="intro-section" id="about">
          <div className="section-label">
            <span>01</span>
            WHO WE ARE
          </div>

          <div className="intro-grid">
            <h2>
              Care should
              <br />
              never be <em>out of reach.</em>
            </h2>

            <div className="intro-copy">
              <p>
                KAFFI is a community-led initiative built around a simple belief:
                everyone deserves to be treated with dignity and have access to
                care when they need it.
              </p>

              <p>
                We work towards a world where practical support, compassion and
                community can help people navigate difficult seasons and build
                brighter futures.
              </p>

              <a href="#programmes" className="text-link">
                Discover what we do
              </a>
            </div>
          </div>
        </section>

        <section className="programmes-section" id="programmes">
          <div className="section-label">
            <span>02</span>
            OUR PROGRAMMES
          </div>

          <div className="section-heading-row">
            <h2>
              Turning compassion
              <br />
              into <em>practical care.</em>
            </h2>

            <p>
              Our work focuses on meeting practical needs while protecting
              dignity, strengthening communities and making support easier to
              access.
            </p>
          </div>

          <div className="programme-grid">
            {programmes.map((programme) => (
              <article
                className={`programme-card programme-${programme.color} ${
                  expandedProgramme === programme.key
                    ? 'programme-expanded'
                    : ''
                }`}
                key={programme.number}
              >
                <div className="programme-top">
                  <span className="programme-number">
                    {programme.number}
                  </span>

                  <span className="programme-symbol" aria-hidden="true">
                    {programme.number === '01' && '♡'}
                    {programme.number === '02' && '⌂'}
                    {programme.number === '03' && '○'}
                  </span>
                </div>

                <h3>{programme.title}</h3>
                <p>{programme.description}</p>

                <button
                  type="button"
                  className="programme-link programme-expand-button"
                  aria-expanded={expandedProgramme === programme.key}
                  onClick={() => toggleProgramme(programme.key)}
                >
                  {expandedProgramme === programme.key
                    ? 'Close details'
                    : 'Learn more'}
                </button>

                {expandedProgramme === programme.key && (
                  <div className="programme-details">
                    <h4>What we're working towards</h4>

                    <ul>
                      {programme.details.map((detail) => (
                        <li key={detail}>{detail}</li>
                      ))}
                    </ul>

                    <h4>Ways to support</h4>

                    <ul>
                      {programme.support.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>

                    <a
                      className="button programme-support-button"
                      href={whatsappMessage(programmeMessages[programme.key])}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Support this programme
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <PublicEventsGallery />

        <section className="community-section" id="community">
          <div className="section-label">
            <span>03</span> COMMUNITY-LED SUPPORT
          </div>

          <div className="community-heading">
            <h2>
              Care reaches people
              <br />
              through <em>community.</em>
            </h2>

            <p>
              We don't just want to give. We want to listen, understand, and
              stand alongside our communities.
            </p>
          </div>

          <div className="community-copy">
            <p>
              KAFFI will work alongside community members and trusted local
              connections to identify individuals and families who may benefit
              from donated essentials. We want support to be guided by real
              needs, offered thoughtfully, and delivered with dignity.
            </p>

            <p>
              Our intended focus includes street-connected individuals and
              families, vulnerable women, parents and caregivers, children, and
              other people experiencing difficult circumstances. Recipients will
              be identified as the initiative develops; we are not claiming
              that distribution has already taken place.
            </p>
          </div>

          <div className="community-recipient-grid">
            <article>
              <span>01</span>
              <h3>Street-connected people & families</h3>
              <p>
                People experiencing homelessness or hardship who may need
                practical essentials.
              </p>
            </article>

            <article>
              <span>02</span>
              <h3>Women & girls</h3>
              <p>
                People facing challenges accessing menstrual products and
                other basic care.
              </p>
            </article>

            <article>
              <span>03</span>
              <h3>Parents & caregivers</h3>
              <p>
                Families who may struggle to afford diapers, baby items and
                everyday essentials.
              </p>
            </article>

            <article>
              <span>04</span>
              <h3>Others experiencing hardship</h3>
              <p>
                Community members identified through trusted local connections
                and assessed needs.
              </p>
            </article>
          </div>

          <div className="community-principles">
            <strong>Our commitment:</strong> We aim to protect recipients'
            dignity and privacy, avoid stigma, and distribute donations
            respectfully based on identified needs and available resources.
          </div>
        </section>

        <section className="values-section" id="impact">
          <div className="values-image">
            <img
              src={ourApproach}
              alt="Women sharing a joyful moment together in a community gathering"
            />

            <div className="values-image-overlay">
              <span>Every person.</span>
              <span>Every story.</span>
              <span>Every act of care.</span>
            </div>
          </div>

          <div className="values-content">
            <div className="section-label">
              <span>04</span>
              WHAT GUIDES US
            </div>

            <h2>
              Our work is
              <br />
              rooted in <em>humanity.</em>
            </h2>

            <div className="values-list">
              {values.map((value, index) => (
                <div className="value-item" key={value.title}>
                  <span className="value-number">0{index + 1}</span>

                  <div>
                    <h3>{value.title}</h3>
                    <p>{value.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="pilot-section" id="pilot">
          <div className="pilot-content">
            <p className="eyebrow">OUR FIRST STEP</p>

            <h2>
              We're preparing
              <br />
              our first <em>care pilot.</em>
            </h2>

            <p>
              We believe meaningful change begins by showing up. We're working
              towards our first community care pilot in Nairobi, focused on
              menstrual dignity and practical support for parents and families.
            </p>

            <p className="pilot-support-copy">
              We cannot make this happen alone. Our first step will be made
              possible through the support of partners, sponsors, donors and
              people who believe in dignity, hope and compassion. Whether you
              would like to partner with us, sponsor the pilot, contribute
              supplies or support our work in another way, we'd love to hear
              from you.
            </p>

            <div className="pilot-actions">
              <a
                href={partnershipMessage}
                className="button button-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Partner or support KAFFI
              </a>

              <a href="#programmes" className="button button-secondary">
                Learn about our programmes
              </a>
            </div>

            <span className="pilot-status">
              <span></span>
              Preparing our first initiative
            </span>
          </div>

          <div className="pilot-side">
            <div className="pilot-stat">
              <span className="pilot-stat-label">OUR STARTING POINT</span>
              <strong>Nairobi</strong>
              <span>Kenya</span>
            </div>

            <div className="pilot-quote">
              “Small acts of care can make a meaningful difference.”
            </div>
          </div>
        </section>

        <section className="support-options-section" id="support-options">
          <div className="section-label">
            <span>05</span> WAYS TO SUPPORT KAFFI
          </div>

          <div className="support-options-heading">
            <h2>
              There are many ways
              <br />
              to <em>show up.</em>
            </h2>

            <p>
              Support can take many forms. Whether you have supplies, time,
              skills, resources or a partnership to offer, we'd love to hear
              from you.
            </p>
          </div>

          <div className="support-options-grid">
            <article className="donation-card">
              <h3>Donate supplies</h3>
              <p>
                Contribute essentials needed for our programmes, from
                menstrual products to baby-care items.
              </p>

              <div className="donation-coordination-note">
                <strong>No permanent collection point yet</strong>
                <span>
                  We coordinate donations individually and will arrange a
                  suitable drop-off point or collection plan with you. Please
                  contact us before bringing items.
                </span>
              </div>

              <a
                href={whatsappMessage(programmeMessages.donation)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Arrange a donation
              </a>
            </article>

            <article>
              <h3>Sponsor</h3>
              <p>Help fund supplies, care packs or our first community care pilot.</p>
              <a
                href={whatsappMessage(programmeMessages.sponsor)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Discuss sponsorship
              </a>
            </article>

            <article>
              <h3>Partner</h3>
              <p>Collaborate as a business, institution, community group or organisation.</p>
              <a
                href={partnershipMessage}
                target="_blank"
                rel="noopener noreferrer"
              >
                Explore partnership
              </a>
            </article>

            <article>
              <h3>Volunteer</h3>
              <p>Offer your time, skills or professional expertise as KAFFI grows.</p>
              <a
                href={whatsappMessage(programmeMessages.volunteer)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Volunteer with us
              </a>
            </article>

            <article>
              <h3>Help create safe pathways</h3>
              <p>
                If you manage a shelter, safe space or support service, or can
                help someone access safety through a trusted partnership,
                let's connect discreetly.
              </p>
              <a
                href={whatsappMessage(programmeMessages.shelter)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Connect about safe spaces
              </a>
            </article>

            <article>
              <h3>Spread the word</h3>
              <p>Help others discover KAFFI and the community support we're working towards.</p>
              <a
                href={whatsappMessage(
                  "Hello KAFFI! I'd like to help spread the word about your work. Please share information I can pass along."
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                Help share our work
              </a>
            </article>
          </div>
        </section>

        <section className="help-now-section" id="help-now">
          <div className="help-now-content">
            <div className="section-label">
              <span>06</span> SAFE SPACE · SUPPORT INFORMATION
            </div>

            <h2>
              Need help <em>now?</em>
            </h2>

            <p>
              If you're in immediate danger, contact emergency services or a
              specialist helpline. KAFFI is not an emergency-response service.
              These contacts are included as starting points to reach
              established support.
            </p>

            <div className="help-contact-list">
              <a href="tel:112">
                <strong>112 / 999</strong>
                <span>Emergency services · call</span>
              </a>

              <a href="tel:1195">
                <strong>1195</strong>
                <span>Gender-based violence helpline · call</span>
              </a>

              <a href="tel:116">
                <strong>116</strong>
                <span>Child Helpline · free call</span>
              </a>
            </div>

            <a
              className="child-helpline-whatsapp"
              href="https://wa.me/254722116116"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp Child Helpline: 0722 116 116
            </a>

            <div className="safe-space-partner-callout">
              <h3>Help us build safe pathways</h3>

              <p>
                Have access to a shelter, safe space, referral service or
                organisation that could help someone seeking safety? We invite
                you to connect with KAFFI so we can explore trusted
                partnerships. We do not publish shelter locations or make
                promises of placement before partnerships and capacity are
                established.
              </p>

              <a
                className="button button-primary"
                href={whatsappMessage(programmeMessages.shelter)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Partner on safe spaces
              </a>
            </div>

            <div className="safe-contact-note">
              <h3>Would you like to reach KAFFI?</h3>

              <p>
                You can ask us about support options without sharing your story
                in detail. WhatsApp is not anonymous: the number you message
                from is visible to KAFFI. We are exploring safer,
                privacy-conscious referral pathways and cannot promise immediate
                response or emergency assistance.
              </p>

              <a
                href={whatsappMessage(
                  "Hello KAFFI. I'd like to ask about support options. I prefer not to share details of my situation at this stage."
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ask KAFFI about support options
              </a>
            </div>

            <button
              className="quick-exit-button"
              type="button"
              onClick={() => {
                window.location.href = 'https://www.google.com'
              }}
            >
              Quick exit
            </button>

            <p className="quick-exit-note">
              Quick Exit opens a neutral website. It does not erase browser
              history or guarantee privacy on a monitored device.
            </p>
          </div>
        </section>

        <section className="partner-section" id="partner">
          <div className="partner-inner">
            <p className="eyebrow">LET'S MAKE CARE POSSIBLE</p>

            <h2>
              There is room for
              <br />
              <em>everyone in this.</em>
            </h2>

            <p>
              Whether you're an individual, business, community organisation
              or someone who simply believes in humanity, there's a place for
              you to be part of our work. Our first care pilot depends on the
              support of partners, sponsors, donors and contributors. Together,
              we can help make practical care possible.
            </p>

            <a
              href={partnershipMessage}
              className="button button-light"
              target="_blank"
              rel="noopener noreferrer"
            >
              Partner or support KAFFI
            </a>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div>
            <div className="section-label">
              <span>07</span>
              CONNECT WITH KAFFI
            </div>

            <h2>
              Let's build
              <br />
              something <em>meaningful.</em>
            </h2>
          </div>

          <div className="contact-copy">
            <p>
              We're open to conversations with potential partners, sponsors,
              volunteers, community organisations and people who share our
              vision. You can reach us directly through WhatsApp or email.
            </p>

            <div className="contact-actions">
              <a
                href={partnershipMessage}
                className="button button-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Chat with us on WhatsApp
              </a>

              <a
                href={`mailto:${KAFFI_EMAIL}`}
                className="button button-secondary"
              >
                Email KAFFI
              </a>
            </div>

            <p className="contact-details">
              <a href={`mailto:${KAFFI_EMAIL}`}>{KAFFI_EMAIL}</a>
              <a href="tel:+254742023374">+254 742 023 374</a>
            </p>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <a href="#home" className="brand footer-logo">
            <span className="brand-mark" aria-hidden="true">
              <span className="mark-person mark-person-left"></span>
              <span className="mark-person mark-person-right"></span>
            </span>

            <span className="brand-name">KAFFI</span>
          </a>

          <p>Humanity in action.</p>
          <span className="footer-values">DIGNITY · HOPE · COMPASSION</span>
        </div>

        <div className="footer-links">
          <a href="#about">About</a>
          <a href="#programmes">Programmes</a>
          <a href="#community">Community support</a>
          <a href="#impact">Our approach</a>
          <a href="#partner">Partner with us</a>
          <a href="#help-now">Safe Space</a>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} KAFFI. Humanity in action.</span>
          <span>Built with care.</span>
        </div>
      </footer>

      <FloatingActions />
    </>
  )
}

function KaffiWelcome() {
  return (
    <div className="kaffi-welcome" role="status" aria-label="Welcome to KAFFI">
      <div className="kaffi-welcome-inner">
        <svg className="kaffi-welcome-thread" viewBox="0 0 180 180" aria-hidden="true">
          <path d="M90 12 C130 18 161 48 166 88 C171 128 141 160 101 166 C61 172 24 143 15 105 C6 67 32 28 69 16 C83 12 97 12 110 16" />
          <path className="kaffi-welcome-leaf" d="M91 91 C75 72 53 74 48 55 C70 53 88 66 91 91 C103 70 123 67 136 51 C137 75 117 91 91 91" />
        </svg>
        <div className="kaffi-welcome-wordmark">KAFFI</div>
        <p>Humanity in action.</p>
        <span>DIGNITY <i>·</i> HOPE <i>·</i> COMPASSION</span>
      </div>
    </div>
  )
}

export default App


function PublicEventsGallery() {
  const [events, setEvents] = useState([])
  const [albums, setAlbums] = useState([])
  const [photos, setPhotos] = useState([])
  const [photoUrls, setPhotoUrls] = useState({})
  useEffect(() => {
    let active = true
    const load = async () => {
      const [eventResult, albumResult, photoResult] = await Promise.all([
        supabase.from('events').select('*').eq('status', 'published').order('event_date', { ascending: true }),
        supabase.from('gallery_albums').select('*').eq('status', 'published').order('created_at', { ascending: false }),
        supabase.from('gallery_photos').select('*').eq('is_published', true).order('sort_order', { ascending: true }),
      ])
      if (!active) return
      setEvents(eventResult.data || [])
      setAlbums(albumResult.data || [])
      setPhotos(photoResult.data || [])
      const bucketName = import.meta.env.VITE_KAFFI_GALLERY_BUCKET || 'kaffi-gallery'
      const urls = {}
      await Promise.all((photoResult.data || []).map(async photo => {
        const { data } = await supabase.storage.from(bucketName).createSignedUrl(photo.storage_path, 3600)
        if (data?.signedUrl) urls[photo.id] = data.signedUrl
      }))
      if (active) setPhotoUrls(urls)
    }
    load()
    return () => { active = false }
  }, [])
  const visiblePhotos = photos.filter(photo => albums.some(album => album.id === photo.album_id))
  const galleryGridRef = useRef(null)

  useEffect(() => {
    const galleryGrid = galleryGridRef.current
    if (!galleryGrid) return

    const galleryItems = galleryGrid.querySelectorAll('.gallery-reveal')
    if (!galleryItems.length) return

    // Keep the gallery visible on browsers that do not support IntersectionObserver.
    if (!('IntersectionObserver' in window)) {
      galleryItems.forEach(item => item.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          currentObserver.unobserve(entry.target)
        }
      })
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    })

    galleryItems.forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [visiblePhotos.length, photoUrls])

  return <section className="public-updates-section" id="events-gallery">
    <div className="public-updates-inner">
      <div className="public-updates-block" id="events">
        <div className="section-label"><span>04</span> COMMUNITY EVENTS</div>
        <div className="public-updates-heading"><h2>Gathering, sharing<br/>and showing up.</h2><p>Events and moments from KAFFI’s community work.</p></div>
        {events.length ? <div className="public-event-grid">{events.map(event => <article className="public-event-card" key={event.id}>{event.cover_image_path && <img src={event.cover_image_path} alt=""/>}<div className="public-event-card-body"><p className="public-event-date">{event.event_date}{event.location ? ` · ${event.location}` : ''}</p><h3>{event.title}</h3><p>{event.description}</p></div></article>)}</div> : <p className="public-empty-note">Community events and updates will be shared here as they become available.</p>}
      </div>
      <div className="public-updates-block" id="gallery">
        <div className="section-label"><span>05</span> COMMUNITY GALLERY</div>
        <div className="public-updates-heading"><h2>Small moments.<br/>Meaningful care.</h2><p>Photos are shared here only after review and approval.</p></div>
        {visiblePhotos.length ? <div className="public-photo-grid" ref={galleryGridRef}>{visiblePhotos.map(photo => <figure className="gallery-reveal" key={photo.id}>{photoUrls[photo.id] ? <img src={photoUrls[photo.id]} alt={photo.alt_text || (photo.caption ? '' : 'Community photo')}/> : <div className="public-photo-placeholder">Photo loading</div>}{photo.caption && <figcaption>{photo.caption}</figcaption>}</figure>)}</div> : <p className="public-empty-note">Approved community photos will appear here.</p>}
      </div>
    </div>
  </section>
}


function FloatingActions() {
  const [showBackToTop, setShowBackToTop] = useState(false)

  useEffect(() => {
    const handleScroll = () => setShowBackToTop(window.scrollY > 400)

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const floatingWhatsAppMessage = whatsappMessage(
    "Hello KAFFI, I'd like to get in touch. How can you assist me today?"
  )

  return (
    <div className="floating-actions" aria-label="Quick actions">
      {showBackToTop && (
        <button
          type="button"
          className="back-to-top-button"
          aria-label="Back to top"
          title="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
          </svg>
        </button>
      )}

      <a
        className="floating-whatsapp-button"
        href={floatingWhatsAppMessage}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with KAFFI on WhatsApp"
        title="Chat with KAFFI on WhatsApp"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M20.4 3.6A11.5 11.5 0 0 0 2.2 17.2L.8 22.5l5.4-1.4A11.5 11.5 0 0 0 20.4 3.6Zm-8.1 17a9.5 9.5 0 0 1-4.8-1.3l-.3-.2-3.2.8.8-3.1-.2-.3a9.5 9.5 0 1 1 7.7 4.1Zm5.2-7.1c-.3-.2-1.7-.8-2-.9s-.5-.2-.7.2-.8.9-1 .9-.4.1-.7 0a7.7 7.7 0 0 1-2.3-1.4 8.5 8.5 0 0 1-1.6-2c-.2-.3 0-.5.1-.7l.5-.5c.2-.2.2-.4.3-.6s0-.4-.1-.6c-.1-.2-.7-1.6-.9-2.1-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.3 1 2.6 1.1 2.8a10.8 10.8 0 0 0 4.2 4c.6.3 1.1.5 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.7-.7 1.9-1.3.2-.6.2-1.1.1-1.3s-.2-.2-.5-.4Z" />
        </svg>
      </a>
    </div>
  )
}

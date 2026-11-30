/**
 * Lumora Studio — single source of truth.
 *
 * Every price, phone number, portfolio entry and piece of brand copy on the site
 * is read from this file. Components never hard-code content. To change what the
 * website says, change it here.
 *
 * Anything still unconfirmed is marked `TODO(zaheer)` so it is easy to find:
 *   npm run todo
 */

/* ------------------------------------------------------------------ *
 * Site + brand
 * ------------------------------------------------------------------ */

// Used for canonical URLs, sitemap.xml, robots.txt and Open Graph tags.
// TODO(zaheer): confirm the final domain, then set NEXT_PUBLIC_SITE_URL in Netlify.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://lumorastudio.mu"
).replace(/\/$/, "");

export const site = {
  name: "Lumora Studio",
  shortName: "Lumora",
  tagline: "Premium websites & AI assistants for Mauritian businesses.",
  aiLine: "Your business, always answering.",
  description:
    "Lumora Studio designs premium websites and sets up AI chatbots and booking assistants for businesses in Mauritius. Built and maintained in Vacoas by Zaheer Dreepaul.",
  locale: "en_MU",
  languages: ["English", "French"],
} as const;

/* ------------------------------------------------------------------ *
 * Contact
 * ------------------------------------------------------------------ */

const WHATSAPP_NUMBER = "23057960542";

export const contact = {
  phoneDisplay: "+230 5796 0542",
  phoneHref: "tel:+23057960542",
  whatsappNumber: WHATSAPP_NUMBER,
  whatsappUrl: `https://wa.me/${WHATSAPP_NUMBER}`,
  email: "zaheer1801@gmail.com",
  emailHref: "mailto:zaheer1801@gmail.com",
  instagramHandle: "@lumorastudio.mu",
  instagramUrl: "https://instagram.com/lumorastudio.mu",
  city: "Vacoas",
  region: "Plaines Wilhems",
  country: "Mauritius",
  locationLine: "Vacoas, Mauritius — serving all of Mauritius",
  // TODO(zaheer): confirm the reply-time promise you want to make publicly.
  replyTime: "Typical reply within 24 hours",
} as const;

/**
 * Builds a wa.me link with the message already typed in, so the visitor only
 * has to press send.
 */
export function whatsappLink(text?: string): string {
  if (!text) return contact.whatsappUrl;
  return `${contact.whatsappUrl}?text=${encodeURIComponent(text)}`;
}

export const waMessages = {
  general: "Hi Lumora Studio, I'd like to know more about what you do.",
  call: "Hi Lumora Studio, I'd like to book a free call about my business.",
  website: "Hi Lumora Studio, I'd like a quote for a website.",
  chatbot: "Hi Lumora Studio, I'm interested in the AI chatbot (Smart Auto-Reply).",
  booking: "Hi Lumora Studio, I'm interested in the AI booking assistant.",
  combo: "Hi Lumora Studio, I'd like a website plus an AI assistant.",
  founding: "Hi Lumora Studio, I'd like to claim a founding-client place.",
} as const;

/* ------------------------------------------------------------------ *
 * Navigation
 * ------------------------------------------------------------------ */

export const nav = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

/* ------------------------------------------------------------------ *
 * Who it is for
 * ------------------------------------------------------------------ */

export const audience = {
  heading: "Who we work with",
  lead: "Busy businesses of any size — small or large.",
  points: [
    "You get more messages and booking requests than you have time to answer.",
    "Customers message late at night, on weekends, while you are with someone else.",
    "Your website does not do your business justice, or you do not have one yet.",
  ],
} as const;

/* ------------------------------------------------------------------ *
 * Services
 * ------------------------------------------------------------------ */

export type Service = {
  slug: "websites" | "chatbot" | "booking";
  name: string;
  short: string;
  blurb: string;
  priceLine: string;
  priceNote?: string;
  features: string[];
  deepDive: { heading: string; body: string }[];
  waMessage: string;
};

export const services: Service[] = [
  {
    slug: "websites",
    name: "Premium websites",
    short: "A site that sells",
    blurb:
      "Custom design, built mobile-first and fast. Bookings and enquiry forms built in, ready to be found on Google.",
    // TODO(zaheer): set website prices (or keep "Quote on request").
    priceLine: "Quote on request",
    priceNote: "Priced per project, after the free call.",
    features: [
      "Designed for your business — not a template",
      "Mobile-first, loads in under two seconds",
      "Enquiry forms and bookings built in",
      "SEO-ready: titles, descriptions, sitemap, structured data",
      "English and French",
      "Optional cinematic drone footage of your place",
    ],
    deepDive: [
      {
        heading: "Designed around one job",
        body: "Every page is built to move a visitor one step closer to contacting you. Clear offer, clear price signal, clear next action. No carousel of stock photos, no walls of text.",
      },
      {
        heading: "Fast, because slow sites lose customers",
        body: "Static builds, compressed images, no heavy page builders. Most of your visitors are on mobile data — the site is built for that first.",
      },
      {
        heading: "Found on Google",
        body: "Proper page titles and descriptions, a sitemap, structured data about your business, and clean semantic markup. The groundwork that lets you rank for what you actually do.",
      },
      {
        heading: "Aerial footage, if it helps",
        body: "A hotel, a venue, a plot of land, a construction site — sometimes the best thing you can show is the view. Drone work is flown in-house under a DCA permission.",
      },
    ],
    waMessage: waMessages.website,
  },
  {
    slug: "chatbot",
    name: "AI chatbot — Smart Auto-Reply",
    short: "Replies instantly, 24/7",
    blurb:
      "Answers your customers on WhatsApp, Instagram or Facebook in seconds, day or night, using your own prices, hours and FAQs.",
    priceLine: "Setup Rs 5,000 · from Rs 5,000 / month",
    features: [
      "Replies in seconds, 24/7 — including nights and weekends",
      "Trained on your prices, hours, services and FAQs",
      "WhatsApp, Instagram or Facebook",
      "English and French",
      "Hands over to you for anything complex",
      "Monthly summary of what customers asked",
    ],
    deepDive: [
      {
        heading: "It answers the same five questions you answer all day",
        body: "How much, are you open, where are you, do you do X, can I come Saturday. Your assistant answers those from your own information, instantly, so you only pick up the conversations that need you.",
      },
      {
        heading: "Trained on your business, not the internet",
        body: "We sit down once and write out your prices, hours, services and the questions you get most. That becomes what the assistant knows. If it is not sure, it says so and passes the customer to you rather than inventing an answer.",
      },
      {
        heading: "English and French",
        body: "It replies in the language the customer writes in, the way a Mauritian customer expects to be answered.",
      },
      {
        heading: "You stay in control",
        body: "You can read every conversation, step in at any time, and switch the assistant off whenever you want. Each month you get a short summary: how many messages, and what people asked about most.",
      },
    ],
    waMessage: waMessages.chatbot,
  },
  {
    slug: "booking",
    name: "AI booking assistant",
    short: "Fills your calendar while you work",
    blurb:
      "Everything in the chatbot, plus it books, moves and cancels appointments straight into your Google Calendar and sends the reminders.",
    priceLine: "Setup Rs 8,000 · from Rs 8,000 / month",
    features: [
      "Everything in Smart Auto-Reply",
      "Two channels included",
      "Books, moves and cancels straight into your Google Calendar",
      "Checks your real availability before offering a slot",
      "Automatic reminders before the appointment",
      "Priority support",
    ],
    deepDive: [
      {
        heading: "From question to confirmed slot, without you",
        body: "The customer asks for Friday afternoon. The assistant checks your actual Google Calendar, offers the times that are genuinely free, takes the booking and writes it in. You see it appear in the calendar you already use.",
      },
      {
        heading: "Changes and cancellations too",
        body: "Customers move appointments. The assistant handles that the same way — finds the booking, offers new times, updates the calendar. No double bookings, no lost notes.",
      },
      {
        heading: "Reminders that cut no-shows",
        body: "An automatic reminder goes out before the appointment. Fewer empty slots, fewer people who forgot they booked.",
      },
      {
        heading: "Your calendar stays yours",
        body: "It is your Google account and your calendar. We connect to it with your permission, and you can withdraw that access yourself at any time.",
      },
    ],
    waMessage: waMessages.booking,
  },
];

export const combo = {
  name: "Website + AI assistant",
  blurb:
    "The site brings people in. The assistant answers them and books them. Built together, so the enquiry forms, the booking flow and the assistant all speak the same language.",
  points: [
    "One project, one timeline, one person responsible",
    "Booking on the site and in chat, feeding the same calendar",
    "Your FAQs written once, used in both places",
    "Website quoted per project; the assistant keeps its monthly price",
  ],
  waMessage: waMessages.combo,
} as const;

/* ------------------------------------------------------------------ *
 * Pricing
 * ------------------------------------------------------------------ */

export const pricing = {
  plans: [
    {
      slug: "chatbot" as const,
      name: "Smart Auto-Reply",
      tagline: "Never leave a message unanswered",
      setup: "Rs 5,000",
      monthly: "Rs 5,000",
      monthlyNote: "from, per month",
      features: [
        "Replies 24/7 in seconds",
        "One channel: WhatsApp, Instagram or Facebook",
        "Trained on your prices, hours and FAQs",
        "English and French",
        "Human handover for complex questions",
        "Monthly summary",
      ],
      featured: false,
      waMessage: waMessages.chatbot,
    },
    {
      slug: "booking" as const,
      name: "AI Booking Assistant",
      tagline: "Replies, and fills the calendar",
      setup: "Rs 8,000",
      monthly: "Rs 8,000",
      monthlyNote: "from, per month",
      features: [
        "Everything in Smart Auto-Reply",
        "Two channels included",
        "Books, moves and cancels in your Google Calendar",
        "Checks real availability first",
        "Automatic appointment reminders",
        "Priority support",
      ],
      featured: true,
      waMessage: waMessages.booking,
    },
    {
      slug: "websites" as const,
      name: "Premium Website",
      tagline: "A site that earns its keep",
      setup: "Quote on request",
      monthly: null,
      monthlyNote: "Priced per project",
      features: [
        "Custom design, mobile-first",
        "Fast, SEO-ready build",
        "Bookings and enquiry forms built in",
        "English and French",
        "Optional drone / aerial video",
        "Hosting and updates handled in-house",
      ],
      featured: false,
      waMessage: waMessages.website,
    },
  ],

  bundles: {
    heading: "Pay upfront, pay less",
    note: "3 months paid upfront = 10% off · 6 months = 15% off + free setup.",
    columns: ["Plan", "1 month", "3 months (−10%)", "6 months (−15% + free setup)"],
    rows: [
      { plan: "Smart Auto-Reply", one: "Rs 5,000", three: "Rs 13,500", six: "Rs 25,500" },
      { plan: "AI Booking Assistant", one: "Rs 8,000", three: "Rs 21,600", six: "Rs 40,800" },
    ],
  },

  launchOffer: {
    eyebrow: "Founding client offer",
    heading: "50% off setup for the first 5 clients",
    body: "Lumora Studio is new. The first five businesses to come on board get half off their setup fee, in exchange for an honest testimonial once the assistant has been running for a month — good or bad.",
    points: [
      "Half-price setup: Rs 2,500 instead of Rs 5,000, or Rs 4,000 instead of Rs 8,000",
      "Same build, same support, same monthly price",
      "All we ask for in return is your honest words afterwards",
      "Five places, then it goes back to full price",
    ],
    waMessage: waMessages.founding,
  },

  metaFeesNote:
    "WhatsApp Business messaging fees charged by Meta above the free allowance are passed on at cost — we do not add a margin to them.",
} as const;

/* ------------------------------------------------------------------ *
 * How it works
 * ------------------------------------------------------------------ */

export const processSteps = [
  {
    step: "01",
    title: "Discovery call",
    body: "A free call, in person or on WhatsApp. What you sell, what customers keep asking, where the messages pile up. You leave knowing what it would cost and what it would do.",
  },
  {
    step: "02",
    title: "Build",
    body: "We write out your prices, hours and FAQs together, then set the assistant up on your own accounts with your own keys. If there is a website, it is designed and built in parallel.",
  },
  {
    step: "03",
    title: "One-week test",
    body: "It runs alongside you for a week. You read every conversation, tell us what it got wrong, and we fix the answers until they sound like you.",
  },
  {
    step: "04",
    title: "Launch & support",
    body: "It goes live. Hosting and monitoring run on our own servers. You get a monthly summary, and a real person to reach when something needs changing.",
  },
] as const;

/* ------------------------------------------------------------------ *
 * Data & security
 * ------------------------------------------------------------------ */

export const security = {
  eyebrow: "Data & security",
  heading: "Set up carefully, kept small on purpose",
  lead: "No system is beyond risk. The point of how this is built is that the risk stays low, and stays limited to one client.",
  points: [
    {
      title: "Separate keys per client",
      body: "Every client gets their own API keys, their own automation workflows and their own credentials. Nothing is shared between businesses, so a problem at one cannot reach another.",
    },
    {
      title: "You own the accounts",
      body: "Your WhatsApp Business account, your Google Calendar, your Meta pages — all stay in your name. We connect with your permission, and you can withdraw it yourself.",
    },
    {
      title: "Only what is needed",
      body: "The assistant uses the information required to answer a question and make a booking. Nothing more is collected, and nothing is sold or shared.",
    },
    {
      title: "Clean exit",
      body: "If you leave, access is removed and your data is deleted within 30 days. You can ask for confirmation in writing.",
    },
  ],
  compliance:
    "Designed to follow the Mauritius Data Protection Act 2017, with a security-first way of working carried over from PCI-compliant projects for international clients.",
  landingBullets: [
    "Your own API keys and workflows — never shared with another business",
    "You keep ownership of your WhatsApp, Google Calendar and Meta accounts",
    "Only the data needed to reply and book is used",
    "Leave, and your access is removed and your data deleted within 30 days",
  ],
} as const;

/* ------------------------------------------------------------------ *
 * Founder
 * ------------------------------------------------------------------ */

/**
 * A handful of real numbers, reused as a scannable strip near the portfolio.
 * Every value here already appears as prose elsewhere on the site (the
 * founder bio, the portfolio count) — this is the same facts restated, not
 * a new claim. Nothing here is invented, and there is deliberately no
 * percentage, rating or count that cannot be traced to a sentence on this
 * page or the about page.
 */
export const proofStats = [
  { value: "8+", label: "years in IT & infrastructure" },
  { value: "72", label: "companies supported today" },
  { value: "2", label: "live builds — see them below" },
  { value: "15", label: "agents led in a telecom ops team" },
] as const;

export const founder = {
  name: "Zaheer Dreepaul",
  role: "Founder, Lumora Studio",
  // TODO(zaheer): replace public/team/zaheer.jpg with a real photo of you.
  portrait: "/team/zaheer.jpg",
  portraitAlt: "Zaheer Dreepaul, founder of Lumora Studio",
  lead: "Eight years keeping other people's systems running taught me what a business actually needs: something that works on a Sunday night, and someone who picks up when it doesn't.",
  story: [
    "I have spent the last eight years in IT — system administration, networks, infrastructure support. Right now I look after IT for 72 companies, which means I spend my days seeing what breaks, who it hurts, and how long people are prepared to wait for an answer.",
    "Before that I led a telecom operations team of 15 agents. That is where the chatbot work really comes from. I have watched a queue build up, seen what happens to a customer who waits twenty minutes for a simple answer, and learned exactly which questions get asked over and over.",
    "Lumora Studio is those two things put together: businesses in Mauritius losing customers to unanswered messages, and the engineering to fix it properly rather than with a plugin.",
  ],
  credentials: [
    {
      title: "8+ years in IT",
      body: "System administration, network and infrastructure support. Currently supports IT for 72 companies.",
    },
    {
      title: "BSc (Hons) Computer Science with Network Security",
      body: "University of Technology, Mauritius.",
    },
    {
      title: "PCI-compliant project delivery",
      body: "Helped deliver PCI-compliant projects for international clients — a security-first way of working that carries into every build.",
    },
    {
      title: "Builds the AI, not just the prompts",
      body: "AI assistants and automations in Python and FastAPI, REST APIs, OAuth, Docker.",
    },
    {
      title: "Runs his own servers",
      body: "Own Linux servers and self-hosted services. Client systems are set up and maintained in-house, not handed to a third party.",
    },
    {
      title: "Telecom operations team leader",
      body: "Led a team of 15 agents. Knows what a customer expects when they message a business.",
    },
    {
      title: "Drone pilot — Altivue",
      body: "Holds a DCA permission for aerial work, so client websites can carry real cinematic aerial footage.",
    },
  ],
  values: [
    {
      title: "Say the true thing",
      body: "Lumora Studio is new and this site says so. No invented client count, no borrowed logos, no review stars. The work shown here is our own, and it is labelled as our own.",
    },
    {
      title: "Built in-house",
      body: "The servers, the automations, the monitoring — ours. When something needs fixing there is no third-party support queue between you and the person who built it.",
    },
    {
      title: "Plain language",
      body: "You will not get a proposal full of jargon. You will get what it does, what it costs, and what it needs from you.",
    },
    {
      title: "Small and careful",
      body: "Few clients, each set up properly and separately, each one someone we can actually answer the phone for.",
    },
  ],
} as const;

/* ------------------------------------------------------------------ *
 * Portfolio — real work only. Both of these are Zaheer's own brands.
 * ------------------------------------------------------------------ */

export type Shot = {
  src: string;
  alt: string;
  device: "laptop" | "phone";
  width: number;
  height: number;
  caption: string;
};

export type Project = {
  slug: string;
  name: string;
  kind: string;
  tag: string;
  url: string;
  summary: string;
  highlight: string;
  challenge: string;
  built: string[];
  features: { title: string; body: string }[];
  stack: string[];
  honesty: string;
  deepLinkLabel: string;
  deepLink: string;
  shots: Shot[];
  accent: "amber" | "mist";
};

export const projects: Project[] = [
  {
    slug: "altivue",
    name: "Altivue",
    kind: "Drone photography & cinematography",
    tag: "Own brand",
    url: "https://ornate-jelly-0be410.netlify.app/",
    summary:
      "A cinematic site for aerial work, with a five-step booking wizard that reads live availability from Google Calendar, takes the slot, and emails the client a calendar invite — without anyone touching it.",
    highlight: "Live booking system connected to Google Calendar.",
    challenge:
      "Drone work is sold on how it looks and lost on how hard it is to book. Altivue needed a site that opens with real footage rather than a stock hero, and a booking flow that could take a job while the pilot was in the air — checking what was genuinely free, holding the slot, and confirming it in writing.",
    built: [
      "A cinematic video hero that leads with the footage instead of describing it",
      "A filterable portfolio, so a visitor can jump straight to the kind of work they need",
      "Six clearly separated services, each with its own case for being chosen",
      "A five-step booking wizard that reads live Google Calendar availability",
      "An automatic calendar invite by email once a slot is confirmed",
    ],
    features: [
      {
        title: "Booking that checks reality",
        body: "The wizard queries the live Google Calendar and only offers times that are actually free. No back-and-forth, no double bookings.",
      },
      {
        title: "Confirmed in writing, automatically",
        body: "Once a slot is taken it is written into the calendar and the client gets a proper calendar invite by email. The pilot does nothing.",
      },
      {
        title: "Footage first",
        body: "The hero is real aerial video, compressed hard so it still loads on mobile data. The site sells by showing.",
      },
      {
        title: "Filterable portfolio",
        body: "Work is tagged by type, so a hotel, an estate agent and a wedding planner each see their own kind of job first.",
      },
    ],
    stack: ["Astro", "Google Calendar API", "OAuth", "Transactional email", "Netlify"],
    honesty:
      "Altivue is Zaheer's own drone brand, not a paying client. The booking system behind it is the same one offered to clients.",
    deepLinkLabel: "Booking wizard",
    deepLink: "https://ornate-jelly-0be410.netlify.app/",
    shots: [
      {
        src: "/work/altivue-hero-desktop.webp",
        alt: "Altivue home page on a laptop, showing the cinematic aerial video hero",
        device: "laptop",
        width: 1440,
        height: 900,
        caption: "The home page opens on real aerial footage.",
      },
      {
        src: "/work/altivue-booking-desktop.webp",
        alt: "The Altivue five-step booking wizard on a laptop",
        device: "laptop",
        width: 1440,
        height: 900,
        caption: "The booking wizard, checking live Google Calendar availability.",
      },
      {
        src: "/work/altivue-hero-mobile.webp",
        alt: "Altivue home page on a phone",
        device: "phone",
        width: 390,
        height: 844,
        caption: "Mobile: the same hero, built for mobile data.",
      },
    ],
    accent: "amber",
  },
  {
    slug: "noria",
    name: "Noria",
    kind: "Hydroponic farm — concept brand",
    tag: "Concept / in development",
    url: "https://lumora-website-260.netlify.app/",
    summary:
      "A whole brand built from nothing — name, logo mark, palette — then a multi-page site around it: product catalogue, fresh-box subscription, journal, and a B2B page for restaurants with an enquiry form that sends by WhatsApp or email.",
    highlight: "A full brand identity and a multi-page site, built from scratch.",
    challenge:
      "Noria started as an empty page: no name, no mark, no palette. It is the project that shows what happens when a business needs the whole identity designed, not just a site built on top of one — and it had to serve two very different buyers, a household ordering a weekly box and a restaurant ordering by the crate.",
    built: [
      "Brand identity from scratch: the name Noria, the logo mark and the palette",
      "A multi-page Next.js site with a consistent design system",
      "A product catalogue for the produce range",
      "A fresh-box subscription flow for households",
      "A journal for growing notes and seasonal updates",
      "A separate B2B page for restaurants, with its own enquiry form",
    ],
    features: [
      {
        title: "Identity designed, not chosen",
        body: "Name, mark, type and palette were all developed for Noria. The site is that identity applied, which is why it holds together across six very different pages.",
      },
      {
        title: "Two audiences, one site",
        body: "Households get the catalogue and the weekly box. Restaurants get their own page, their own language and their own enquiry form.",
      },
      {
        title: "Enquiries that reach a phone",
        body: "The restaurants form sends straight to WhatsApp or email — the two places a small supplier actually reads.",
      },
      {
        title: "Room to grow",
        body: "The journal and the catalogue are structured so produce and posts can be added without touching the design.",
      },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Netlify"],
    honesty:
      "Noria is a concept brand created by Lumora Studio to develop and show a full identity-plus-site build. It is not a paying client, and the farm is not trading.",
    deepLinkLabel: "Restaurants page",
    deepLink: "https://lumora-website-260.netlify.app/restaurants",
    shots: [
      {
        src: "/work/noria-hero-desktop.webp",
        alt: "Noria home page on a laptop, showing the brand identity and produce range",
        device: "laptop",
        width: 1440,
        height: 900,
        caption: "The home page: identity, palette and produce range.",
      },
      {
        src: "/work/noria-restaurants-desktop.webp",
        alt: "The Noria restaurants page on a laptop, with its B2B enquiry form",
        device: "laptop",
        width: 1440,
        height: 900,
        caption: "The restaurants page, with its own B2B enquiry form.",
      },
      {
        src: "/work/noria-hero-mobile.webp",
        alt: "Noria home page on a phone",
        device: "phone",
        width: 390,
        height: 844,
        caption: "Mobile: the same system, one column.",
      },
    ],
    accent: "mist",
  },
];

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/* ------------------------------------------------------------------ *
 * FAQ (pricing page accordion)
 * ------------------------------------------------------------------ */

export const faq = [
  {
    q: "How long does setup take?",
    a: "A chatbot is usually running within a week of the discovery call, and then spends a week being tested alongside you before it answers anyone on its own. A booking assistant takes a little longer, because your calendar has to be connected and tested properly. A website is quoted with its own timeline.",
  },
  {
    q: "What do you need from me?",
    a: "An hour of your time, your prices, your opening hours, the questions customers ask you most, and admin access to the accounts you want the assistant to answer on. That is genuinely it — we write the answers together on the call.",
  },
  {
    q: "Which languages does it reply in?",
    a: "English and French. It answers in whichever one the customer writes in.",
  },
  {
    q: "Can I cancel?",
    a: "Yes. The monthly plans are month to month — tell us and it stops at the end of the month you have paid for. The upfront 3- and 6-month bundles are discounted because they are paid for that period, so they run to the end of it.",
  },
  {
    q: "What happens to my data?",
    a: "You keep ownership of your WhatsApp, Google Calendar and Meta accounts. Your assistant runs on its own keys and its own workflows, separate from every other client. Only the data needed to reply and book is used. If you leave, access is removed and your data is deleted within 30 days.",
  },
  {
    q: "Are there WhatsApp fees on top?",
    a: "Meta gives every WhatsApp Business account a free allowance of conversations. Above that, Meta charges per conversation. Those fees are passed on to you at cost — we do not add anything to them. We will show you the numbers for your expected volume before you commit.",
  },
  {
    q: "Can I keep my current website?",
    a: "Yes. The assistant does not need a new website — it works on WhatsApp, Instagram or Facebook regardless of what your site is built with. If you later want the site rebuilt, that is a separate quote.",
  },
  {
    q: "Why should I trust a new studio?",
    a: "Because of what is behind it, rather than how long the name has existed: eight years of IT and infrastructure work, IT support for 72 companies, a computer science degree in network security, PCI-compliant delivery for international clients, and the two live builds on this site. And because the founding-client offer is deliberately a small bet for you.",
  },
] as const;

/* ------------------------------------------------------------------ *
 * The scripted chat demo
 * ------------------------------------------------------------------ */

export type ChatTurn = {
  from: "customer" | "bot";
  text: string;
  at: string;
  thinking?: string;
  card?: { day: string; date: string; month: string; slot: string; service: string };
};

export const chatDemo = {
  label: "Live demo — your assistant is trained on your own business.",
  businessName: "Your Business",
  businessStatus: "Replies instantly",
  script: [
    { from: "customer", text: "Hi, how much for a full service?", at: "21:47" },
    {
      from: "bot",
      text: "Good evening! A full service is Rs 1,800 and takes about an hour and a half. Would you like me to find you a slot?",
      at: "21:47",
    },
    { from: "customer", text: "Yes please. Friday 3pm?", at: "21:48" },
    {
      from: "bot",
      text: "Friday 3:00 pm is free. Shall I book it?",
      at: "21:48",
      thinking: "Checking the calendar",
    },
    { from: "customer", text: "Perfect, book it.", at: "21:49" },
    {
      from: "bot",
      text: "Done — you're booked in. I've added it to the calendar.",
      at: "21:49",
      card: {
        day: "Friday",
        date: "12",
        month: "December",
        slot: "3:00 pm – 4:30 pm",
        service: "Full service",
      },
    },
    {
      from: "bot",
      text: "A reminder will be sent 24 hours before. Anything else I can help with?",
      at: "21:49",
    },
  ] as ChatTurn[],

  /**
   * Chips the visitor can tap once the scripted conversation has finished.
   * Keep `q` short — these are suggestion chips inside a phone, and long ones
   * each take a line of their own and swallow the transcript above them.
   */
  chips: [
    {
      q: "Opening hours?",
      a: "We're open Monday to Friday, 9:00 am – 6:00 pm, and Saturday 9:00 am – 1:00 pm. Closed Sundays and public holidays.",
    },
    {
      q: "Where are you?",
      a: "We're in Vacoas, just off the main road, with parking in front. I can send you a pin on the map if that helps.",
    },
    {
      q: "Vous parlez français ?",
      a: "Bien sûr ! Je réponds en français ou en anglais, comme vous préférez. Comment puis-je vous aider ?",
    },
    {
      q: "Move my booking",
      a: "No problem. I can see your booking on Friday at 3:00 pm. Would Saturday at 10:00 am or Monday at 2:00 pm suit you better?",
    },
  ],
} as const;

/* ------------------------------------------------------------------ *
 * Landing page (/ai)
 * ------------------------------------------------------------------ */

export const landing = {
  hook: "Never miss a customer again.",
  subline:
    "An AI assistant that answers your WhatsApp in seconds, 24/7, and books customers straight into your Google Calendar.",
  ctaPrimary: "Message us on WhatsApp",
  problem: {
    eyebrow: "The real cost",
    heading: "An unanswered message is a lost booking.",
    body: "Customers message at nine at night, on Sundays, while you are in the middle of a job. Whoever answers first gets the booking — and it is rarely the business that replies tomorrow morning.",
    cards: [
      { label: "Messages arrive", value: "At any hour", body: "Nights, weekends, public holidays." },
      { label: "Customers expect a reply", value: "In minutes", body: "Then they message the next business." },
      { label: "You are busy", value: "All day", body: "With the customer already in front of you." },
    ],
  },
  bookingSteps: [
    {
      step: "01",
      title: "The customer asks",
      body: "“Can I come Friday afternoon?” arrives on your WhatsApp, Instagram or Facebook.",
    },
    {
      step: "02",
      title: "Your assistant checks",
      body: "It reads your real Google Calendar and offers only the times that are genuinely free.",
    },
    {
      step: "03",
      title: "The slot is booked",
      body: "It writes the appointment into your calendar and sends a reminder 24 hours before.",
    },
  ],
} as const;

/* ------------------------------------------------------------------ *
 * Contact form
 * ------------------------------------------------------------------ */

export const contactForm = {
  /** Netlify Forms identifies the form by this name. */
  name: "contact",
  serviceOptions: [
    "Premium website",
    "AI chatbot (Smart Auto-Reply)",
    "AI booking assistant",
    "Website + AI assistant",
    "Not sure yet — let's talk",
  ],
} as const;

/* ------------------------------------------------------------------ *
 * Privacy notice
 * ------------------------------------------------------------------ */

export const privacy = {
  // TODO(zaheer): bump this date whenever you change the notice.
  updated: "November 2025",
  sections: [
    {
      heading: "What this notice covers",
      body: "This notice is about the contact form on this website and the messages you send us by WhatsApp or email. It is not about the assistants we build for clients — each client has their own arrangement with their own customers.",
    },
    {
      heading: "What we collect",
      body: "Only what you type into the contact form: your name, your business name, your phone number, your email address, which service interests you, and your message. Nothing else is collected, and this site runs no advertising or analytics trackers.",
    },
    {
      heading: "Why we collect it",
      body: "To reply to you about working together. That is the only purpose.",
    },
    {
      heading: "Where it goes",
      body: "Form submissions are handled by Netlify, who host this website, and are forwarded to our email. Netlify processes them on our behalf as a service provider.",
    },
    {
      heading: "How long we keep it",
      body: "Enquiries are kept while we are in conversation, and for a reasonable period afterwards in case you come back to us. Ask us to delete your enquiry and we will.",
    },
    {
      heading: "Your rights",
      body: "Under the Mauritius Data Protection Act 2017 you can ask what we hold about you, ask us to correct it, or ask us to delete it. Write to the email address below and we will deal with it.",
    },
    {
      heading: "Cookies",
      body: "This site sets no tracking or advertising cookies.",
    },
  ],
} as const;

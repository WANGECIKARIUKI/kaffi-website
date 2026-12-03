
# KAFFI — Dignity. Hope. Compassion.

<p align="center">
  <strong>A Community Initiative Supporting Women, Girls, Parents, and Families</strong>
</p>

<p align="center">
  <a href="https://kaffi-website.pages.dev/">Live Website</a> •
  <a href="https://github.com/WANGECIKARIUKI/kaffi-website">GitHub Repository</a>
</p>

---

## About KAFFI

KAFFI is a community initiative dedicated to supporting women, girls, parents, and families facing challenges accessing essential care and resources.

Built around the values of **Dignity, Hope, and Compassion**, KAFFI aims to make essential support more accessible while creating opportunities for community involvement, partnerships, and meaningful impact.

Starting in Nairobi, Kenya, the initiative focuses on practical support for vulnerable individuals and families through community-centred programmes.

This project provides KAFFI with a digital platform to share its mission, communicate its programmes, manage activities, and connect with supporters and partners.

## Our Programmes

### Menstrual Dignity
Supporting women and girls experiencing challenges accessing menstrual hygiene products and essential menstrual care.

### Baby & Family Care
Helping parents and families access essential baby care, hygiene products, and practical family support.

### Safe Space
A discreet and compassionate support pathway for individuals seeking assistance, guidance, or referrals.

## Features

### Public Website
- Responsive design for desktop, tablet, and mobile devices
- Programme information and community support messaging
- Events and community activities
- Public gallery with album organisation
- Controlled publishing of gallery content
- Partnership and contact information
- WhatsApp contact integration
- Dedicated Safe Space page
- Search engine optimisation metadata
- Social sharing metadata
- Custom 404 page
- Mobile-friendly navigation and accessibility improvements

### Administrative Platform
- Secure administrator authentication
- Role-based administrator and staff access
- Staff invitation and account setup workflow
- Programme content management
- Event creation, editing, and publishing
- Gallery album and image management
- Image upload and publishing controls
- Staff management and account access controls
- Authentication rate limiting
- Session inactivity logout

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend application and user interface |
| Vite | Development server and build tooling |
| JavaScript | Application logic |
| CSS | Styling and responsive layouts |
| Supabase | Backend infrastructure |
| Supabase Auth | Authentication and user management |
| PostgreSQL | Relational database |
| Supabase Storage | Gallery image storage |
| Supabase Edge Functions | Secure server-side operations |
| Cloudflare Pages | Production hosting and deployment |

## Project Structure

```text
kaffi-website/
├── public/                 # Public assets and website resources
├── src/                    # React application source code
├── supabase/
│   └── functions/
│       └── invite-staff/   # Staff invitation Edge Function
├── .env.example            # Environment variable template
├── .gitignore              # Git exclusions
├── ADMIN_AUTH_NOTES.md     # Authentication and security notes
├── ADMIN_SETUP.md          # Administrative setup documentation
├── README.md               # Project documentation
├── index.html              # Application entry HTML
├── package.json             # Dependencies and scripts
├── package-lock.json        # Dependency lockfile
├── eslint.config.js         # ESLint configuration
└── vite.config.js            # Vite configuration
```

## Getting Started

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- npm
- [Git](https://git-scm.com/)
- A Supabase project with the required configuration

### 1. Clone the Repository

```bash
git clone https://github.com/WANGECIKARIUKI/kaffi-website.git
```

### 2. Navigate to the Project

```bash
cd kaffi-website
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Add your Supabase project credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Use `.env.example` as a reference.

**Important:** Never commit `.env.local`, private credentials, database passwords, or Supabase service-role keys to the repository.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL provided by Vite, typically:

```text
http://localhost:5173
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the local development server |
| `npm run build` | Build the application for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint checks |

## Security

Security is an important consideration in the KAFFI administrative platform.

Implemented security measures include:

- Supabase authentication
- Role-based staff and administrator access
- Active staff account validation
- Protected administrative operations
- Staff invitation rate limiting
- Authentication protections
- Controlled gallery upload and deletion permissions
- Restricted public gallery content to approved published images
- Environment-based application configuration
- Session inactivity logout

Administrative functionality is intended for authorised personnel only.

## Deployment

KAFFI is deployed using Cloudflare Pages.

**Live Website:** https://kaffi-website.pages.dev/

Production configuration:

| Setting | Value |
|---|---|
| Framework | React with Vite |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Hosting platform | Cloudflare Pages |

Supabase authentication redirect URLs and Edge Function configuration must be aligned with the deployment environment.

## Project Goals

KAFFI's digital platform aims to:

- Raise awareness of community support programmes
- Connect supporters, volunteers, and potential partners
- Communicate activities and events
- Manage programme and public website content
- Provide a foundation for responsible community growth
- Promote dignity, transparency, and compassionate support

## Contact & Partnerships

For programme support, partnerships, volunteering, or general enquiries:

- **Email:** kaffi.org@gmail.com
- **WhatsApp:** +254 742 023 374
- **Website:** https://kaffi-website.pages.dev/

## Licence

No open-source licence has currently been specified for this repository. All rights remain with the project owner unless a licence is added.

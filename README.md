# Dr. Richard Leong DDS - Dental Landing Page

A modern, high-converting landing page for Dr. Richard W. Leong Jr., DDS, PA - Melbourne, Florida's most experienced implant dentist with over 50 years of experience.

## Features

- Modern, responsive design optimized for all devices
- High-converting lead capture form with validation
- Smooth animations with Framer Motion
- SEO optimized with structured data (JSON-LD)
- WCAG 2.1 AA accessibility compliant
- Mobile-first approach with sticky CTAs
- Fast performance with lazy loading

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Styling:** Tailwind CSS 4
- **Animations:** Framer Motion
- **Forms:** React Hook Form + Zod validation
- **Icons:** Lucide React
- **Fonts:** Inter (body) + Playfair Display (headings)
- **Deployment:** GitHub Pages

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/richardleongdds.git
cd richardleongdds
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
```

This generates a static export in the `out` directory.

### Deployment

#### GitHub Pages (Automatic)

The project includes a GitHub Actions workflow that automatically deploys to GitHub Pages on every push to the `main` branch.

1. Go to your repository Settings > Pages
2. Set Source to "GitHub Actions"
3. Push to main branch to trigger deployment

#### Vercel (Alternative)

```bash
npm i -g vercel
vercel
```

## Project Structure

```
richardleongdds/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Pages deployment
├── public/
│   ├── favicon.ico
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── app/
│   │   ├── globals.css         # Global styles & CSS variables
│   │   ├── layout.tsx          # Root layout with SEO
│   │   └── page.tsx            # Main landing page
│   └── components/
│       ├── Header.tsx          # Sticky navigation
│       ├── Hero.tsx            # Hero section with CTAs
│       ├── ProblemSection.tsx  # Pain points
│       ├── CredentialsSection.tsx  # Dr. Leong's credentials
│       ├── ServicesSection.tsx # 6 service cards
│       ├── TestimonialsSection.tsx # Reviews & ratings
│       ├── OfferSection.tsx    # $99 new patient special
│       ├── LeadForm.tsx        # Lead capture form
│       ├── FAQSection.tsx      # Accordion FAQs
│       ├── LocationSection.tsx # Map & contact info
│       ├── Footer.tsx          # Footer
│       └── StickyMobileCTA.tsx # Mobile bottom bar
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

## Form Integration

The lead capture form currently logs submissions to the console. To integrate with your backend:

### Option 1: Formspree
```typescript
const response = await fetch('https://formspree.io/f/YOUR_FORM_ID', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});
```

### Option 2: EmailJS
```typescript
import emailjs from '@emailjs/browser';
emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', data);
```

### Option 3: Custom API Endpoint
```typescript
const response = await fetch('/api/leads', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});
```

### Option 4: CRM Webhooks
- HubSpot Forms API
- GoHighLevel webhook
- Salesforce Web-to-Lead

## Customization

### Brand Colors

Edit the CSS variables in `src/app/globals.css`:

```css
:root {
  --primary-blue: #1a365d;
  --accent-blue: #2b6cb0;
  --light-blue: #e6f2ff;
  --gold-accent: #d69e2e;
  --success-green: #276749;
}
```

### Content

All content is stored directly in the components. Key sections to update:
- `Hero.tsx` - Main headline and subheadline
- `CredentialsSection.tsx` - Years of experience, designations
- `ServicesSection.tsx` - Service offerings
- `TestimonialsSection.tsx` - Patient reviews
- `OfferSection.tsx` - New patient special pricing
- `LocationSection.tsx` - Address, hours, phone number

### Images

Add your images to the `public` folder:
- `og-image.jpg` - Social media preview (1200x630px)
- `favicon.ico` - Browser favicon
- Office photos can be added to Hero section

## SEO Checklist

- [x] Title tag optimized for local SEO
- [x] Meta description with call to action
- [x] Open Graph tags for social sharing
- [x] Twitter Card tags
- [x] Structured data (LocalBusiness + Dentist schema)
- [x] Canonical URL
- [x] robots.txt
- [x] sitemap.xml
- [x] Mobile-responsive design

## Performance Optimization

- [x] Static export for fast loading
- [x] Font optimization with next/font
- [x] Lazy loading for below-fold content
- [x] Minimal JavaScript bundle
- [x] CSS optimized with Tailwind

## Accessibility

- [x] Semantic HTML structure
- [x] Proper heading hierarchy (h1-h6)
- [x] ARIA labels on interactive elements
- [x] Keyboard navigation support
- [x] Visible focus states
- [x] Color contrast ratios (4.5:1 minimum)
- [x] Minimum 16px font size

## Treinador de entrevista AI-Native SQL (`/sql-trainer`)

Rota independente da landing page (`src/app/sql-trainer/`), pensada para estudar no
celular. Um SQLite completo roda no navegador via WebAssembly, então todo SQL do app
é executado de verdade — sem backend e sem rede depois do primeiro carregamento.

**O que tem**

| Aba | Conteúdo |
| --- | --- |
| Início | Progresso, os 4 eixos de avaliação e planos de estudo de 1, 3 e 7 dias |
| Base | 13 módulos de fundamentos de SQL, com exemplos executáveis |
| Drills | 30 exercícios corrigidos automaticamente contra o gabarito |
| Cases | 5 simulados cronometrados de 30–45 min, com roteiro por minuto e autoavaliação |
| IA | Guia de escolha do modelo por tarefa, 15 prompts em português e inglês, regras de validação e 6 queries com bug plantado para caçar |
| SQL | Playground livre com navegador de schema |
| Cards | 37 flashcards de revisão rápida |

**Como a correção dos exercícios funciona.** `checkAnswer` (em `src/sql-trainer/lib/db.ts`)
executa a query do usuário e o gabarito no mesmo banco e compara os conjuntos de
resultado. Nomes de coluna são ignorados; a ordem das linhas só conta nos exercícios
marcados com `orderMatters`. Qualquer caminho que chegue ao mesmo resultado é aceito.

**A base de dados.** `src/sql-trainer/lib/dataset.ts` gera ~32 mil notificações, 900 contas
de negócio e 4 meses de eventos a partir de um PRNG com semente fixa — a base é idêntica
em todo aparelho. Ela contém dois eventos narrativos (um bug de logging em 2025-06-10 e
uma campanha que triplicou o opt-out em abril) e sete defeitos de qualidade plantados de
propósito: linhas duplicadas, timestamps no futuro, FKs órfãs, casing inconsistente,
NULLs, durações negativas e ausência de linha onde se esperaria zero.

**Runtime SQLite.** `public/sqljs/` contém o sql.js 1.13 (`sql-wasm.js` + `sql-wasm.wasm`)
carregado sob demanda por `<script>`, fora do bundle. O seed é executado em lotes pequenos:
um único `exec()` com o script inteiro estoura a pilha do WebAssembly.

O progresso fica em `localStorage`, por aparelho. A rota é `noindex`.


## License

Private - All rights reserved.

## Contact

Dr. Richard W. Leong Jr., DDS, PA
400 S Babcock St, Melbourne, FL 32901
Phone: (321) 259-1553
Website: richardleongdds.com

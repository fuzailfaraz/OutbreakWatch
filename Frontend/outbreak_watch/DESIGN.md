---
name: Outbreak Watch
colors:
  surface: '#f7faf5'
  surface-dim: '#d8dbd6'
  surface-bright: '#f7faf5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f1f4f0'
  surface-container: '#ecefea'
  surface-container-high: '#e6e9e4'
  surface-container-highest: '#e0e3df'
  on-surface: '#191c1a'
  on-surface-variant: '#414844'
  inverse-surface: '#2d312e'
  inverse-on-surface: '#eff2ed'
  outline: '#727974'
  outline-variant: '#c1c8c3'
  surface-tint: '#456557'
  primary: '#032419'
  on-primary: '#ffffff'
  primary-container: '#1b3a2e'
  on-primary-container: '#83a494'
  inverse-primary: '#accebd'
  secondary: '#755b00'
  on-secondary: '#ffffff'
  secondary-container: '#fed255'
  on-secondary-container: '#735a00'
  tertiary: '#201f18'
  on-tertiary: '#ffffff'
  tertiary-container: '#36342c'
  on-tertiary-container: '#a09c92'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#c7ead9'
  primary-fixed-dim: '#accebd'
  on-primary-fixed: '#012116'
  on-primary-fixed-variant: '#2e4d40'
  secondary-fixed: '#ffe08e'
  secondary-fixed-dim: '#ecc246'
  on-secondary-fixed: '#241a00'
  on-secondary-fixed-variant: '#584400'
  tertiary-fixed: '#e7e2d6'
  tertiary-fixed-dim: '#cbc6bb'
  on-tertiary-fixed: '#1d1c14'
  on-tertiary-fixed-variant: '#49473e'
  background: '#f7faf5'
  on-background: '#191c1a'
  surface-variant: '#e0e3df'
typography:
  display-urdu:
    fontFamily: Be Vietnam Pro
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-caps:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base_unit: 4px
  margin-mobile: 20px
  gutter-card: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 24px
---

## Brand & Style
The design system for this product is rooted in civic duty and proactive health monitoring. It blends the solemnity of national identity with the precision of AI-driven epidemiology. The aesthetic is a fusion of **Corporate Modern** and **Tactile** styles, utilizing a high-contrast palette that evokes the Pakistani flag and heritage documents while maintaining a clean, systematic interface.

The brand personality is **Trustworthy, Calm, and Civic**. It is designed to feel like an official yet modern utility—stable during routine monitoring and authoritative during high-alert scenarios. The emotional response should be one of "vigilant peace," ensuring users feel the government and community are synchronized in safeguarding their sectors.

## Colors
The color strategy employs a "Heritage-Tech" approach. 

- **Primary (#1B3A2E):** A deep pine green used for navigation, primary actions, and branding to establish authority and national pride.
- **Base Surface (#EDE8DC):** A warm cream "paper" background that reduces eye strain and feels more accessible and human than pure white.
- **Elevated Surface (#F7F4EC):** Used for cards and input fields to create subtle contrast against the base background.
- **Accents (#C9A227):** Muted gold is reserved for AI insights, celebratory milestones, or highlighting critical UI elements without triggering a "danger" response.
- **Semantic Risk Colors:** These are slightly desaturated to maintain the "Calm" personality, ensuring that "High Risk" (#A0392E) feels serious and urgent rather than frantic.

## Typography
The system uses **Inter** for all functional UI elements to ensure maximum legibility and a systematic, technical feel. **Be Vietnam Pro** is utilized for high-level display text and the Urdu tagline ("Har Alamat Ahem Hai") to provide a slightly more contemporary, geometric flair that mimics the structure of modern Urdu calligraphy scripts.

- Use **display-urdu** for splash screens and section welcomes.
- Use **label-caps** for sector identifiers (e.g., "SECTOR G-11") and timestamp metadata.
- All body text should prioritize the `body-lg` for readability on mobile devices under various lighting conditions.

## Layout & Spacing
This is a **Mobile-First** design system optimized for Android. It uses a **Fluid Grid** model with a specific focus on vertical stacking.

- **Margins:** A standard 20px horizontal margin is maintained for all screen edges to ensure touch targets don't feel cramped.
- **Vertical Rhythm:** Elements follow an 8px (2-unit) increment rule. Related items (label + input) use 8px spacing; unrelated sections use 24px.
- **Bottom Navigation:** A persistent 56px height bottom bar provides primary navigation, ensuring easy one-handed use while traveling through the city.

## Elevation & Depth
Depth is communicated through **Tonal Layers** and **Soft Ambient Shadows**. 

- **Level 0 (Background):** The warm cream (#EDE8DC) acts as the foundation.
- **Level 1 (Cards):** Off-white surfaces (#F7F4EC) with a 4px blur, 2px Y-offset shadow at 5% opacity. This creates a "sheet of paper" effect.
- **Level 2 (Active Elements/Modals):** Increased shadow depth (12px blur, 6px Y-offset at 8% opacity) to pull urgent AI alerts or symptom reporting forms to the foreground.
- **Outlines:** Use a subtle 1px stroke (#1B3A2E at 10% opacity) on cards to maintain structural integrity on high-brightness screens.

## Shapes
The shape language is "Approachable-Structured." Corner radii are generous to evoke a sense of safety and modern care.

- **Cards/Inputs:** 16px (`rounded-xl`) corner radius is the standard for all main containers and symptom log inputs.
- **Buttons:** 12px (`rounded-lg`) corner radius for action buttons to provide a distinct look from the softer cards.
- **Badges:** Fully pill-shaped for risk indicators and sector tags.

## Components

### Buttons
- **Primary (Solid):** Deep Pine Green (#1B3A2E) background with Cream (#F7F4EC) text. High contrast for critical actions like "Report Symptoms."
- **Secondary (Outlined):** 1.5px stroke of Deep Pine Green, transparent background. Used for "View Map" or "Learn More."

### Input Fields
- Background: Off-white (#F7F4EC).
- Border: 1px subtle stroke, changing to 2px Deep Pine Green on focus.
- Placeholder text: #1B3A2E at 40% opacity.

### Risk Badges
- **Low:** Soft Green (#4C8C6B) background with White text.
- **Medium:** Amber (#D99B33) background with White text.
- **High:** Deep Maroon (#A0392E) background with White text.
- *Styling:* All-caps `label-caps` typography, pill-shaped.

### Cards
- Standard cards use the 16px radius.
- AI Early Warning cards should feature a 4px left-border accent in Muted Gold (#C9A227) to distinguish "Pattern Insights" from regular data.

### Bottom Navigation
- Background: Deep Pine Green (#1B3A2E).
- Icons/Text: Muted Gold (#C9A227) for active states; Cream (#EDE8DC) at 60% opacity for inactive states.
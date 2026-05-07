# Goal

Recreate an exact replica of the PRECIS Manufacturing website (`https://precision-chat-order.preview.emergentagent.com/`) based on visual analysis.

## User Review Required

> [!IMPORTANT]
> The implementation will use pure HTML, Vanilla CSS, and JavaScript (no frameworks or Tailwind) as per the design guidelines. This approach gives us maximum control over the "wow" factor, smooth animations, and exact styling. Please review this architectural choice. If you prefer using a framework like React/Vite, please let me know.

## Open Questions

None at the moment.

## Proposed Changes

We will build a responsive, single-page (or multi-page if needed, but starting with the main landing page structure) static website.

### Root Directory

#### [NEW] `index.html`
- The main HTML file containing the structure: Header, Hero Section (with the terminal demo), Features Grid, Products showcase, and Footer.

#### [NEW] `styles.css`
- A comprehensive Vanilla CSS file implementing the design system:
  - Global variables: `#030303` (Background), `#f97316` (Orange Accent), `#3b82f6` (Blue Accent), fonts (Inter).
  - Modern styling: CSS grid/flexbox layouts, glassmorphism for cards, glow effects for the terminal, and micro-animations for interactions.

#### [NEW] `script.js`
- JavaScript to handle any interactive elements, such as the animated terminal typing effect in the hero section.

### Assets Directory

#### [NEW] `assets/images/`
- We will use placeholder images or generate specific images for the product categories (Bearings, Gears, CNC Parts, Fasteners, Shafts) using the `generate_image` tool to ensure a premium look without empty placeholders.

## Verification Plan

### Automated Tests
- Load `index.html` in the browser subagent to verify the layout, typography, and colors match the original exactly.

### Manual Verification
- The user can open `index.html` locally to experience the animations, layout, and overall premium feel.

---
name: Athereal Radiance
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f4'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#4f4448'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f0f1f1'
  outline: '#817478'
  outline-variant: '#d2c3c7'
  surface-tint: '#795465'
  primary: '#795465'
  on-primary: '#ffffff'
  primary-container: '#f8c8dc'
  on-primary-container: '#765162'
  inverse-primary: '#e9bacd'
  secondary: '#5c5d6e'
  on-secondary: '#ffffff'
  secondary-container: '#e1e1f5'
  on-secondary-container: '#626374'
  tertiary: '#8c4b55'
  on-tertiary: '#ffffff'
  tertiary-container: '#ffc7cd'
  on-tertiary-container: '#8a4853'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffd8e7'
  primary-fixed-dim: '#e9bacd'
  on-primary-fixed: '#2e1221'
  on-primary-fixed-variant: '#5f3c4d'
  secondary-fixed: '#e1e1f5'
  secondary-fixed-dim: '#c5c5d8'
  on-secondary-fixed: '#191b29'
  on-secondary-fixed-variant: '#444655'
  tertiary-fixed: '#ffd9dd'
  tertiary-fixed-dim: '#ffb2bc'
  on-tertiary-fixed: '#3a0915'
  on-tertiary-fixed-variant: '#70343e'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 64px
    fontWeight: '700'
    lineHeight: 72px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
    letterSpacing: 0.05em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  unit: 8px
  container-padding-mobile: 24px
  container-padding-desktop: 80px
  element-gap: 16px
  section-margin: 48px
---

## Brand & Style
The design system embodies a "Soft Luxury" aesthetic, blending the ethereal qualities of a magical celebration with the sophisticated restraint of high-end editorial design. It is specifically crafted for luxury digital greetings, targeting a feminine audience that values elegance, wonder, and premium craftsmanship.

The visual narrative is driven by **Glassmorphism**, utilizing layered translucency to create depth that feels light and airy rather than heavy or corporate. Every element should evoke an emotional response of delight and exclusivity, achieved through a combination of "frosted" surfaces, shimmering accents, and fluid motion. The interface acts as a stage for the sentiment, ensuring the UI never overpowers the personal message.

## Colors
The palette is a harmonic blend of delicate pastels and metallic accents.
- **Primary (Pastel Pink):** Used for soft background washes and primary brand moments.
- **Secondary (Lavender):** Employed for interactive states and subtle depth variations in glass layers.
- **Tertiary (Rose Gold):** Reserved for high-contrast text, borders, and sophisticated iconography.
- **Accent (Gold):** Used sparingly for "magical" elements like sparkles, glows, and premium call-to-actions.
- **Neutral (White):** The foundation for the "frosted" glass effect, appearing at varying opacities (10% to 70%).

Gradients should primarily be radial or 45-degree linear flows between Pastel Pink and Lavender, with Rose Gold used strictly for metallic strokes.

## Typography
Typography balances the timeless authority of a serif with the modern clarity of a geometric sans-serif. 
- **Playfair Display** (Headings): Should be treated as a design element. Use tight letter spacing for large display titles. In digital cards, use "Italic" styles for emphasis to enhance the "written invitation" feel.
- **Plus Jakarta Sans** (Body/Labels): Used for all functional text. While the request mentioned Poppins, Plus Jakarta Sans is utilized here to provide a more sophisticated, slightly wider stance that feels more "luxury boutique" and less "generic tech."
- **Hierarchical Contrast:** Always maintain a significant scale jump between headlines and body copy to preserve the editorial aesthetic.

## Layout & Spacing
The layout philosophy centers on **Centric Composition**. Content should feel like it is floating in a vast, ethereal space.
- **Grid:** Use a 12-column grid for desktop, but keep content centered within the middle 8 columns to maximize negative space.
- **Padding:** Use generous internal padding within glass containers (minimum 32px) to ensure the "frosted" edges are visible and clear of content.
- **Rhythm:** Utilize an 8px base unit. Vertical spacing should be expansive—err on the side of "too much" whitespace to maintain the feeling of luxury.

## Elevation & Depth
Depth is not communicated through traditional black shadows, but through **Color-Tinted Ambient Glows** and **Backdrop Blurs**.
- **Surface Layering:** Use `backdrop-filter: blur(20px)` on all card surfaces. The background color of these cards should be white at 40-60% opacity.
- **Shadows:** Instead of neutral shadows, use a soft Rose Gold or Lavender tint (#B76E79 at 10% opacity) with a high blur radius (40px+) to create a "lifting" effect.
- **Inner Glow:** Apply a 1px white inner border at 50% opacity to simulate the edge of a glass pane catching the light.

## Shapes
The shape language is unapologetically soft and organic.
- **Containers:** All cards and primary containers must use a 24px corner radius (`rounded-xl` in this system).
- **Interactive Elements:** Buttons and input fields should be fully pill-shaped to contrast against the softer cards.
- **Floating Motifs:** Hearts, butterflies, and sparkles should have varied scales and "float" at different Z-index layers, utilizing slight CSS animations (y-axis translation) to feel alive.

## Components
- **Luxury Greeting Cards:** The hero component. Large-format glass containers with a 1px Rose Gold gradient border. Use "Playfair Display" for the recipient's name.
- **Glowing Buttons:** Pill-shaped with a linear gradient (Lavender to Pink). Apply a "bloom" effect—a drop shadow that matches the button color to simulate an internal light source.
- **Floating Elements:** SVG butterflies and hearts with a 50% opacity and a subtle `blur(2px)` to give a sense of shallow depth-of-field.
- **Sparkle Accents:** Tiny, 4-pointed stars in Gold (#D4AF37) placed at the corners of high-priority elements or following the cursor.
- **Input Fields:** Minimalist glass fields with a bottom-only border in Rose Gold. Text should be centered for a formal invitation feel.
- **Envelopes (Digital):** A layered component using the "Tonal Layering" technique to simulate a physical opening experience, revealing the glass card inside.
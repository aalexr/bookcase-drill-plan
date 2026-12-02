---
name: Bookcase Drill Plan
description: Static, privacy-first planning UI for accurate 32 mm-system bookcase drilling and cut output.
colors:
  ink: "#17212a"
  paper: "#f8faf9"
  workbench-bg: "#e8edeb"
  line: "#c5d0ce"
  grid: "#dde5e3"
  muted-ink: "#566770"
  accent-ember: "#c9521a"
  warning-ember: "#8f3a0c"
  warning-paper: "#fbede0"
  dowel-blue: "#1d69ad"
  pin-green: "#3c7f5f"
  screw-violet: "#7546ab"
  hinge-teal: "#0f7f86"
  wood-face: "#ecdcbd"
  wood-edge: "#a6895a"
typography:
  display:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', arial, sans-serif"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.01em"
  headline:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', arial, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.03em"
  title:
    fontFamily: "'Barlow Condensed', 'Arial Narrow', arial, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.03em"
  body:
    fontFamily: "'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'IBM Plex Mono', ui-monospace, 'SFMono-Regular', menlo, monospace"
    fontSize: "12px"
    fontWeight: 500
    letterSpacing: "0.06em"
rounded:
  xs: "3px"
  sm: "4px"
  md: "6px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-default:
    backgroundColor: "{colors.workbench-bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "7px 12px"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "7px 12px"
  input-default:
    backgroundColor: "{colors.workbench-bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "6px 8px"
  sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "20px"
  warning-item:
    backgroundColor: "{colors.warning-paper}"
    textColor: "{colors.warning-ember}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
---

# Design System: Bookcase Drill Plan

## Overview

**Creative North Star: "The Measured Joinery Sheet"**

This interface is calm, technical, and dependable. It behaves like a workshop planning surface: concise labels, high-legibility tables, and direct visual coding for drilling operations. The aesthetic avoids flourish and keeps attention on dimensions, sequence, and execution confidence.

The visual language is intentionally utilitarian. Monospace labels and tabular numerals reinforce measurable trust, while condensed display headings provide clear section landmarks without ornamental styling. Contrast is carried by ink/paper surfaces, construction lines, and a single action accent.

**Key Characteristics:**
- restrained, workshop-grade palette with role-specific signal colors
- flat structural depth using borders, grids, and tonal separation
- metric-forward typography and spacing that privilege scanability over decoration

## Colors

The palette is role-driven: neutral drafting surfaces with explicit function colors for hardware, warnings, and action.

### Primary
- **Action Ember** (`#c9521a`): primary interaction emphasis, focus outlines, and hover action reinforcement.

### Secondary
- **Dowel Blue** (`#1d69ad`): drilling/diameter dimension signaling in drawings and metric annotations.
- **Pin Green** (`#3c7f5f`): positive status and shelf-pin semantic coding.
- **Screw Violet** (`#7546ab`): screw- and confirmat-related marks in drawings/tables.
- **Hinge Teal** (`#0f7f86`): door and hinge semantics.

### Neutral
- **Workshop Ink** (`#17212a`): primary text, key controls, high-priority contrast.
- **Plan Paper** (`#f8faf9`): sheet surfaces and content panels.
- **Workbench Field** (`#e8edeb`): app background and low-emphasis control backgrounds.
- **Rule Line** (`#c5d0ce`) and **Grid Line** (`#dde5e3`): structural separators and tabular rhythm.
- **Muted Annotation** (`#566770`): supporting metadata, helper text, and non-primary labels.
- **Timber Face** (`#ecdcbd`) and **Timber Edge** (`#a6895a`): material representation in drawings.
- **Warning Paper** (`#fbede0`) and **Warning Ember** (`#8f3a0c`): caution surfaces for planning risk.

**The Signal-By-Meaning Rule.** Functional colors map to real build semantics (pins, dowels, screws, hinges, warnings) and are not reused as decorative accents.

## Typography

**Display Font:** Barlow Condensed (fallback: Arial Narrow, Arial, sans-serif)  
**Body Font:** IBM Plex Sans (fallback: system UI stack)  
**Label/Mono Font:** IBM Plex Mono (fallback: ui-monospace stack)

**Character:** Condensed uppercase headings provide workshop-sheet hierarchy, while sans + mono pairing keeps long-form guidance readable and numeric fields precise.

### Hierarchy
- **Display** (700, `clamp(34px, 5vw, 52px)`, 1.0): product title and page-level identity.
- **Headline** (600, `26px`, 1.1): major sheet sections.
- **Title** (600, `22px`, 1.1): panel-level section titles.
- **Body** (400, `15px`, 1.55): explanatory copy and general UI text (typically constrained to ~68–75ch).
- **Label** (500, `12px`, `0.06em`–`0.09em`, uppercase): metadata rows, table headers, and compact control labels.

**The Numeric Trust Rule.** Measurements and counts are rendered with mono/tabular forms wherever comparison speed matters.

## Layout

The core layout is a two-column workbench (`290px` controls + fluid content) that collapses to one column on narrower viewports (`<=920px`). The settings panel is sticky in desktop contexts and becomes static on mobile for predictable scrolling. Content is organized as stacked sheets with consistent internal spacing and table wrappers for horizontal overflow safety.

Spacing follows a practical rhythm (`4/8/12/16/24px` steps), with larger sheet padding (`20px`) for print-like readability. Responsive behavior prioritizes preserving measurements and diagram legibility over aggressive compaction.

**The Sheet Rhythm Rule.** Every major output block should read as a discrete sheet: bounded surface, clear heading row, then drawing/table content.

## Elevation & Depth

Depth is flat-structural. The system uses borders, line hierarchy, and tonal surface shifts rather than drop shadows. This keeps printed and on-screen fidelity aligned and avoids visual noise that can obscure measurement tasks.

### Named Rules
**The Flat-By-Default Rule.** No decorative shadows; depth is conveyed through contrast between workbench field, sheet paper, and structural lines.

## Shapes

Form language is compact and functional, with small-radius corners (`3px`, `4px`, `6px`) used to group controls and sheets without softening precision cues. Dashed motifs appear only where semantics demand them (bores, grooves, hidden/other-face guidance), not as generic decoration.

## Components

Component behavior is precise, utilitarian, and workshop-trustworthy.

### Buttons
- **Shape:** compact rectangle with slight radius (`4px`).
- **Default:** workbench background + ink text (`#e8edeb` / `#17212a`), structural border.
- **Primary:** ink surface + paper text (`#17212a` / `#f8faf9`) for print/export intent.
- **Hover / Focus:** hover switches border or fill toward Action Ember (`#c9521a`); focus uses explicit `2px` accent outline.

### Inputs / Fields
- **Style:** mono-forward numeric inputs with right alignment, low-contrast field fill, and line borders.
- **Focus:** strong visible focus ring in Action Ember to preserve keyboard traceability.
- **Error / Disabled:** no separate error component style is currently defined; warning treatment exists at block/list level.

### Cards / Containers
- **Corner Style:** small/medium radii (`4px`/`6px`) for sheets and control groups.
- **Background:** paper on workbench with line separators.
- **Shadow Strategy:** none; uses flat-structural depth.
- **Internal Padding:** consistent medium-large spacing (`16px`–`20px`) for scanability.

### Navigation
- **Language switch:** segmented mono toggle with pressed-state inversion (ink fill, paper text), minimal chrome, and clear current-state affordance.

### Signature Component
- **Panel Sheet:** print-aware section composition combining metadata, drawing, and hole table with semantic color-coding and no ornamental framing.

## Do's and Don'ts

### Do:
- **Do** keep measurement-critical interfaces mono/tabular where comparison speed matters.
- **Do** use functional signal colors only for their domain semantics (dowel/pin/screw/hinge/warning).
- **Do** preserve flat structural depth with explicit borders and tonal separation.

### Don't:
- **Don't** introduce glossy, playful, or decorative treatments that compete with measurement tasks.
- **Don't** replace clear structural separators with subtle effects that reduce print or screen legibility.
- **Don't** use functional drilling colors as generic branding accents.

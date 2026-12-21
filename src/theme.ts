// Design tokens. Every colour and font in the app comes from here.
export const color = {
  paper: '#F5F2EA',     // page: warm bone, readable in bright daylight
  surface: '#FCFBF7',   // raised panels and inputs
  ink: '#141F18',       // text: near-black peat green
  muted: '#5B645C',     // secondary text (5.7:1 on paper)
  line: '#DEDACC',      // hairlines and borders
  moss: '#2C4A33',      // primary action
  mossDeep: '#1B3022',  // pressed primary
  night: '#0F1912',     // dark sections, footer
  nightLine: 'rgba(245,242,234,0.16)',
  visited: '#4E8B43',   // squares and progress you have done
  visitedSoft: '#E1EAD6',
  gorse: '#B98A2E',     // accent (decorative rules, on dark)
  gorseLight: '#E6C98A', // accent text on dark
  gorseText: '#80601E', // accent text on paper (5.1:1)
  gorseSoft: '#F0E4C2',
  danger: '#A33A2C',
  onMoss: '#FCFBF7',
  onDarkMuted: 'rgba(252,251,247,0.72)',
} as const;

export const font = {
  displayLight: 'Fraunces_300Light',
  display: 'Fraunces_400Regular',
  displayItalic: 'Fraunces_300Light_Italic',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodyStrong: 'Inter_600SemiBold',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 40, huge: 72 } as const;
export const radius = { sm: 2, md: 4, pill: 999 } as const;

export const type = {
  title: { fontFamily: font.displayLight, fontSize: 34, lineHeight: 40, color: color.ink },
  heading: { fontFamily: font.display, fontSize: 28, lineHeight: 34, color: color.ink },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 26, color: color.ink },
  label: { fontFamily: font.bodyMedium, fontSize: 14, lineHeight: 20, color: color.muted },
  small: { fontFamily: font.body, fontSize: 13, lineHeight: 19, color: color.muted },
  // Small spaced capitals that introduce a section.
  eyebrow: { fontFamily: font.bodyStrong, fontSize: 11, lineHeight: 16, letterSpacing: 2.2, textTransform: 'uppercase', color: color.gorseText },
} as const;

// Content column width used by every page so edges line up.
export const COLUMN = 1120;

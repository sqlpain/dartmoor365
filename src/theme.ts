// Design tokens. Every colour and font in the app comes from here.
export const color = {
  paper: '#F3EFE4',     // page: parchment, readable in bright daylight
  surface: '#FBF9F3',   // raised panels and inputs
  ink: '#1E2A21',       // text: deep peat green, not black
  muted: '#566358',     // secondary text (6.2:1 on paper)
  line: '#D9D2BF',      // hairlines and borders
  moss: '#35603A',      // primary action
  mossDeep: '#27472B',  // pressed primary
  visited: '#4E8B43',   // squares and progress you have done
  visitedSoft: '#DCE8D2',
  gorse: '#B97C12',     // bonus squares
  gorseSoft: '#F0E2BA',
  danger: '#A33A2C',
  onMoss: '#FBF9F3',
} as const;

export const font = {
  display: 'Fraunces_600SemiBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodyStrong: 'Inter_600SemiBold',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 40 } as const;
export const radius = { sm: 8, md: 12, pill: 999 } as const;

export const type = {
  title: { fontFamily: font.display, fontSize: 30, lineHeight: 36, color: color.ink },
  heading: { fontFamily: font.display, fontSize: 22, lineHeight: 28, color: color.ink },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 25, color: color.ink },
  label: { fontFamily: font.bodyMedium, fontSize: 14, lineHeight: 20, color: color.muted },
  small: { fontFamily: font.body, fontSize: 13, lineHeight: 18, color: color.muted },
} as const;

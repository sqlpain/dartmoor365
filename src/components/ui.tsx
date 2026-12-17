import { ActivityIndicator, Pressable, View, StyleSheet, Text, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { color, font, radius, space } from '@/theme';

type Variant = 'primary' | 'secondary' | 'quiet' | 'danger';

export function Button({
  title, variant = 'primary', busy, style, ...rest
}: PressableProps & { title: string; variant?: Variant; busy?: boolean; style?: StyleProp<ViewStyle> }) {
  const off = rest.disabled || busy;
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      disabled={off}
      style={({ pressed, focused }: any) => [
        b.base, b[variant],
        pressed && b[`${variant}Pressed` as const],
        focused && b.focus,
        off && { opacity: 0.45 },
        style,
      ]}
    >
      {busy ? <ActivityIndicator color={variant === 'primary' ? color.onMoss : color.moss} /> : (
        <Text style={[b.text, variant === 'primary' && { color: color.onMoss }, variant === 'danger' && { color: color.danger }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const b = StyleSheet.create({
  base: { minHeight: 48, paddingHorizontal: space.xl, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  primary: { backgroundColor: color.moss },
  primaryPressed: { backgroundColor: color.mossDeep },
  secondary: { backgroundColor: color.surface, borderColor: color.line },
  secondaryPressed: { backgroundColor: color.visitedSoft },
  quiet: { backgroundColor: 'transparent', paddingHorizontal: space.md },
  quietPressed: { backgroundColor: color.visitedSoft },
  danger: { backgroundColor: 'transparent', borderColor: color.line },
  dangerPressed: { backgroundColor: '#F4DDD8' },
  focus: { borderColor: color.ink, borderWidth: 2 },
  text: { fontFamily: font.bodyStrong, fontSize: 16, color: color.moss },
});

export function ProgressBar({ done, total, compact }: { done: number; total: number; compact?: boolean }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <>
      <Text style={{ fontFamily: font.bodyStrong, fontSize: compact ? 15 : 18, color: color.ink }}>
        {done} <Text style={{ fontFamily: font.body, color: color.muted }}>of {total} squares</Text>
      </Text>
      <View style={p.track}>
        <View style={[p.fill, { width: `${pct}%` }]} />
      </View>
    </>
  );
}
const p = StyleSheet.create({
  track: { height: 8, backgroundColor: color.line, borderRadius: radius.pill, overflow: 'hidden', marginTop: space.xs },
  fill: { height: 8, backgroundColor: color.visited, borderRadius: radius.pill },
});

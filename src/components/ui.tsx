import { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View, type PressableProps, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { color, font, radius, space, type } from '@/theme';

type Variant = 'primary' | 'secondary' | 'quiet' | 'danger' | 'light' | 'ghostLight';

export function Button({
  title, variant = 'primary', busy, style, ...rest
}: PressableProps & { title: string; variant?: Variant; busy?: boolean; style?: StyleProp<ViewStyle> }) {
  const off = rest.disabled || busy;
  const dark = variant === 'primary';
  const onDark = variant === 'light' || variant === 'ghostLight';
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      disabled={off}
      style={({ pressed, focused, hovered }: any) => [
        b.base, b[variant],
        hovered && b[`${variant}Hover` as const],
        pressed && b[`${variant}Pressed` as const],
        focused && (onDark ? b.focusLight : b.focus),
        off && { opacity: 0.45 },
        style,
      ]}
    >
      {busy ? <ActivityIndicator color={dark ? color.onMoss : color.moss} /> : (
        <Text style={[
          b.text,
          dark && { color: color.onMoss },
          variant === 'light' && { color: color.night },
          variant === 'ghostLight' && { color: color.onMoss },
          variant === 'danger' && { color: color.danger },
        ]}>{title}</Text>
      )}
    </Pressable>
  );
}

const b = StyleSheet.create({
  base: { minHeight: 50, paddingHorizontal: space.xl + 4, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  primary: { backgroundColor: color.moss },
  primaryHover: { backgroundColor: '#23402A' },
  primaryPressed: { backgroundColor: color.mossDeep },
  secondary: { backgroundColor: 'transparent', borderColor: color.ink },
  secondaryHover: { backgroundColor: color.surface },
  secondaryPressed: { backgroundColor: color.visitedSoft },
  quiet: { backgroundColor: 'transparent', paddingHorizontal: space.md },
  quietHover: { backgroundColor: 'rgba(20,31,24,0.05)' },
  quietPressed: { backgroundColor: color.visitedSoft },
  danger: { backgroundColor: 'transparent', borderColor: color.line },
  dangerHover: { backgroundColor: '#F8E9E5' },
  dangerPressed: { backgroundColor: '#F4DDD8' },
  light: { backgroundColor: color.paper },
  lightHover: { backgroundColor: '#FFFFFF' },
  lightPressed: { backgroundColor: color.gorseSoft },
  ghostLight: { backgroundColor: 'transparent', borderColor: 'rgba(252,251,247,0.55)' },
  ghostLightHover: { backgroundColor: 'rgba(252,251,247,0.12)' },
  ghostLightPressed: { backgroundColor: 'rgba(252,251,247,0.2)' },
  focus: { borderColor: color.ink, borderWidth: 2 },
  focusLight: { borderColor: color.onMoss, borderWidth: 2 },
  text: { fontFamily: font.bodyStrong, fontSize: 14, letterSpacing: 0.6, color: color.ink },
});

export function Eyebrow({ children, onDark, style }: { children: React.ReactNode; onDark?: boolean; style?: StyleProp<any> }) {
  return <Text style={[type.eyebrow, onDark && { color: color.gorseLight }, style]}>{children}</Text>;
}

// Short gold rule that sits above a heading.
export function Rule({ onDark }: { onDark?: boolean }) {
  return <View style={{ width: 36, height: 2, backgroundColor: color.gorse, opacity: onDark ? 1 : 0.9 }} />;
}

export function Field({ label, style, ...rest }: TextInputProps & { label: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: space.xs }}>
      <Text style={[type.eyebrow, { color: color.muted }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#8C938C"
        {...rest}
        onFocus={(e) => { setFocus(true); rest.onFocus?.(e); }}
        onBlur={(e) => { setFocus(false); rest.onBlur?.(e); }}
        style={[f.in, focus && f.focus, style, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
      />
    </View>
  );
}
const f = StyleSheet.create({
  in: { borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, paddingHorizontal: space.lg, minHeight: 52, fontFamily: font.body, fontSize: 16, color: color.ink, backgroundColor: color.surface },
  focus: { borderColor: color.moss, borderWidth: 2 },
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
  track: { height: 3, backgroundColor: color.line, borderRadius: radius.pill, overflow: 'hidden', marginTop: space.sm },
  fill: { height: 3, backgroundColor: color.visited, borderRadius: radius.pill },
});

// Dark-to-clear overlay for text on photographs. A real gradient on web, stacked layers on native.
export function Scrim({ children, style }: { children?: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  if (Platform.OS === 'web') {
    const bg = 'linear-gradient(180deg, rgba(10,16,12,0.55) 0%, rgba(10,16,12,0.18) 28%, rgba(10,16,12,0.42) 55%, rgba(10,16,12,0.86) 100%)';
    return <View style={[StyleSheet.absoluteFill, { backgroundImage: bg } as object, style]}>{children}</View>;
  }
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,16,12,0.42)' }, style]}>{children}</View>
  );
}

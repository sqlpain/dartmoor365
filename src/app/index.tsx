import { Link, router } from 'expo-router';
import { Image, ImageBackground, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Credit } from '@/components/credit';
import { StoreBadges } from '@/components/store-badges';
import { Button, Eyebrow, Rule, Scrim } from '@/components/ui';
import { PHOTOS, type Photo } from '@/data/photos';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { COLUMN, color, font, space, type } from '@/theme';

async function openSquare(label: string) {
  const { data } = await supabase.from('squares').select('number').eq('label', label).single();
  router.push(data ? `/square/${data.number}` : '/map');
}

const hero = PHOTOS.ian_tor_valley;
const moor = [PHOTOS.ian_tor_hawthorn, PHOTOS.ian_tor_spring];
const [lead, ...rest] = [PHOTOS.wistmans_wood, PHOTOS.grimspound, PHOTOS.postbridge];

const STEPS = [
  ['01', 'Explore', 'See every square on one map, and read a short, original account of what each corner of the moor holds.'],
  ['02', 'Record', 'Mark the squares you have walked and watch the grid fill in across the year.'],
  ['03', 'Share', 'Add your photographs to a square, public for other walkers or private for you alone.'],
] as const;

function Place({ p, big }: { p: Photo; big?: boolean }) {
  return (
    <View style={{ gap: space.md }}>
      <Pressable accessibilityRole="link" accessibilityLabel={`${p.place}, square ${p.square}`} onPress={() => p.square && openSquare(p.square)}>
        <Image source={{ uri: p.url }} style={[s.placeImg, { aspectRatio: big ? 4 / 3.1 : 3 / 2 }]} />
      </Pressable>
      <View style={{ gap: space.xs }}>
        <Eyebrow>Square {p.square}</Eyebrow>
        <Text style={[s.placeTitle, big && { fontSize: 32, lineHeight: 38 }]}>{p.place}</Text>
        <Text style={[type.body, { color: color.muted, maxWidth: 460 }]}>{p.caption}</Text>
        <Credit photo={p} />
      </View>
    </View>
  );
}

export default function Landing() {
  const { session } = useSession();
  const { width, height } = useWindowDimensions();
  const wide = width >= 900;
  const narrow = width < 560;
  const h1 = narrow ? 46 : wide ? 88 : 64;

  return (
    <ScrollView contentContainerStyle={s.page}>
      <ImageBackground
        source={{ uri: hero.url }}
        style={[s.hero, { minHeight: Math.max(560, Math.min(height * 0.92, 860)) }]}
        accessibilityLabel={hero.caption}
      >
        <Scrim />
        <View style={s.heroBody}>
          <View style={s.col}>
            <Eyebrow onDark>A companion to the book by John Hayward</Eyebrow>
            <Text style={[s.h1, { fontSize: h1, lineHeight: h1 * 1.02 }]} accessibilityRole="header">
              Dartmoor,{'\n'}
              <Text style={s.h1i}>one square mile</Text>{'\n'}
              at a time.
            </Text>
            <Text style={[s.lede, narrow && { fontSize: 17, lineHeight: 26 }]}>
              Explore every square, tick off the ones you have walked, and share your photographs.
            </Text>
            <View style={s.actions}>
              <Link href="/map" asChild><Button title="Explore the map" variant="light" /></Link>
              {session
                ? <Link href="/profile" asChild><Button title="Your progress" variant="ghostLight" /></Link>
                : <Link href="/login" asChild><Button title="Sign in" variant="ghostLight" /></Link>}
            </View>
          </View>
          <View style={s.col}>
            <View style={s.stats}>
              {[['365', 'squares'], ['1 mile', 'each side'], ['One', 'year of walking']].map(([n, l]) => (
                <View key={l} style={s.stat}>
                  <Text style={s.statN}>{n}</Text>
                  <Text style={s.statL}>{l}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ImageBackground>
      <View style={[s.col, { alignItems: 'flex-end', paddingTop: space.sm }]}><Credit photo={hero} /></View>

      <View style={[s.col, s.section]}>
        <Text style={[s.statement, wide && { fontSize: 36, lineHeight: 50 }]}>
          Most visitors see Dartmoor from the road. This site is for the squares in between: the{' '}
          <Text style={s.h1i}>hidden valleys, lonely tors and ancient stones</Text> that fill a year of walking.
        </Text>
      </View>

      <View style={[s.col, s.steps, wide && { flexDirection: 'row' }]}>
        {STEPS.map(([n, t, d]) => (
          <View key={n} style={[s.step, wide && { flex: 1 }]}>
            <Text style={s.stepN}>{n}</Text>
            <Text style={s.stepT}>{t}</Text>
            <Text style={[type.body, { color: color.muted }]}>{d}</Text>
          </View>
        ))}
      </View>

      <View style={[s.col, s.section]}>
        <Rule />
        <Text style={s.h2} accessibilityRole="header">Places worth the walk</Text>
        <View style={[s.places, wide && { flexDirection: 'row', alignItems: 'flex-start' }]}>
          <View style={wide ? { flex: 1.5 } : undefined}><Place p={lead} big /></View>
          <View style={[{ gap: space.xl }, wide ? { flex: 1 } : undefined]}>
            {rest.map((p) => <Place key={p.id} p={p} />)}
          </View>
        </View>
      </View>

      <View style={s.dark}>
        <View style={[s.col, { gap: space.xl }]}>
          <View style={{ gap: space.md }}>
            <Rule onDark />
            <Text style={[s.h2, { color: color.onMoss }]} accessibilityRole="header">On the moor</Text>
          </View>
          <View style={[s.moor, wide && { flexDirection: 'row' }]}>
            {moor.map((p) => (
              <View key={p.id} style={[{ gap: space.sm }, wide && { flex: 1 }]}>
                <Image source={{ uri: p.url }} style={s.moorImg} accessibilityLabel={p.place} />
                <Text style={[type.body, { color: color.onMoss, fontFamily: font.display }]}>{p.place}</Text>
                <Credit photo={p} onDark />
              </View>
            ))}
          </View>
        </View>
      </View>

      {Platform.OS === 'web' && (
        <View style={[s.col, { paddingTop: space.huge }]}>
          <View style={[s.appRow, s.appPanel, wide && { flexDirection: 'row', alignItems: 'center', gap: space.huge }]}>
            <View style={[{ gap: space.lg }, wide && { flex: 1.3 }]}>
              <Rule onDark />
              <Eyebrow onDark>Companion app</Eyebrow>
              <Text style={[s.h2, { color: color.onMoss }]} accessibilityRole="header">Take the moor with you</Text>
              <Text style={[s.prose, { color: color.onDarkMuted }]}>
                The Dartmoor 365 app for iPhone and Android puts the same map, summaries and your progress in your pocket.
                Tap the locate button to see which square you are standing in, and add photographs on the spot.
              </Text>
              <StoreBadges />
            </View>
            <View style={[s.phone, !wide && { alignSelf: 'flex-start' }]} accessibilityElementsHidden>
              <Text style={s.phoneMark}>DARTMOOR <Text style={{ color: color.gorse }}>365</Text></Text>
              <View style={s.phoneGrid}>
                {Array.from({ length: 35 }, (_, i) => (
                  <View key={i} style={[s.phoneCell, [2, 3, 9, 10, 16, 22, 23, 29].includes(i) && { backgroundColor: color.visited }, i === 17 && { backgroundColor: '#2563EB' }]} />
                ))}
              </View>
              <Text style={s.phoneCap}>You are in square J17</Text>
            </View>
          </View>
        </View>
      )}

      <View style={[s.col, s.section, wide && { flexDirection: 'row', gap: space.huge }]}>
        <View style={[{ gap: space.md }, wide && { flex: 1 }]}>
          <Rule />
          <Text style={s.h2} accessibilityRole="header">About this site</Text>
        </View>
        <View style={[{ gap: space.lg }, wide && { flex: 2 }]}>
          <Text style={s.prose}>
            Dartmoor 365 is a book by John Hayward that treats the moor as a grid of one-mile squares, so that a year of
            walking can take in all of it, a square for each day. It sends you to corners of Dartmoor that most visitors never reach.
          </Text>
          <Text style={s.prose}>
            This site is an unofficial companion for people using the book. It shows where each square sits on the map,
            gives a short summary of what to look for there, written independently of the book, and lets you keep your own
            record: mark squares as visited and add photos, public or just for you.
          </Text>
          <Text style={s.prose}>
            The book has the routes, the history and the stories, so keep it in your bag. This is the place to follow your progress and see
            what other walkers found.
          </Text>
        </View>
      </View>

      <View style={s.dark}>
        <View style={[s.col, s.footer, wide && { flexDirection: 'row', justifyContent: 'space-between' }]}>
          <View style={{ gap: space.sm }}>
            <Text style={s.fMark}>DARTMOOR <Text style={{ color: color.gorse }}>365</Text></Text>
            <Text style={[type.small, { color: color.onDarkMuted, maxWidth: 420 }]}>
              An unofficial companion to Dartmoor 365 by John Hayward. Map data © Mapbox and OpenStreetMap contributors. Photographs credited beside each image.
            </Text>
          </View>
          <View style={[s.fLinks]}>
            <Link href="/map" style={s.fLink}>Map</Link>
            <Link href={session ? '/profile' : '/login'} style={s.fLink}>{session ? 'Profile' : 'Sign in'}</Link>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { backgroundColor: color.paper },
  col: { width: '100%', maxWidth: COLUMN, alignSelf: 'center', paddingHorizontal: space.lg },
  hero: { width: '100%', backgroundColor: color.night, justifyContent: 'flex-end' },
  heroBody: { paddingTop: 120, paddingBottom: space.xl, gap: space.xxl },
  h1: { fontFamily: font.displayLight, color: color.onMoss, letterSpacing: -1.2, marginTop: space.md },
  h1i: { fontFamily: font.displayItalic },
  lede: { fontFamily: font.body, fontSize: 19, lineHeight: 30, color: 'rgba(252,251,247,0.9)', maxWidth: 480, marginTop: space.lg },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.xl },
  stats: { flexDirection: 'row', gap: space.xxl, paddingTop: space.lg, borderTopWidth: 1, borderTopColor: color.nightLine },
  stat: { gap: 2 },
  statN: { fontFamily: font.displayLight, fontSize: 30, color: color.onMoss },
  statL: { ...type.eyebrow, color: color.onDarkMuted, letterSpacing: 1.8 },
  section: { paddingTop: space.huge, gap: space.xl },
  statement: { fontFamily: font.displayLight, fontSize: 26, lineHeight: 38, color: color.ink, maxWidth: 900, letterSpacing: -0.3 },
  steps: { marginTop: space.xxl, gap: space.xl, paddingTop: space.xl },
  step: { gap: space.sm, paddingTop: space.lg, borderTopWidth: 1, borderTopColor: color.ink },
  stepN: { ...type.eyebrow },
  stepT: { fontFamily: font.display, fontSize: 26, color: color.ink },
  h2: { fontFamily: font.displayLight, fontSize: 40, lineHeight: 46, letterSpacing: -0.6, color: color.ink },
  places: { gap: space.xl, marginTop: space.sm },
  placeImg: { width: '100%', backgroundColor: color.line, borderRadius: 2 },
  placeTitle: { fontFamily: font.display, fontSize: 24, lineHeight: 30, color: color.ink },
  dark: { backgroundColor: color.night, marginTop: space.huge, paddingVertical: space.huge },
  moor: { gap: space.xl },
  appRow: { gap: space.xxl },
  appPanel: { backgroundColor: color.night, borderRadius: 4, padding: space.xl, paddingVertical: space.xxl },
  phone: { width: 240, padding: space.lg, gap: space.md, borderRadius: 28, borderWidth: 1, borderColor: color.nightLine, backgroundColor: '#16241A' },
  phoneMark: { fontFamily: font.display, fontSize: 12, letterSpacing: 2.6, color: color.onMoss },
  phoneGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  phoneCell: { width: 38, height: 38, borderRadius: 2, backgroundColor: 'rgba(252,251,247,0.1)' },
  phoneCap: { fontFamily: font.bodyMedium, fontSize: 12, color: color.onDarkMuted },
  moorImg: { width: '100%', aspectRatio: 3 / 2, backgroundColor: '#1d2a21', borderRadius: 2 },
  prose: { fontFamily: font.body, fontSize: 18, lineHeight: 30, color: color.ink, maxWidth: 640 },
  footer: { gap: space.xl, paddingVertical: 0 },
  fMark: { fontFamily: font.display, fontSize: 18, letterSpacing: 3.4, color: color.onMoss },
  fLinks: { flexDirection: 'row', gap: space.xl },
  fLink: { ...type.eyebrow, color: color.onMoss },
});

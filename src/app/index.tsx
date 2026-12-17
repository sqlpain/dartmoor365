import { Link, router } from 'expo-router';
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Credit } from '@/components/credit';
import { Button } from '@/components/ui';
import { PHOTOS } from '@/data/photos';
import { useSession } from '@/lib/session';
import { supabase } from '@/lib/supabase';
import { color, font, radius, space, type } from '@/theme';

async function openSquare(label: string) {
  const { data } = await supabase.from('squares').select('number').eq('label', label).single();
  router.push(data ? `/square/${data.number}` : '/map');
}

const hero = PHOTOS.ian_tor_valley;
const moor = [PHOTOS.ian_tor_hawthorn, PHOTOS.ian_tor_spring];
const places = [PHOTOS.grimspound, PHOTOS.postbridge, PHOTOS.bowermans_nose];

export default function Landing() {
  const { session } = useSession();
  return (
    <ScrollView contentContainerStyle={s.page}>
      <ImageBackground source={{ uri: hero.url }} style={s.hero} accessibilityLabel={hero.caption}>
        <View style={s.scrim}>
          <View style={s.inner}>
            <Text style={s.h1} accessibilityRole="header">Dartmoor, one square mile at a time</Text>
            <Text style={s.lede}>Explore every square, tick off the ones you have walked, and share your photos.</Text>
            <View style={s.actions}>
              <Link href="/map" asChild><Button title="Open the map" /></Link>
              {session
                ? <Link href="/profile" asChild><Button title="Profile" variant="secondary" /></Link>
                : <Link href="/login" asChild><Button title="Sign in" variant="secondary" /></Link>}
            </View>
            <Credit photo={hero} onDark />
          </View>
        </View>
      </ImageBackground>

      <View style={[s.inner, { marginTop: space.xl }]}>
        <Text style={type.heading} accessibilityRole="header">Places worth the walk</Text>
        <View style={s.cards}>
          {places.map((p) => (
            <View key={p.id} style={s.card}>
              <Pressable accessibilityRole="link" accessibilityLabel={`${p.place}, square ${p.square}`} onPress={() => p.square && openSquare(p.square)}>
                <Image source={{ uri: p.url }} style={s.cardImg} />
              </Pressable>
              <Text style={s.cardTitle}>{p.place}</Text>
              <Text style={type.label}>Square {p.square}</Text>
              <Text style={type.body}>{p.caption}</Text>
              <Credit photo={p} />
            </View>
          ))}
        </View>
      </View>

      <View style={[s.inner, { marginTop: space.xl }]}>
        <Text style={type.heading} accessibilityRole="header">On the moor</Text>
        <View style={s.cards}>
          {moor.map((p) => (
            <View key={p.id} style={s.card}>
              <Image source={{ uri: p.url }} style={s.cardImg} accessibilityLabel={p.place} />
              <Credit photo={p} />
            </View>
          ))}
        </View>
      </View>

      <View style={[s.inner, s.about]}>
        <Text style={type.heading} accessibilityRole="header">About this site</Text>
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
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { paddingBottom: space.xxl },
  hero: { width: '100%', minHeight: 440, backgroundColor: color.mossDeep },
  scrim: { flex: 1, backgroundColor: 'rgba(24,36,27,0.58)', justifyContent: 'flex-end', paddingVertical: space.xl },
  inner: { width: '100%', maxWidth: 960, alignSelf: 'center', paddingHorizontal: space.lg, gap: space.md },
  h1: { fontFamily: font.display, fontSize: 38, lineHeight: 44, color: color.onMoss, maxWidth: 620 },
  lede: { fontFamily: font.body, fontSize: 18, lineHeight: 27, color: color.onMoss, maxWidth: 520 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginVertical: space.sm },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: space.lg, marginTop: space.sm },
  card: { flexGrow: 1, flexBasis: 260, gap: space.sm },
  cardImg: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.md, backgroundColor: color.line },
  cardTitle: { fontFamily: font.display, fontSize: 20, color: color.ink, marginTop: space.xs },
  about: { marginTop: space.xxl, paddingTop: space.xl, borderTopWidth: 1, borderTopColor: color.line },
  prose: { ...type.body, fontSize: 17, lineHeight: 27, maxWidth: 640 },
});

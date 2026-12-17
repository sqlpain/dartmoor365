import { Linking, Text } from 'react-native';

import type { Photo } from '@/data/photos';
import { color, type } from '@/theme';

// Visible attribution for an openly licensed photo: artist, licence, and a link to the source page.
export function Credit({ photo, onDark }: { photo: Photo; onDark?: boolean }) {
  const c = onDark ? color.onMoss : color.muted;
  return (
    <Text style={[type.small, { color: c }]}>
      Photo: {photo.artist},{' '}
      <Text accessibilityRole="link" style={{ color: c, textDecorationLine: 'underline' }} onPress={() => Linking.openURL(photo.licenseUrl)}>
        {photo.license}
      </Text>
      {', '}
      <Text accessibilityRole="link" style={{ color: c, textDecorationLine: 'underline' }} onPress={() => Linking.openURL(photo.source)}>
        {photo.sourceLabel ?? 'Wikimedia Commons'}
      </Text>
    </Text>
  );
}

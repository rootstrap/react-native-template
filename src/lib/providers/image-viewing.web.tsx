import type React from 'react';
import { Image, Modal, Pressable, StyleSheet } from 'react-native';

type Props = {
  images: Array<{ uri: string }>;
  imageIndex: number;
  visible: boolean;
  onRequestClose: () => void;
};

// react-native-image-viewing ships no web files.
// ponytail: shows one image, no swipe or zoom; add paging if web needs galleries
export function ImageViewing({
  images,
  imageIndex,
  visible,
  onRequestClose,
}: Props): React.JSX.Element {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onRequestClose}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close"
        onPress={onRequestClose}
        style={styles.backdrop}
      >
        <Image
          source={images[imageIndex]}
          resizeMode="contain"
          style={styles.image}
        />
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'black' },
  image: { flex: 1 },
});

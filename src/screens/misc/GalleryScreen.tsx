import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Download, Share2, X } from 'lucide-react-native';

import { AppHeader } from '../../components/layout/AppHeader';
import { Typography } from '../../components/ui/Typography';
import { Colors } from '../../constants/colors';
import { RootStackParamList } from '../../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Gallery'>;

const { width } = Dimensions.get('window');
const COLUMN_SPACING = 16;
const IMAGE_WIDTH = (width - 48 - COLUMN_SPACING) / 2; // 24px padding on each side

// Dummy Gallery Data
const galleryImages = [
  { id: '1', url: 'https://via.placeholder.com/300x400/4F46E5/FFFFFF?text=Sports+Day', title: 'Sports Day 2023', height: 200 },
  { id: '2', url: 'https://via.placeholder.com/300x300/10B981/FFFFFF?text=Art+Class', title: 'Art Class', height: 150 },
  { id: '3', url: 'https://via.placeholder.com/300x200/F59E0B/FFFFFF?text=Field+Trip', title: 'Museum Trip', height: 100 },
  { id: '4', url: 'https://via.placeholder.com/300x350/EF4444/FFFFFF?text=Science+Fair', title: 'Science Fair', height: 175 },
  { id: '5', url: 'https://via.placeholder.com/300x250/3B82F6/FFFFFF?text=Annual+Day', title: 'Annual Day', height: 125 },
  { id: '6', url: 'https://via.placeholder.com/300x300/8B5CF6/FFFFFF?text=Picnic', title: 'School Picnic', height: 150 },
];

export default function GalleryScreen({ route }: Props) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Split images into two columns for masonry effect
  const col1 = galleryImages.filter((_, i) => i % 2 === 0);
  const col2 = galleryImages.filter((_, i) => i % 2 !== 0);

  const renderImageColumn = (colData: typeof galleryImages) => {
    return (
      <View style={styles.column}>
        {colData.map((img) => (
          <TouchableOpacity
            key={img.id}
            activeOpacity={0.8}
            onPress={() => setSelectedImage(img.url)}
            style={[styles.imageCard, { height: img.height }]}
          >
            <Image
              source={{ uri: img.url }}
              style={styles.image}
              resizeMode="cover"
            />
            <View style={styles.imageOverlay}>
              <Typography variant="label" weight="medium" color={Colors.white} numberOfLines={1}>
                {img.title}
              </Typography>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader title="Gallery" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.masonryGrid}>
          {renderImageColumn(col1)}
          {renderImageColumn(col2)}
        </View>
      </ScrollView>

      {/* Simple Fullscreen Lightbox Mock */}
      {selectedImage && (
        <View style={styles.lightbox}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedImage(null)}
          >
            <X size={32} color={Colors.white} />
          </TouchableOpacity>

          <Image
            source={{ uri: selectedImage }}
            style={styles.fullscreenImage}
            resizeMode="contain"
          />

          <View style={styles.lightboxActions}>
            <TouchableOpacity style={styles.actionBtn}>
              <Share2 size={24} color={Colors.white} />
              <Typography variant="caption" color={Colors.white} style={{ marginTop: 4 }}>Share</Typography>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn}>
              <Download size={24} color={Colors.white} />
              <Typography variant="caption" color={Colors.white} style={{ marginTop: 4 }}>Save</Typography>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  masonryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  column: {
    width: IMAGE_WIDTH,
  },
  imageCard: {
    width: '100%',
    marginBottom: COLUMN_SPACING,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.border,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 8,
    paddingTop: 24, // gradient effect usually
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  lightbox: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 101,
  },
  fullscreenImage: {
    width: '100%',
    height: '70%',
  },
  lightboxActions: {
    position: 'absolute',
    bottom: 40,
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-evenly',
  },
  actionBtn: {
    alignItems: 'center',
    padding: 16,
  }
});

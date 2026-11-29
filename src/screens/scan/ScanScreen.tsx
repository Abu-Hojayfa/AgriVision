import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  ScrollView,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { useColors } from '@/theme';
import { useT } from '@/i18n';
import { Icon, Icons } from '@/components/ui/Icon';
import { getModelStatus } from '@/model/inference';

const CROPS = ['Tomato', 'Potato', 'Rice', 'Wheat', 'Maize', 'Chilli', 'Other'];
const SCAN_PLACEHOLDER = require('../../../assets/images/scan-placeholder.png');

const TIPS = [
  { icon: 'image-filter-center-focus', text: 'Hold 15 cm from the leaf' },
  { icon: 'weather-sunny', text: 'Use natural lighting' },
  { icon: 'crop-free', text: 'Fill the frame with the leaf' },
];

export function ScanScreen() {
  const router = useRouter();
  const colors = useColors();
  const t = useT();
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const modelStatus = getModelStatus();

  async function pickFromCamera() {
    setNotice(null);
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setNotice('Camera permission was not given. You can still pick a photo from the gallery.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 1,
    });
    if (!result.canceled && result.assets[0]?.uri) setImageUri(result.assets[0].uri);
  }

  async function pickFromGallery() {
    setNotice(null);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setNotice('Gallery permission was not given. You can still take a photo with the camera.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });
    if (!result.canceled && result.assets[0]?.uri) setImageUri(result.assets[0].uri);
  }

  function startDiagnosis() {
    router.push({
      pathname: '/diagnosis/progress',
      params: { imageUri: imageUri ?? '', crop: selectedCrop },
    } as any);
  }

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.paper }]} edges={['top', 'bottom']}>
      {/* ── Top Bar ─────────────────────── */}
      <View style={[styles.topBar, { borderBottomColor: colors.rule }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.cancelBtn}>
          <Text style={[styles.cancelText, { color: colors.accent }]}>{t('scan.cancel')}</Text>
        </Pressable>
        <Text style={[styles.topTitle, { color: colors.ink }]}>{t('scan.title')}</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Viewfinder ──────────────────── */}
        <View style={[styles.viewfinder, { backgroundColor: colors.paperDeep, borderColor: colors.accent + '40' }]}>
          {/* Corner accents */}
          <View style={[styles.cornerTL, { borderColor: colors.accent }]} />
          <View style={[styles.cornerTR, { borderColor: colors.accent }]} />
          <View style={[styles.cornerBL, { borderColor: colors.accent }]} />
          <View style={[styles.cornerBR, { borderColor: colors.accent }]} />

          {imageUri ? (
            <>
              <Image source={{ uri: imageUri }} style={styles.previewImg} contentFit="cover" />
              <View style={[styles.previewBadge, { backgroundColor: colors.accent }]}>
                <Text style={styles.previewBadgeText}>PHOTO READY</Text>
              </View>
            </>
          ) : (
            <>
              <Image source={SCAN_PLACEHOLDER} style={styles.placeholderImg} contentFit="contain" />
              <Text style={[styles.viewfinderLabel, { color: colors.ink }]}>NO PHOTO YET</Text>
              <Text style={[styles.viewfinderHint, { color: colors.inkMute }]}>
                Take a photo or pick one from the gallery
              </Text>
            </>
          )}

          {/* Gallery button */}
          <Pressable
            style={[styles.galleryBtn, { backgroundColor: colors.paper }]}
            onPress={pickFromGallery}
          >
            <Icon name={Icons.gallery} size="sm" color={colors.accent} />
            <Text style={[styles.galleryText, { color: colors.accent }]}>Gallery</Text>
          </Pressable>
        </View>

        {/* ── Camera tips ─────────────────── */}
        <View style={styles.tipsRow}>
          {TIPS.map((tip) => (
            <View key={tip.icon} style={[styles.tipChip, { backgroundColor: colors.paperDeep }]}>
              <Icon name={tip.icon as any} size="sm" color={colors.accent} />
              <Text style={[styles.tipText, { color: colors.inkSoft }]}>{tip.text}</Text>
            </View>
          ))}
        </View>

        {/* ── Capture options ─────────────── */}
        <View style={styles.captureRow}>
          <Pressable
            style={[styles.captureBtn, {
              backgroundColor: colors.accent,
              ...(Platform.OS === 'web'
                ? ({ boxShadow: '0 6px 18px rgba(46,125,50,0.30)' } as object)
                : {
                    shadowColor: '#2E7D32',
                    shadowOffset: { width: 0, height: 6 },
                    shadowOpacity: 0.30,
                    shadowRadius: 18,
                    elevation: 6,
                  }),
            }]}
            onPress={pickFromCamera}
          >
            <Icon name={Icons.camera} size="xl" color="#FFFFFF" />
            <Text style={styles.captureBtnText}>Take Photo</Text>
          </Pressable>

          <Pressable
            style={[styles.captureAlt, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}
            onPress={pickFromGallery}
          >
            <Icon name={Icons.gallery} size="lg" color={colors.accent} />
            <Text style={[styles.captureAltText, { color: colors.ink }]}>From Gallery</Text>
          </Pressable>
        </View>

        {notice && (
          <Text style={[styles.notice, { color: colors.statusModerate }]}>{notice}</Text>
        )}

        {/* ── Diagnose ────────────────────── */}
        {imageUri && (
          <Pressable
            style={[styles.diagnoseBtn, { backgroundColor: colors.accent }]}
            onPress={startDiagnosis}
          >
            <Icon name={Icons.disease} size="lg" color="#FFFFFF" />
            <Text style={styles.diagnoseBtnText}>
              {modelStatus === 'ready' ? 'Diagnose this leaf' : 'Diagnose (demo mode)'}
            </Text>
          </Pressable>
        )}

        {/* ── Crop selection ──────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>SELECT CROP</Text>
          <View style={styles.cropGrid}>
            {CROPS.map((crop) => {
              const isSelected = crop === selectedCrop;
              return (
                <Pressable
                  key={crop}
                  onPress={() => setSelectedCrop(crop)}
                  style={[
                    styles.cropChip,
                    isSelected
                      ? { backgroundColor: colors.accent, borderColor: colors.accent }
                      : { backgroundColor: colors.paperDeep, borderColor: colors.rule },
                  ]}
                >
                  <Text style={[
                    styles.cropChipText,
                    { color: isSelected ? '#FFFFFF' : colors.inkSoft },
                  ]}>
                    {crop}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* ── Voice note ──────────────────── */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.inkMute }]}>OPTIONAL VOICE NOTE</Text>
          <Pressable style={[styles.voiceBtn, { backgroundColor: colors.paperDeep, borderColor: colors.rule }]}>
            <View style={[styles.voiceIconWrap, { backgroundColor: colors.accent + '18' }]}>
              <Icon name={Icons.mic} size="md" color={colors.accent} />
            </View>
            <View style={styles.voiceMeta}>
              <Text style={[styles.voiceTitle, { color: colors.ink }]}>Describe symptoms</Text>
              <Text style={[styles.voiceSub, { color: colors.inkMute }]}>Hold to record in your language</Text>
            </View>
            <Icon name="chevron-right" size="sm" color={colors.inkMute} />
          </Pressable>
        </View>

        {/* ── Footer note ─────────────────── */}
        <Text style={[styles.footnote, { color: colors.inkMute }]}>
          {modelStatus === 'ready'
            ? 'On-device model ready · diagnosis works offline, no photo leaves the phone.'
            : modelStatus === 'runtime-unavailable'
              ? 'Model installed, but this build cannot run it — use a development build (not Expo Go) for real diagnosis. Showing the demo flow for now.'
              : 'Demo mode · the trained model file is not installed in this build yet (see assets/model/README.md). Results are demo data.'}
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const CORNER = 18;
const CORNER_THICK = 3;
const CORNER_LEN = 20;

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingBottom: 32, paddingHorizontal: 20 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  cancelBtn: {},
  cancelText: { fontSize: 13, fontWeight: '700' },
  topTitle: { fontSize: 13, fontWeight: '800', letterSpacing: 1 },

  // Viewfinder
  viewfinder: {
    marginTop: 20,
    borderRadius: 20,
    height: 240,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    overflow: 'hidden',
    position: 'relative',
  },
  cornerTL: {
    position: 'absolute', top: CORNER, left: CORNER,
    width: CORNER_LEN, height: CORNER_LEN,
    borderTopWidth: CORNER_THICK, borderLeftWidth: CORNER_THICK,
    borderColor: '#2E7D32', borderRadius: 2,
  },
  cornerTR: {
    position: 'absolute', top: CORNER, right: CORNER,
    width: CORNER_LEN, height: CORNER_LEN,
    borderTopWidth: CORNER_THICK, borderRightWidth: CORNER_THICK,
    borderColor: '#2E7D32', borderRadius: 2,
  },
  cornerBL: {
    position: 'absolute', bottom: CORNER, left: CORNER,
    width: CORNER_LEN, height: CORNER_LEN,
    borderBottomWidth: CORNER_THICK, borderLeftWidth: CORNER_THICK,
    borderColor: '#2E7D32', borderRadius: 2,
  },
  cornerBR: {
    position: 'absolute', bottom: CORNER, right: CORNER,
    width: CORNER_LEN, height: CORNER_LEN,
    borderBottomWidth: CORNER_THICK, borderRightWidth: CORNER_THICK,
    borderColor: '#2E7D32', borderRadius: 2,
  },
  placeholderImg: { width: 70, height: 70, opacity: 0.4 },
  previewImg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  previewBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  previewBadgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 1, color: '#FFFFFF' },
  notice: { fontSize: 12, fontWeight: '600', marginTop: 12, lineHeight: 17 },
  diagnoseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 12,
  },
  diagnoseBtnText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
  viewfinderLabel: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5, marginTop: 10 },
  viewfinderHint: { fontSize: 11, marginTop: 3 },
  galleryBtn: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  galleryText: { fontSize: 11, fontWeight: '700' },

  // Tips
  tipsRow: { flexDirection: 'row', gap: 6, marginTop: 12 },
  tipChip: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 12,
  },
  tipText: { fontSize: 9, fontWeight: '600', textAlign: 'center', letterSpacing: 0.2 },

  // Capture
  captureRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  captureBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
  },
  captureBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  captureAlt: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  captureAltText: { fontSize: 12, fontWeight: '600' },

  // Section
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 10 },

  // Crops
  cropGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cropChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 100,
    borderWidth: 1,
  },
  cropChipText: { fontSize: 13, fontWeight: '600' },

  // Voice
  voiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  voiceIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceMeta: { flex: 1, gap: 2 },
  voiceTitle: { fontSize: 14, fontWeight: '600' },
  voiceSub: { fontSize: 11 },

  footnote: { fontSize: 11, textAlign: 'center', marginTop: 20, lineHeight: 16 },
});

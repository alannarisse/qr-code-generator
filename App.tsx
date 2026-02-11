import { StatusBar } from 'expo-status-bar';
import { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Platform,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { useFonts, Cabin_400Regular, Cabin_600SemiBold, Cabin_700Bold } from '@expo-google-fonts/cabin';
import QRCode from 'react-native-qrcode-svg';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import Logo from './assets/qr-logo.svg';
import AnimatedButton from './components/AnimatedButton';

export default function App() {
  const [url, setUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const qrRef = useRef<any>(null);

  const [fontsLoaded] = useFonts({
    Cabin_400Regular,
    Cabin_600SemiBold,
    Cabin_700Bold,
  });

  const sanitizeFileName = (name: string): string => {
    if (!name.trim()) {
      return 'qrcode';
    }
    // Normalize special characters to their base form and replace spaces with dashes
    return name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
      .replace(/[^a-zA-Z0-9\s-]/g, '') // Remove special characters except spaces and dashes
      .replace(/\s+/g, '-') // Replace spaces with dashes
      .replace(/-+/g, '-') // Replace multiple dashes with single dash
      .replace(/^-|-$/g, '') // Remove leading/trailing dashes
      .toLowerCase();
  };

  const handleGenerateQR = () => {
    setUrlError('');

    if (!url.trim()) {
      setUrlError('Please enter a URL');
      return;
    }

    const trimmedUrl = url.trim();
    if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
      setUrlError('URL must start with http:// or https://');
      return;
    }

    try {
      new URL(trimmedUrl);
    } catch {
      setUrlError('Please enter a valid URL');
      return;
    }

    setGeneratedUrl(trimmedUrl);
  };

  const handleStartOver = () => {
    setUrl('');
    setFileName('');
    setGeneratedUrl('');
    setUrlError('');
  };

  const handleDownloadQR = async () => {
    if (!generatedUrl || !qrRef.current) {
      Alert.alert('Error', 'Please generate a QR code first');
      return;
    }

    try {
      const sanitizedName = sanitizeFileName(fileName) || 'qrcode';

      qrRef.current.toDataURL(async (dataURL: string) => {
        if (Platform.OS === 'web') {
          // Web: Direct download
          const link = document.createElement('a');
          link.href = `data:image/png;base64,${dataURL}`;
          link.download = `${sanitizedName}.png`;
          link.click();
        } else {
          // Mobile: Save to photos
          const fileUri = FileSystem.cacheDirectory + `${sanitizedName}.png`;
          await FileSystem.writeAsStringAsync(fileUri, dataURL, {
            encoding: FileSystem.EncodingType.Base64,
          });

          // Request permissions
          const { status } = await MediaLibrary.requestPermissionsAsync();
          if (status === 'granted') {
            await MediaLibrary.saveToLibraryAsync(fileUri);
            Alert.alert('Success', 'QR code saved to your photos!');
          } else {
            // Fall back to sharing if permission denied
            if (await Sharing.isAvailableAsync()) {
              await Sharing.shareAsync(fileUri, {
                mimeType: 'image/png',
                dialogTitle: 'Save QR Code',
              });
            } else {
              Alert.alert('Error', 'Unable to save. Please grant photo library access in settings.');
            }
          }
        }
      });
    } catch (error) {
      console.error('Error saving QR code:', error);
      Alert.alert('Error', 'Failed to save QR code. Please try again.');
    }
  };

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#468AA9" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <Logo width={80} height={80} style={styles.logo} />
          <Text style={styles.title}>DIY QR</Text>
          <Text style={styles.subtitle}>Enter a URL to generate a free QR code</Text>

          <View style={styles.formContainer}>
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>
                URL <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={[styles.input, urlError ? styles.inputError : null]}
                placeholder="https://example.com"
                placeholderTextColor="#999"
                value={url}
                onChangeText={(text) => {
                  setUrl(text);
                  if (urlError) setUrlError('');
                }}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                testID="url-input"
              />
              {urlError ? <Text style={styles.errorText} testID="url-error">{urlError}</Text> : null}
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>File Name (optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="my-qr-code"
                placeholderTextColor="#999"
                value={fileName}
                onChangeText={setFileName}
                autoCapitalize="none"
                autoCorrect={false}
                testID="filename-input"
              />
              <Text style={styles.helperText}>
                Special characters will be removed, spaces converted to dashes
              </Text>
            </View>

            <AnimatedButton
              onPress={handleGenerateQR}
              title="Generate QR Code"
              variant="primary"
              testID="generate-button"
            />
            <Text style={styles.info}>
                This app is free and I don't save or store any info. I created it because I'm sick and tired of everything on the web costing something. But you're welcome to{' '}
                <Text
                  style={styles.link}
                  onPress={() => Linking.openURL('https://ko-fi.com/alannarisse')}
                >
                  buy me a coffee
                </Text>
              </Text>
          </View>

          {generatedUrl ? (
            <View style={styles.qrContainer} testID="qr-container">
              <View style={styles.qrWrapper}>
                <QRCode
                  value={generatedUrl}
                  size={200}
                  backgroundColor="white"
                  color="black"
                  getRef={(ref) => (qrRef.current = ref)}
                />
              </View>
              <Text style={styles.urlText} numberOfLines={2} ellipsizeMode="middle">
                {generatedUrl}
              </Text>
              <View style={styles.buttonRow}>
                <AnimatedButton
                  onPress={handleStartOver}
                  title="Start Over"
                  variant="outline"
                  testID="start-over-button"
                />
                <AnimatedButton
                  onPress={handleDownloadQR}
                  title={Platform.OS === 'web' ? 'Download QR Code' : 'Save to Photos'}
                  variant="secondary"
                  testID="download-button"
                />
              </View>
              
            </View>
          ) : (
            <View style={styles.placeholder} testID="placeholder">
              <Text style={styles.placeholderText}>
                Your QR code will appear here
              </Text>
            </View>
          )}
        </View>
        <StatusBar style="auto" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    maxWidth: 500,
    width: '100%',
    alignSelf: 'center',
  },
  logo: {
    marginBottom: 15,
  },
  title: {
    fontSize: 28,
    fontFamily: 'Cabin_700Bold',
    color: '#468AA9',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Cabin_400Regular',
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  info: {
    fontSize: 16,
    fontFamily: 'Cabin_400Regular',
    color: '#666',
    marginTop: 30,
    marginBottom: 30,
    textAlign: 'center',
  },
  link: {
    color: '#468AA9',
    textDecorationLine: 'underline',
  },
  formContainer: {
    width: '100%',
    marginBottom: 30,
  },
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Cabin_600SemiBold',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#FF3B30',
  },
  input: {
    height: 50,
    backgroundColor: 'white',
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 16,
    fontFamily: 'Cabin_400Regular',
    borderWidth: 1,
    borderColor: '#ddd',
    ...Platform.select({
      web: {
        outlineStyle: 'none',
      },
    }),
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    fontFamily: 'Cabin_400Regular',
    marginTop: 5,
  },
  helperText: {
    color: '#999',
    fontSize: 12,
    fontFamily: 'Cabin_400Regular',
    marginTop: 5,
  },
  qrContainer: {
    alignItems: 'center',
    width: '100%',
  },
  qrWrapper: {
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  urlText: {
    marginTop: 15,
    fontSize: 14,
    fontFamily: 'Cabin_400Regular',
    color: '#666',
    textAlign: 'center',
    maxWidth: '100%',
    paddingHorizontal: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  placeholder: {
    width: 240,
    height: 240,
    backgroundColor: 'white',
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  placeholderText: {
    color: '#999',
    fontSize: 14,
    fontFamily: 'Cabin_400Regular',
    textAlign: 'center',
  },
});

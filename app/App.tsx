import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { isApiConfigured, signIn, signUp, type Session } from './src/auth';

const colors = {
  background: '#F7F4EC',
  panel: '#FFFDFA',
  ink: '#212C23',
  muted: '#59665A',
  line: '#D9DFD5',
  green: '#294C39',
  lightGreen: '#E1E9D6',
  error: '#A0302F',
};

function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [demo, setDemo] = useState(false);
  const submitting = useRef(false);
  const signingUp = mode === 'signup';

  function selectMode(nextMode: 'login' | 'signup') {
    setMode(nextMode);
    setPassword('');
    setError('');
    setNotice('');
  }

  async function submit() {
    if (submitting.current) return;
    const cleanEmail = email.trim();
    const cleanNickname = nickname.trim();
    setError('');
    setNotice('');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('올바른 이메일 주소를 입력해 주세요.');
      return;
    }
    if (!password.trim() || (signingUp && (password.length < 8 || password.length > 30))) {
      setError(signingUp ? '비밀번호는 8~30자로 입력해 주세요.' : '비밀번호를 입력해 주세요.');
      return;
    }
    if (signingUp && (cleanNickname.length < 2 || cleanNickname.length > 20)) {
      setError('닉네임은 2~20자로 입력해 주세요.');
      return;
    }

    submitting.current = true;
    setBusy(true);
    try {
      if (signingUp) {
        await signUp(cleanEmail, password, cleanNickname);
        selectMode('login');
        setNotice('가입이 완료됐어요. 이제 로그인해 주세요.');
      } else {
        setSession(await signIn(cleanEmail, password));
        setPassword('');
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '다시 시도해 주세요.');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  function leave() {
    setDemo(false);
    setSession(null);
    selectMode('login');
  }

  const label = signingUp ? '회원가입' : '로그인';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.safeArea} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.shell}>
            <View style={styles.brand}>
              <View style={styles.mark}><Text style={styles.paw}>🐾</Text></View>
              <Text style={styles.wordmark}>뭉냥</Text>
            </View>
            <View style={styles.hero}>
              <View style={styles.heroCopy}>
                <Text accessibilityRole="header" style={styles.heroTitle}>반려생활의{ '\n' }모든 순간</Text>
                <Text style={styles.heroText}>우리 아이와 함께하는 일상을 한곳에.</Text>
              </View>
              <View style={styles.petMark} accessible={false} importantForAccessibility="no-hide-descendants">
                <Text style={styles.pet}>🐶</Text>
                <Text style={[styles.pet, styles.cat]}>🐱</Text>
              </View>
            </View>

            {session || demo ? (
              <View style={styles.card}>
                <Text accessibilityRole="header" style={styles.title}>
                  {session ? `${session.nickname}님, 반가워요!` : '뭉냥에 오신 걸 환영해요'}
                </Text>
                <Text style={styles.help}>{session ? session.email : '계정 연결 없이 둘러보고 있어요.'}</Text>
                <Pressable accessibilityRole="button" style={styles.primary} onPress={leave}>
                  <Text style={styles.primaryText}>{session ? '로그아웃' : '로그인 화면으로 돌아가기'}</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.card}>
                <Text accessibilityRole="header" style={styles.title}>{label}</Text>
                <Text style={styles.help}>{signingUp ? '뭉냥에서 반려생활을 시작해 보세요.' : '이메일로 뭉냥에 로그인해 주세요.'}</Text>

                {signingUp && (
                  <View style={styles.field}>
                    <Text style={styles.label}>닉네임</Text>
                    <TextInput accessibilityLabel="닉네임" style={styles.input} placeholder="2~20자"
                      placeholderTextColor={colors.muted} value={nickname} onChangeText={setNickname}
                      maxLength={20} editable={!busy} />
                  </View>
                )}
                <View style={styles.field}>
                  <Text style={styles.label}>이메일</Text>
                  <TextInput accessibilityLabel="이메일" style={styles.input} placeholder="example@email.com"
                    placeholderTextColor={colors.muted} value={email} onChangeText={setEmail}
                    keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
                    autoComplete="email" editable={!busy} />
                </View>
                <View style={styles.field}>
                  <Text style={styles.label}>비밀번호</Text>
                  <TextInput accessibilityLabel="비밀번호" style={styles.input}
                    placeholder={signingUp ? '8~30자' : '비밀번호 입력'} placeholderTextColor={colors.muted}
                    value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none"
                    autoComplete={signingUp ? 'new-password' : 'current-password'} editable={!busy}
                    returnKeyType="go" onSubmitEditing={isApiConfigured ? submit : undefined} />
                </View>

                {!isApiConfigured && <Text style={styles.help}>계정 기능은 서버 연결 후 사용할 수 있어요.</Text>}
                {notice !== '' && <Text accessibilityRole="alert" style={styles.help}>{notice}</Text>}
                {error !== '' && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}

                <Pressable accessibilityRole="button" accessibilityLabel={label}
                  disabled={busy || !isApiConfigured}
                  style={[styles.primary, (busy || !isApiConfigured) && styles.disabled]} onPress={submit}>
                  {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryText}>{label}</Text>}
                </Pressable>

                <Pressable accessibilityRole="button" disabled={busy} style={styles.link}
                  onPress={() => selectMode(signingUp ? 'login' : 'signup')}>
                  <Text style={styles.linkText}>{signingUp ? '이미 계정이 있나요? 로그인' : '처음이신가요? 회원가입'}</Text>
                </Pressable>
                {!isApiConfigured && (
                  <Pressable accessibilityRole="button" style={styles.link} onPress={() => {
                    setPassword('');
                    setDemo(true);
                  }}>
                    <Text style={styles.linkText}>계정 없이 둘러보기</Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><AuthScreen /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingVertical: 24, alignItems: 'center', justifyContent: 'center' },
  shell: { width: '100%', maxWidth: 500, gap: 18 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.lightGreen, alignItems: 'center', justifyContent: 'center' },
  paw: { fontSize: 21 },
  wordmark: { color: colors.ink, fontSize: 24, fontWeight: '800', letterSpacing: -1.3 },
  hero: { backgroundColor: colors.lightGreen, borderRadius: 26, padding: 22, minHeight: 148, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  heroCopy: { flex: 1 },
  heroTitle: { color: colors.green, fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -1.4 },
  heroText: { color: colors.green, fontSize: 13, lineHeight: 20, marginTop: 8 },
  petMark: { justifyContent: 'center', alignItems: 'center', width: 84, height: 84, borderRadius: 42, backgroundColor: '#F1F3E6' },
  pet: { fontSize: 39, marginRight: 16 },
  cat: { position: 'absolute', bottom: 5, right: 5, marginRight: 0, fontSize: 32 },
  card: { backgroundColor: colors.panel, borderRadius: 26, padding: 24, gap: 12, borderWidth: 1, borderColor: colors.line },
  title: { color: colors.ink, fontSize: 25, fontWeight: '800', letterSpacing: -0.7 },
  help: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  field: { gap: 6 },
  label: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: colors.line, backgroundColor: '#FFFFFF', color: colors.ink, paddingHorizontal: 13, paddingVertical: 10, minHeight: 46, borderRadius: 12, fontSize: 16 },
  primary: { minHeight: 48, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green, borderRadius: 13 },
  primaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15, textAlign: 'center' },
  disabled: { backgroundColor: '#65786B' },
  link: { minHeight: 36, alignItems: 'center', justifyContent: 'center' },
  linkText: { color: colors.green, fontWeight: '700', fontSize: 14, textAlign: 'center' },
  error: { color: colors.error, fontSize: 14, lineHeight: 20 },
});

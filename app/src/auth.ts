export type Profile = {
  id: number;
  email: string;
  nickname: string;
};

export type Session = Profile & { accessToken: string };

const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');

export const isApiConfigured = Boolean(apiUrl);

async function request(path: 'login' | 'signup', body: Record<string, string>) {
  if (!apiUrl) {
    throw new Error('서버 주소를 설정한 뒤 다시 시도해 주세요.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let response: Response;
  try {
    response = await fetch(`${apiUrl}/api/users/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new Error('서버에 연결할 수 없어요. 연결 상태를 확인하고 다시 시도해 주세요.');
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error('이메일과 비밀번호를 확인해 주세요.');
    }
    if (response.status === 409) {
      throw new Error('이미 사용 중인 이메일 또는 닉네임이에요.');
    }
    if (response.status === 400) {
      throw new Error('입력한 정보를 확인해 주세요.');
    }
    throw new Error('서버에서 요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.');
  }

  return response;
}

export async function signUp(email: string, password: string, nickname: string) {
  await request('signup', { email, password, nickname });
}

export async function signIn(email: string, password: string): Promise<Session> {
  const response = await request('login', { email, password });
  const session = await response.json();
  if (
    !Number.isSafeInteger(session?.id) ||
    typeof session.email !== 'string' ||
    typeof session.nickname !== 'string' ||
    typeof session.accessToken !== 'string' ||
    !session.accessToken
  ) {
    throw new Error('로그인 정보를 확인할 수 없어요. 다시 시도해 주세요.');
  }

  return session;
}

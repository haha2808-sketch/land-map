// 외부 API 실패 호출 제한(차단기). 연속 실패가 maxFailures(기본 10)번이 되면 cooldown 동안 실제 호출을 하지 않음.
// 호출이 계속 실패하는데 반복해서 일일 쿼터(개발계정 1,000건 등)를 소모하는 것을 막기 위함.
// - 성공하면 실패 횟수를 0으로 되돌림.
// - 차단 중에는 외부로 요청을 보내지 않으며, cooldown이 지나면 실패 횟수를 초기화하고 다시 시도 허용.
// - 상태는 서버 프로세스 메모리에 있으므로 서버를 재시작하면 초기화됨(개발 서버의 코드 갱신 때도 유지되도록 globalThis에 보관).

type State = { failures: number; blockedUntil: number };

const g = globalThis as unknown as { __callGuards?: Map<string, State> };
const states = (g.__callGuards ??= new Map<string, State>());

export type Guard = {
  /** 지금 외부 호출을 해도 되는지 */
  canCall(): boolean;
  success(): void;
  failure(): void;
  /** 화면·로그용 상태 */
  status(): { failures: number; blocked: boolean; retryAfterMs: number };
};

export function createGuard(name: string, opts: { maxFailures?: number; cooldownMs?: number } = {}): Guard {
  const max = opts.maxFailures ?? 10;
  const cooldown = opts.cooldownMs ?? 60 * 60 * 1000;
  const st = states.get(name) ?? { failures: 0, blockedUntil: 0 };
  states.set(name, st);

  const refresh = () => {
    if (st.blockedUntil && Date.now() >= st.blockedUntil) {
      st.failures = 0;
      st.blockedUntil = 0;
    }
  };

  return {
    canCall() {
      refresh();
      return st.blockedUntil === 0;
    },
    success() {
      st.failures = 0;
      st.blockedUntil = 0;
    },
    failure() {
      refresh();
      st.failures += 1;
      if (st.failures >= max) st.blockedUntil = Date.now() + cooldown;
    },
    status() {
      refresh();
      return { failures: st.failures, blocked: st.blockedUntil !== 0, retryAfterMs: Math.max(0, st.blockedUntil - Date.now()) };
    },
  };
}

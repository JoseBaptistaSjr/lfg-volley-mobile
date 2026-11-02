import { useAuthStore } from './auth.store';
import { getMe } from '../services/user.service';
import { getDemoToken, setDemoToken } from '../config/demo';
import { makeUser } from '../test/factories';

jest.mock('../config/demo', () => ({
  IS_DEMO_MODE: true,
  getDemoToken: jest.fn(),
  setDemoToken: jest.fn(),
}));
jest.mock('../config/supabase', () => ({
  supabase: { auth: { getSession: jest.fn() } },
}));
jest.mock('../services/auth.service', () => ({ logout: jest.fn() }));
jest.mock('../services/user.service', () => ({ getMe: jest.fn() }));
jest.mock('../services/notification.service', () => ({
  deactivateToken: jest.fn(),
}));
jest.mock('../utils/device-id', () => ({ peekDeviceId: jest.fn() }));

const initialState = useAuthStore.getState();

describe('useAuthStore em modo demo', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState(initialState, true);
    jest.mocked(getMe).mockResolvedValue(makeUser());
  });

  it('demoLogin salva o id como token e carrega o perfil', async () => {
    await useAuthStore.getState().demoLogin('demo-1');

    expect(setDemoToken).toHaveBeenCalledWith('demo-1');
    expect(useAuthStore.getState()).toMatchObject({
      token: 'demo-1',
      isAuthenticated: true,
      isProfileComplete: true,
      isLoading: false,
    });
  });

  it('restaura a sessão de demo ao abrir o app', async () => {
    jest.mocked(getDemoToken).mockResolvedValue('demo-1');

    await useAuthStore.getState().initializeAuth();

    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(getMe).toHaveBeenCalled();
  });

  it('sem token salvo, fica deslogado', async () => {
    jest.mocked(getDemoToken).mockResolvedValue(null);

    await useAuthStore.getState().initializeAuth();

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(getMe).not.toHaveBeenCalled();
  });
});

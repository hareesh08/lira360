const mockGetQuickValue = jest.fn();
const mockSetQuickValue = jest.fn();
const mockRemoveQuickValue = jest.fn();
const mockGetQuickSnapshot = jest.fn();
const mockGetUserProfile = jest.fn();
const mockSaveUserProfile = jest.fn();
const mockClearUserProfile = jest.fn();

jest.mock('../../../specs/NativeLocalStore', () => ({
  __esModule: true,
  default: {
    getQuickValue: (...args: unknown[]) => mockGetQuickValue(...args),
    setQuickValue: (...args: unknown[]) => mockSetQuickValue(...args),
    removeQuickValue: (...args: unknown[]) => mockRemoveQuickValue(...args),
    getQuickSnapshot: (...args: unknown[]) => mockGetQuickSnapshot(...args),
    getUserProfile: (...args: unknown[]) => mockGetUserProfile(...args),
    saveUserProfile: (...args: unknown[]) => mockSaveUserProfile(...args),
    clearUserProfile: (...args: unknown[]) => mockClearUserProfile(...args),
  },
}));

import {
  loadActiveWorkspaceId,
  loadProfile,
  loadQuickLaunchContext,
  saveActiveWorkspaceId,
  saveProfile,
} from '../preferences';

describe('preferences cache-aside (local storage -> Room DB -> backfill)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSetQuickValue.mockResolvedValue(undefined);
  });

  it('returns cached profile from local storage without querying Room DB', async () => {
    mockGetQuickValue.mockResolvedValueOnce(
      JSON.stringify({ name: 'Aarav', completedAt: '2026-12-12T10:00:00.000Z' }),
    );

    const profile = await loadProfile();

    expect(profile).toEqual({
      name: 'Aarav',
      age: null,
      completedAt: '2026-12-12T10:00:00.000Z',
    });
    expect(mockGetUserProfile).not.toHaveBeenCalled();
  });

  it('round-trips the age saved with a cached profile', async () => {
    mockGetQuickValue.mockResolvedValueOnce(
      JSON.stringify({ name: 'Ira', age: 42, completedAt: '2026-12-12T09:00:00.000Z' }),
    );

    const profile = await loadProfile();

    expect(profile).toEqual({
      name: 'Ira',
      age: 42,
      completedAt: '2026-12-12T09:00:00.000Z',
    });
  });

  it('queries Room DB when local storage name is null and backfills local storage', async () => {    mockGetQuickValue.mockResolvedValue(null);
    mockGetUserProfile.mockResolvedValueOnce({
      id: 'primary_user',
      name: 'Diya',
      completedAt: '2026-12-12T11:00:00.000Z',
      updatedAt: '2026-12-12T11:00:00.000Z',
    });

    const profile = await loadProfile();

    expect(profile).toEqual({
      name: 'Diya',
      age: null,
      completedAt: '2026-12-12T11:00:00.000Z',
    });
    expect(mockGetUserProfile).toHaveBeenCalledTimes(1);
    expect(mockSetQuickValue).toHaveBeenCalledWith(
      'lira.userName.v1',
      JSON.stringify('Diya'),
    );
    expect(mockSetQuickValue).toHaveBeenCalledWith(
      'lira.hasLaunchedBefore.v1',
      'true',
    );
  });

  it('backfills local storage during boot quick-context if snapshot has no name but Room DB does', async () => {
    mockGetQuickSnapshot.mockResolvedValueOnce('{}');
    mockGetUserProfile.mockResolvedValueOnce({
      id: 'primary_user',
      name: 'Kabir',
      completedAt: '2026-12-12T12:00:00.000Z',
      updatedAt: '2026-12-12T12:00:00.000Z',
    });

    const quick = await loadQuickLaunchContext();

    expect(quick).toEqual({
      isFirstLaunch: false,
      userName: 'Kabir',
      lastLaunchAt: null,
    });
    expect(mockSetQuickValue).toHaveBeenCalledWith(
      'lira.userName.v1',
      JSON.stringify('Kabir'),
    );
  });

  it('round-trips the workspace the user picked', async () => {
    await saveActiveWorkspaceId('study');

    expect(mockSetQuickValue).toHaveBeenCalledWith(
      'lira.workspace.v1',
      JSON.stringify('study'),
    );

    mockGetQuickValue.mockResolvedValueOnce(JSON.stringify('study'));
    await expect(loadActiveWorkspaceId()).resolves.toBe('study');
  });

  it('reports no stored workspace before the first pick', async () => {
    mockGetQuickValue.mockResolvedValueOnce(null);

    await expect(loadActiveWorkspaceId()).resolves.toBeNull();
  });

  it('saves profile to both Room DB and local storage', async () => {
    mockSaveUserProfile.mockResolvedValueOnce({
      id: 'primary_user',
      name: 'Meera',
      completedAt: '2026-12-12T22:00:00.000Z',
      updatedAt: '2026-12-12T22:00:00.000Z',
    });

    await saveProfile({
      name: 'Meera',
      age: 31,
      completedAt: '2026-12-12T22:00:00.000Z',
    });

    expect(mockSaveUserProfile).toHaveBeenCalledWith(
      'Meera',
      '2026-12-12T22:00:00.000Z',
    );
    expect(mockSetQuickValue).toHaveBeenCalledWith(
      'lira.profile.v1',
      JSON.stringify({
        name: 'Meera',
        age: 31,
        completedAt: '2026-12-12T22:00:00.000Z',
      }),
    );
    expect(mockSetQuickValue).toHaveBeenCalledWith(
      'lira.userName.v1',
      JSON.stringify('Meera'),
    );
    expect(mockSetQuickValue).toHaveBeenCalledWith(
      'lira.hasLaunchedBefore.v1',
      'true',
    );
  });
});

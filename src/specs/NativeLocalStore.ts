import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface UserProfileRecord {
  id: string;
  name: string;
  completedAt: string;
  updatedAt: string;
}

/**
 * Turbo Native Module contract for Lira360 on-device persistence:
 * 1. JSON Key-Value Quick Reference (SharedPreferences) for instant O(1) boot flags.
 * 2. Room Database (SQLite) for structured relational entities.
 */
export interface Spec extends TurboModule {
  getQuickValue(key: string): Promise<string | null>;
  setQuickValue(key: string, jsonValue: string): Promise<void>;
  removeQuickValue(key: string): Promise<void>;
  getQuickSnapshot(): Promise<string>;

  getUserProfile(): Promise<UserProfileRecord | null>;
  saveUserProfile(name: string, completedAt: string): Promise<UserProfileRecord>;
  clearUserProfile(): Promise<void>;
}

export default TurboModuleRegistry.get<Spec>('LocalStore');

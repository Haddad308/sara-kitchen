'use client';

import { 
  signInWithPopup, 
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  User
} from 'firebase/auth';
import { auth } from './firebase';

export async function getSession(): Promise<User | null> {
  try {
    return auth.currentUser;
  } catch (error) {
    console.error('Error getting session:', error);
    return null;
  }
}

export async function signInWithGoogle() {
  try {
    const provider = new GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error('Error signing in with Google:', error);
    throw error;
  }
}

export async function signOut() {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    return auth.currentUser;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

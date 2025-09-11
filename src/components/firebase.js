import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBi6Vp4GW0QfYMTDjPT9oHiXWzaZReAMno',
  authDomain: 'classtime-22.firebaseapp.com',
  projectId: 'classtime-22',
  storageBucket: 'classtime-22.firebasestorage.app',
  messagingSenderId: '919405340935',
  appId: '1:919405340935:web:cc8058baff69f1b5cb3da2',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

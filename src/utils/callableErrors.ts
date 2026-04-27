import { FirebaseError } from 'firebase/app';

const CALLABLE_MESSAGES: Record<string, string> = {
  'functions/unauthenticated': 'Sign in required.',
  'functions/permission-denied': 'You do not have permission for this action.',
  'functions/invalid-argument': 'Invalid role or user.',
  'functions/internal': 'Something went wrong. Try again later.',
  'functions/not-found': 'This action is not available. Confirm Cloud Functions are deployed.',
};

export function getCallableErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof FirebaseError && CALLABLE_MESSAGES[error.code]) {
    return CALLABLE_MESSAGES[error.code];
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

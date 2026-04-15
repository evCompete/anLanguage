import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updateEmail,
  updatePassword,
  type User,
} from 'firebase/auth';

function requireEmail(user: User): string {
  const email = user.email;
  if (!email) {
    throw new Error('Your account has no email address on file.');
  }
  return email;
}

export async function changeAccountEmail(
  user: User,
  newEmail: string,
  currentPassword: string
): Promise<void> {
  const email = requireEmail(user);
  const credential = EmailAuthProvider.credential(email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updateEmail(user, newEmail.trim());
}

export async function changeAccountPassword(
  user: User,
  newPassword: string,
  currentPassword: string
): Promise<void> {
  const email = requireEmail(user);
  const credential = EmailAuthProvider.credential(email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

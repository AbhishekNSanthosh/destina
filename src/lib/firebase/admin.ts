import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getAuth, type DecodedIdToken } from "firebase-admin/auth";

let adminApp: App;

function getAdminApp(): App {
  if (!adminApp) {
    if (getApps().length) {
      adminApp = getApps()[0]!;
    } else {
      const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(
        /\\n/g,
        "\n"
      );

      if (
        !process.env.FIREBASE_PROJECT_ID ||
        !process.env.FIREBASE_CLIENT_EMAIL ||
        !privateKey
      ) {
        throw new Error(
          "Firebase Admin credentials are missing. Check FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY in env."
        );
      }

      adminApp = initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey,
        }),
      });
    }
  }
  return adminApp;
}

export async function verifyIdToken(token: string): Promise<DecodedIdToken> {
  const auth = getAuth(getAdminApp());
  return auth.verifyIdToken(token, true); // checkRevoked = true
}

export async function revokeRefreshTokens(uid: string): Promise<void> {
  const auth = getAuth(getAdminApp());
  return auth.revokeRefreshTokens(uid);
}

export async function disableUser(uid: string): Promise<void> {
  const auth = getAuth(getAdminApp());
  await auth.updateUser(uid, { disabled: true });
}

export async function getFirebaseUser(uid: string) {
  const auth = getAuth(getAdminApp());
  return auth.getUser(uid);
}

export async function deleteFirebaseUser(uid: string): Promise<void> {
  const auth = getAuth(getAdminApp());
  await auth.deleteUser(uid);
}

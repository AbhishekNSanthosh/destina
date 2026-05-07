import type { Document } from "mongoose";
import { AuthError } from "@/lib/auth/errors";
import type { UserRole } from "@/types";

interface OwnershipCheckOptions {
  /** Field on the document that holds the owner's firebaseUID */
  ownerField?: string;
  /** Roles that can bypass ownership (e.g. admin) */
  bypassRoles?: UserRole[];
}

/**
 * Assert that the requesting user owns the document or has a bypass role.
 * Throws AuthError(403) on failure.
 */
export function assertOwnership(
  doc: Document & Record<string, unknown>,
  requestingUid: string,
  requestingRole: UserRole,
  options: OwnershipCheckOptions = {}
): void {
  const { ownerField = "userId", bypassRoles = ["admin"] } = options;

  if (bypassRoles.includes(requestingRole)) return;

  const owner = doc[ownerField];
  if (owner !== requestingUid) {
    throw new AuthError("You do not have permission to access this resource.", 403);
  }
}

/**
 * Assert that the resource belongs to the vendor or admin.
 */
export function assertVendorOwnership(
  vendorId: string | undefined,
  requestingUid: string,
  requestingRole: UserRole
): void {
  if (requestingRole === "admin") return;
  if (vendorId !== requestingUid) {
    throw new AuthError("Vendor resource access denied.", 403);
  }
}

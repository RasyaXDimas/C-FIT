/**
 * The owner filter for every query on account data. Spread it next to the id, or nest it for
 * rows that belong to an account through a relation:
 *
 *   prisma.cvDocument.findFirst({ where: { id, ...ownedBy(user.id) } })
 *   prisma.cvReview.findFirst({ where: { id, cvVersion: { cvDocument: ownedBy(user.id) } } })
 *
 * "Not yours" and "does not exist" then both come back as null, and both become the same 404.
 */
export function ownedBy(userId: string): { userId: string } {
  // Prisma drops an undefined filter, which would silently return every account's rows.
  if (!userId) throw new Error('ownedBy needs a user id');
  return { userId };
}

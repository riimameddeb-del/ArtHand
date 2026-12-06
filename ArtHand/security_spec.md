# ArtHand Security Specification

## Data Invariants
- **Users**: A user profile must have a role and match the authenticated user's ID.
- **Artworks**: Must be created by an 'artist'. The `artistId` must match the creator.
- **Reviews**: Must have a valid rating (1-5). Can only be created for an existing artwork.
- **Orders**: Immutable once created, except for the `status` field. `amount` must match the artwork's price at time of purchase.

## The Dirty Dozen Payloads
1. **Identity Spoofing**: `setDoc('/users/other_uid', { role: 'artist' })` -> DENIED.
2. **Arbitrary Write**: `setDoc('/artworks/xyz', { artistId: 'my_uid', price: -5 })` -> DENIED (negative price).
3. **Role Escalation**: `updateDoc('/users/my_uid', { role: 'admin' })` -> DENIED (role is protected).
4. **Price Manipulation**: `updateDoc('/artworks/artwork_123', { price: 1 })` by non-owner -> DENIED.
5. **Review Hijack**: `setDoc('/artworks/aw_1/reviews/rev_1', { rating: 5, buyerId: 'other_uid' })` -> DENIED.
6. **Rating Overflow**: `setDoc('/artworks/aw_1/reviews/rev_1', { rating: 99 })` -> DENIED.
7. **Order Injection**: `setDoc('/orders/order_1', { status: 'delivered' })` -> DENIED (must be pending first).
8. **PII Scraping**: `getDoc('/users/someone_else')` if it contains private fields -> DENIED.
9. **Stale Update**: `updateDoc('/artworks/aw_1', { updatedAt: '2020-01-01' })` -> DENIED (server time required).
10. **Shadow Fields**: `setDoc('/artworks/aw_1', { ..., hackerField: true })` -> DENIED.
11. **Unverified Purchase**: `setDoc('/orders/order_1', { ... })` for an artwork that doesn't exist -> DENIED.
12. **Status Shortcut**: `updateDoc('/orders/order_1', { status: 'delivered' })` when current status is `pending` -> DENIED.

## Test Runner (firestore.rules.test.ts placeholder)
I will implement testing logic in the code.

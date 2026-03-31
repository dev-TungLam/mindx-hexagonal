/**
 * Secondary (Outbound) Port: Abstracts ID generation away from the domain.
 * This removes the need for the domain to import Node.js `crypto`.
 */
export interface IdGeneratorPort {
  generate(): string;
}

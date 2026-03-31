import * as crypto from 'crypto';
import { IdGeneratorPort } from '../../ports/outbound/IdGeneratorPort';

/**
 * Secondary Adapter: Implements IdGeneratorPort using Node.js crypto.
 * The crypto dependency lives here in the adapter, NOT in the domain.
 */
export class UuidGenerator implements IdGeneratorPort {
  generate(): string {
    return crypto.randomUUID();
  }
}

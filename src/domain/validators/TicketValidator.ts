import { TicketStatus, TicketPriority } from '../entities/Ticket';

export class TicketValidator {
  static validateTitle(title: string): void {
    if (!title || title.trim() === '') {
      throw new Error('Ticket title is required');
    }
  }

  static validateStatus(status: string): TicketStatus {
    const valid = Object.values(TicketStatus);
    if (!valid.includes(status as TicketStatus)) {
      throw new Error(
        `Invalid status "${status}". Valid values: ${valid.join(', ')}`
      );
    }
    return status as TicketStatus;
  }

  static validatePriority(priority: string): TicketPriority {
    const valid = Object.values(TicketPriority);
    if (!valid.includes(priority as TicketPriority)) {
      throw new Error(
        `Invalid priority "${priority}". Valid values: ${valid.join(', ')}`
      );
    }
    return priority as TicketPriority;
  }
}

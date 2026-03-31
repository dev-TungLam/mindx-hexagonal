import { TicketService, CreateTicketDTO } from '../../src/domain/services/TicketService';
import { TicketRepositoryPort, TicketFilters } from '../../src/ports/outbound/TicketRepositoryPort';
import { IdGeneratorPort } from '../../src/ports/outbound/IdGeneratorPort';
import { Ticket, TicketStatus, TicketPriority } from '../../src/domain/entities/Ticket';
import { TicketValidator } from '../../src/domain/validators/TicketValidator';

// --- Mock Adapters (injected via Ports) ---

class MockTicketRepository implements TicketRepositoryPort {
  private tickets: Ticket[] = [];

  async save(ticket: Ticket): Promise<void> {
    this.tickets.push(ticket);
  }

  async findById(id: string): Promise<Ticket | null> {
    return this.tickets.find(t => t.id === id) || null;
  }

  async findAll(filters?: TicketFilters): Promise<Ticket[]> {
    let result = [...this.tickets];
    if (filters?.status) {
      result = result.filter(t => t.status === filters.status);
    }
    if (filters?.priority) {
      result = result.filter(t => t.priority === filters.priority);
    }
    if (filters?.tags && filters.tags.length > 0) {
      result = result.filter(t => filters.tags!.every(tag => t.tags.includes(tag)));
    }
    return result;
  }

  async update(ticket: Ticket): Promise<void> {
    const index = this.tickets.findIndex(t => t.id === ticket.id);
    if (index === -1) {
      throw new Error(`Cannot update: Ticket with id ${ticket.id} not found.`);
    }
    this.tickets[index] = ticket;
  }

  _clear() {
    this.tickets = [];
  }
}

class MockIdGenerator implements IdGeneratorPort {
  private counter = 0;
  generate(): string {
    this.counter++;
    return `mock-id-${this.counter}`;
  }
}

// --- Tests ---

describe('TicketService', () => {
  let mockRepo: MockTicketRepository;
  let mockIdGen: MockIdGenerator;
  let ticketService: TicketService;

  beforeEach(() => {
    mockRepo = new MockTicketRepository();
    mockIdGen = new MockIdGenerator();
    ticketService = new TicketService(mockRepo, mockIdGen);
  });

  afterEach(() => {
    mockRepo._clear();
  });

  // --- createTicket ---

  describe('createTicket', () => {
    it('should create a ticket with defaults and save it', async () => {
      const ticket = await ticketService.createTicket({ title: 'Fix login bug' });

      expect(ticket).toBeDefined();
      expect(ticket.id).toBe('mock-id-1');
      expect(ticket.title).toBe('Fix login bug');
      expect(ticket.status).toBe(TicketStatus.Open);
      expect(ticket.priority).toBe(TicketPriority.Medium);
      expect(ticket.tags).toEqual([]);

      const saved = await mockRepo.findById(ticket.id);
      expect(saved).toEqual(ticket);
    });

    it('should create a ticket with explicit priority and tags', async () => {
      const ticket = await ticketService.createTicket({
        title: 'Urgent task',
        description: 'Critical fix needed',
        priority: TicketPriority.Critical,
        tags: ['bug', 'auth'],
      });

      expect(ticket.priority).toBe(TicketPriority.Critical);
      expect(ticket.tags).toEqual(['bug', 'auth']);
      expect(ticket.description).toBe('Critical fix needed');
    });

    it('should throw an error if title is empty', async () => {
      await expect(ticketService.createTicket({ title: '' }))
        .rejects.toThrow('Ticket title is required');
    });

    it('should throw an error if title is only whitespace', async () => {
      await expect(ticketService.createTicket({ title: '   ' }))
        .rejects.toThrow('Ticket title is required');
    });

    it('should trim the title', async () => {
      const ticket = await ticketService.createTicket({ title: '  padded title  ' });
      expect(ticket.title).toBe('padded title');
    });
  });

  // --- getTicket ---

  describe('getTicket', () => {
    it('should return an existing ticket', async () => {
      const created = await ticketService.createTicket({ title: 'Test' });
      const found = await ticketService.getTicket(created.id);
      expect(found).toEqual(created);
    });

    it('should throw for a non-existent ticket', async () => {
      await expect(ticketService.getTicket('does-not-exist'))
        .rejects.toThrow('Ticket with id does-not-exist not found');
    });
  });

  // --- listTickets ---

  describe('listTickets', () => {
    it('should return all tickets when no filters provided', async () => {
      await ticketService.createTicket({ title: 'T1' });
      await ticketService.createTicket({ title: 'T2' });
      await ticketService.createTicket({ title: 'T3' });

      const tickets = await ticketService.listTickets();
      expect(tickets.length).toBe(3);
    });

    it('should filter by status', async () => {
      const t1 = await ticketService.createTicket({ title: 'T1' });
      await ticketService.updateTicketStatus(t1.id, TicketStatus.Resolved);
      await ticketService.createTicket({ title: 'T2' });

      const resolved = await ticketService.listTickets({ status: TicketStatus.Resolved });
      expect(resolved.length).toBe(1);
      expect(resolved[0]!.title).toBe('T1');
    });

    it('should filter by priority', async () => {
      await ticketService.createTicket({ title: 'Low task', priority: TicketPriority.Low });
      await ticketService.createTicket({ title: 'High task', priority: TicketPriority.High });
      await ticketService.createTicket({ title: 'Another high', priority: TicketPriority.High });

      const highPriority = await ticketService.listTickets({ priority: TicketPriority.High });
      expect(highPriority.length).toBe(2);
      expect(highPriority.every(t => t.priority === TicketPriority.High)).toBe(true);
    });

    it('should filter by tags (matching ALL provided tags)', async () => {
      await ticketService.createTicket({ title: 'T1', tags: ['bug', 'auth'] });
      await ticketService.createTicket({ title: 'T2', tags: ['bug'] });
      await ticketService.createTicket({ title: 'T3', tags: ['feature'] });

      const bugAuth = await ticketService.listTickets({ tags: ['bug', 'auth'] });
      expect(bugAuth.length).toBe(1);
      expect(bugAuth[0]!.title).toBe('T1');

      const bugOnly = await ticketService.listTickets({ tags: ['bug'] });
      expect(bugOnly.length).toBe(2);
    });

    it('should return empty array when no tickets match', async () => {
      await ticketService.createTicket({ title: 'T1' });
      const result = await ticketService.listTickets({ status: TicketStatus.Closed });
      expect(result).toEqual([]);
    });
  });

  // --- updateTicketStatus ---

  describe('updateTicketStatus', () => {
    it('should update status and set updatedAt', async () => {
      const created = await ticketService.createTicket({ title: 'T1' });
      const updated = await ticketService.updateTicketStatus(created.id, TicketStatus.InProgress);

      expect(updated.status).toBe(TicketStatus.InProgress);
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(created.updatedAt.getTime());

      // Verify it's persisted in the repository
      const saved = await ticketService.getTicket(created.id);
      expect(saved.status).toBe(TicketStatus.InProgress);
    });

    it('should throw when updating a non-existent ticket', async () => {
      await expect(ticketService.updateTicketStatus('fake-id', TicketStatus.Resolved))
        .rejects.toThrow('Ticket with id fake-id not found');
    });
  });
});

// --- TicketValidator ---

describe('TicketValidator', () => {
  describe('validateStatus', () => {
    it('should accept valid statuses', () => {
      expect(TicketValidator.validateStatus('OPEN')).toBe(TicketStatus.Open);
      expect(TicketValidator.validateStatus('IN_PROGRESS')).toBe(TicketStatus.InProgress);
      expect(TicketValidator.validateStatus('RESOLVED')).toBe(TicketStatus.Resolved);
      expect(TicketValidator.validateStatus('CLOSED')).toBe(TicketStatus.Closed);
    });

    it('should reject invalid status', () => {
      expect(() => TicketValidator.validateStatus('INVALID'))
        .toThrow('Invalid status "INVALID"');
    });
  });

  describe('validatePriority', () => {
    it('should accept valid priorities', () => {
      expect(TicketValidator.validatePriority('LOW')).toBe(TicketPriority.Low);
      expect(TicketValidator.validatePriority('CRITICAL')).toBe(TicketPriority.Critical);
    });

    it('should reject invalid priority', () => {
      expect(() => TicketValidator.validatePriority('URGENT'))
        .toThrow('Invalid priority "URGENT"');
    });
  });
});

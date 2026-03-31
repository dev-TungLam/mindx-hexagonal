# Ticket Manager CLI

A CLI tool built with Node.js and TypeScript following **Hexagonal Architecture (Ports and Adapters)**.

---

## Week 1: Research Document — Hexagonal Architecture (Ports & Adapters)

### 1. Layered Questioning Workflow Applied

**Process:** Research → Brief → Example → Validation
**Focus:** Core Principles

#### The Brief (Research Summarized):

Hexagonal Architecture, originally coined "Ports and Adapters" by Alistair Cockburn, is a software design pattern aimed at creating loosely coupled application components. The fundamental principle is to isolate the core business logic (the inside of the hexagon) from outside concerns like databases, user interfaces, or external APIs.

#### The Core Components:

- **The Domain/Core:** Contains the pure business rules. It has absolutely no dependencies on the outside world.
- **Ports (Interfaces):** The boundaries of the hexagon. They define how the core communicates with the outside.
  - **Driver (Primary) Ports:** Entry points into the application (e.g., an interface for creating a user).
  - **Driven (Secondary) Ports:** Interfaces the core uses to get data out or save state (e.g., an interface for a database repository).
- **Adapters (Implementations):** The code that translates between the outside world and the ports.
  - **Primary Adapters:** A REST controller, a GraphQL resolver, or a CLI framework (like Commander or Yargs in Node.js) that triggers the Driver Ports.
  - **Secondary Adapters:** A PostgreSQL database implementation, a Redis cache, or an external third-party service that implements the Driven Ports.

#### Example (Node.js Context):

Imagine building an application that manages user profiles. The core logic (validating an email, checking age) sits in a pure JavaScript/TypeScript class. To expose this via a CLI, you build a "CLI Adapter" that parses terminal commands and passes them to the "CreateUser Port." To save the user, the core calls a "UserRepository Port." You can plug in a "MongoDB Adapter" or an "In-Memory Array Adapter" without changing a single line of the core business logic.

#### Validation (Handling Misconceptions):

**Initial thought:** Does the Core depend on the Database interface?
**Validation/Correction:** No. Through the Dependency Inversion Principle, the Core owns and defines the interface (the Port). The Database Adapter depends on the Core's interface, not the other way around. Dependencies always point inward.

---

### 2. Solution Exploration Workflow Applied

**Process:** Explore options → Compare pros/cons → Choose with context
**Focus:** Alternatives and When to Apply

#### Explore & Compare:

| Pattern                                | Core Philosophy                                                                                                 | Pros                                                                         | Cons                                                                                           |
| :------------------------------------- | :-------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------- |
| **Traditional N-Tier (Layered)** | Code is organized by technical layers (Presentation → Logic → Data).                                          | Simple to understand; fast initial setup.                                    | High coupling; business logic often bleeds into the database layer; hard to test in isolation. |
| **Hexagonal (Ports & Adapters)** | Core logic is isolated at the center; inputs/outputs plug in via interfaces.                                    | Excellent testability; highly decoupled; technology agnostic.                | Requires more boilerplate (interfaces/mapping); steeper learning curve for junior devs.        |
| **Clean Architecture**           | Similar to Hexagonal but enforces stricter concentric rings (Entities → Use Cases → Controllers → External). | Maximum separation of concerns; highly scalable for massive enterprise apps. | Can be over-engineered for small/medium projects; heavy abstraction overhead.                  |

#### Choose with Context (When to Apply):

Hexagonal Architecture is highly suitable for domains with complex business rules where the external technologies might change, or where you need to support multiple entry points (e.g., both a Web API and a CLI tool sharing the same logic).

For the CLI Tool project in Week 2, Hexagonal is a highly strategic choice. It allows you to write and comprehensively unit-test the core tool logic in complete isolation, without needing to spin up actual terminal processes or write to a real file system until you plug in the final adapters.

---

### 3. Iterative Refinement Workflow Applied

**Process:** Review AI suggestions → Refine → Feedback → Validate
**Focus:** Pros & Cons

**Pros of Hexagonal Architecture:**

- **Isolated Testing:** Because external dependencies are abstracted behind Ports, you can mock databases and UI easily. You can achieve near 100% test coverage on business logic with lightning-fast unit tests.
- **Technology Agnostic:** You delay technical decisions. You can start building the core logic before deciding whether to use MongoDB, PostgreSQL, or a file-based storage system.
- **Maintainability:** Changes to a third-party API or a UI framework do not ripple into the business logic.

**Cons of Hexagonal Architecture:**

- **Boilerplate and Indirection:** It requires creating interfaces for every boundary and often mapping data between layers (e.g., mapping a Database Entity to a Domain Model to a DTO).
- **Overhead for Simple CRUD:** If an application simply reads and writes to a database without complex rules, the Ports and Adapters pattern adds unnecessary complexity compared to a standard MVC or Layered approach.

---

## Week 2: Implementation

## Architecture

```
src/
├── domain/                          # Core (Business Model) — no external deps
│   ├── entities/Ticket.ts           # Ticket entity + enums
│   ├── services/TicketService.ts    # Business logic
│   └── validators/TicketValidator.ts # Input validation
│
├── ports/                           # Interfaces (contracts)
│   ├── inbound/TicketUseCasePort.ts # Primary Port (what adapters call)
│   └── outbound/
│       ├── TicketRepositoryPort.ts  # Secondary Port (data persistence)
│       └── IdGeneratorPort.ts       # Secondary Port (ID generation)
│
└── adapters/                        # Implementations
    ├── primary/cli.ts               # CLI adapter (Commander)
    └── secondary/
        ├── JsonTicketRepository.ts  # JSON file storage
        └── UuidGenerator.ts         # Node.js crypto UUID
```

**Key principle:** The domain has zero external dependencies. All infrastructure (`fs`, `crypto`, `commander`) lives in adapters.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Run tests:

```bash
npm test
```

3. Compile TypeScript:

```bash
npm run build
```

## Usage

Run commands from the `ticket-manager-cli/` directory:

### Create a Ticket

```bash
npm run dev -- create "Fix login bug" -d "User cannot login with Google" -p HIGH -t "bug,auth"
```

### List Tickets

```bash
npm run dev -- list
npm run dev -- list --status OPEN
npm run dev -- list --priority HIGH
npm run dev -- list --tags "bug"
```

### Show Ticket Details

```bash
npm run dev -- show <ticket_id>
```

### Update Ticket Status

```bash
npm run dev -- update <ticket_id> RESOLVED
```

Tickets are stored in `data/tickets.json`.

## Testing

Tests run against in-memory mock adapters — no file system or database needed:

```bash
npm test
```

This demonstrates the core benefit of Hexagonal Architecture: the domain can be tested in complete isolation by injecting mock implementations of Ports.

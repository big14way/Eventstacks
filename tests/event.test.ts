import { describe, expect, it, beforeEach } from "vitest";
import { Cl } from "@stacks/transactions";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;
const wallet2 = accounts.get("wallet_2")!;
const wallet3 = accounts.get("wallet_3")!;

// Track state across tests since simnet persists
let currentEventId = 0;
let currentTicketId = 0;

// Helper function to get current block height and calculate future blocks
const getFutureBlocks = () => {
  const currentBlock = simnet.blockHeight;
  const oneHour = 6; // ~6 blocks per hour (10 min/block)
  const oneDay = 144; // ~144 blocks per day
  return {
    current: currentBlock,
    startBlock: currentBlock + oneHour, // Event starts in ~1 hour
    endBlock: currentBlock + oneHour + oneDay, // Event ends in ~1 day + 1 hour
  };
};

// Helper to create an event and return its ID
const createEvent = (tickets: number, price: number) => {
  const blocks = getFutureBlocks();
  const result = simnet.callPublicFn(
    "event",
    "create-event",
    [
      Cl.uint(tickets),
      Cl.uint(price),
      Cl.uint(blocks.startBlock),
      Cl.uint(blocks.endBlock),
    ],
    deployer
  );
  if (result.result.type === "ok") {
    return Number((result.result.value as any).value);
  }
  return -1;
};

describe("Event Ticketing Contract Tests - Clarity 4 Enhanced", () => {
  beforeEach(() => {
    simnet.setEpoch("3.3");
  });

  describe("Event Creation", () => {
    it("ensures that organizer can create an event successfully", () => {
      const eventId = createEvent(100, 1000000);
      expect(eventId).toBeGreaterThanOrEqual(0);
    });

    it("ensures that event creation fails with invalid ticket count (zero)", () => {
      const blocks = getFutureBlocks();
      const { result } = simnet.callPublicFn(
        "event",
        "create-event",
        [
          Cl.uint(0),
          Cl.uint(1000000),
          Cl.uint(blocks.startBlock),
          Cl.uint(blocks.endBlock),
        ],
        deployer
      );
      expect(result).toStrictEqual(Cl.error(Cl.uint(106))); // ERR-INVALID-TICKET-COUNT
    });

    it("ensures that event creation fails with invalid ticket count (too many)", () => {
      const blocks = getFutureBlocks();
      const { result } = simnet.callPublicFn(
        "event",
        "create-event",
        [
          Cl.uint(20000), // Over MAX-TICKETS (10000)
          Cl.uint(1000000),
          Cl.uint(blocks.startBlock),
          Cl.uint(blocks.endBlock),
        ],
        deployer
      );
      expect(result).toStrictEqual(Cl.error(Cl.uint(106))); // ERR-INVALID-TICKET-COUNT
    });

    it("ensures that event creation fails with price below minimum", () => {
      const blocks = getFutureBlocks();
      const { result } = simnet.callPublicFn(
        "event",
        "create-event",
        [
          Cl.uint(100),
          Cl.uint(500000), // Below MIN-TICKET-PRICE (1000000)
          Cl.uint(blocks.startBlock),
          Cl.uint(blocks.endBlock),
        ],
        deployer
      );
      expect(result).toStrictEqual(Cl.error(Cl.uint(105))); // ERR-INVALID-PRICE
    });

    it("ensures that event creation fails when start block is in the past", () => {
      const blocks = getFutureBlocks();
      const { result } = simnet.callPublicFn(
        "event",
        "create-event",
        [
          Cl.uint(100),
          Cl.uint(1000000),
          Cl.uint(blocks.current > 10 ? blocks.current - 5 : blocks.current),
          Cl.uint(blocks.endBlock),
        ],
        deployer
      );
      expect(result).toStrictEqual(Cl.error(Cl.uint(112))); // ERR-INVALID-BLOCK-HEIGHT
    });

    it("ensures that event creation fails when end block is before start block", () => {
      const blocks = getFutureBlocks();
      const { result } = simnet.callPublicFn(
        "event",
        "create-event",
        [
          Cl.uint(100),
          Cl.uint(1000000),
          Cl.uint(blocks.startBlock),
          Cl.uint(blocks.startBlock > 5 ? blocks.startBlock - 1 : blocks.startBlock),
        ],
        deployer
      );
      expect(result).toStrictEqual(Cl.error(Cl.uint(112))); // ERR-INVALID-BLOCK-HEIGHT
    });

    it("ensures that event creation fails when duration is too short", () => {
      const blocks = getFutureBlocks();
      const { result } = simnet.callPublicFn(
        "event",
        "create-event",
        [
          Cl.uint(100),
          Cl.uint(1000000),
          Cl.uint(blocks.startBlock),
          Cl.uint(blocks.startBlock + 3), // Only 3 blocks
        ],
        deployer
      );
      expect(result).toStrictEqual(Cl.error(Cl.uint(112))); // ERR-INVALID-BLOCK-HEIGHT
    });
  });

  describe("Ticket Purchase", () => {
    it("ensures that user can buy a ticket for an active event", () => {
      const eventId = createEvent(100, 1000000);
      simnet.mineEmptyBlocks(10);

      const { result } = simnet.callPublicFn(
        "event",
        "buy-ticket",
        [Cl.uint(eventId)],
        wallet1
      );
      expect(result.type).toBe("ok");
    });

    it("ensures that buying a ticket fails for non-existent event", () => {
      const { result } = simnet.callPublicFn(
        "event",
        "buy-ticket",
        [Cl.uint(999999)],
        wallet1
      );
      expect(result).toStrictEqual(Cl.error(Cl.uint(101))); // ERR-EVENT-NOT-FOUND
    });

    it("ensures that buying fails when event hasn't started yet", () => {
      const eventId = createEvent(100, 1000000);

      const { result } = simnet.callPublicFn(
        "event",
        "buy-ticket",
        [Cl.uint(eventId)],
        wallet1
      );
      expect(result).toStrictEqual(Cl.error(Cl.uint(108))); // ERR-EVENT-NOT-STARTED
    });

    it("ensures that multiple tickets can be sold and tracked correctly", () => {
      const eventId = createEvent(3, 1000000);
      simnet.mineEmptyBlocks(10);

      const result1 = simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet1);
      const result2 = simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet2);
      const result3 = simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet3);

      expect(result1.result.type).toBe("ok");
      expect(result2.result.type).toBe("ok");
      expect(result3.result.type).toBe("ok");
    });

    it("ensures that buying fails when event is sold out", () => {
      const eventId = createEvent(1, 1000000);
      simnet.mineEmptyBlocks(10);

      simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet1);

      const { result } = simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet2);
      expect(result).toStrictEqual(Cl.error(Cl.uint(103))); // ERR-NO-TICKETS-AVAILABLE
    });
  });

  describe("Ticket Transfer", () => {
    it("ensures that ticket owner can transfer their ticket", () => {
      const eventId = createEvent(100, 1000000);
      simnet.mineEmptyBlocks(10);

      const buyResult = simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet1);
      const ticketId = Number((buyResult.result.value as any).value);

      const { result } = simnet.callPublicFn(
        "event",
        "transfer-ticket",
        [Cl.uint(ticketId), Cl.principal(wallet2)],
        wallet1
      );
      expect(result).toStrictEqual(Cl.ok(Cl.bool(true)));
    });

    it("ensures that non-owner cannot transfer a ticket", () => {
      const eventId = createEvent(100, 1000000);
      simnet.mineEmptyBlocks(10);

      const buyResult = simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet1);
      const ticketId = Number((buyResult.result.value as any).value);

      const { result } = simnet.callPublicFn(
        "event",
        "transfer-ticket",
        [Cl.uint(ticketId), Cl.principal(wallet3)],
        wallet2
      );
      expect(result).toStrictEqual(Cl.error(Cl.uint(100))); // ERR-NOT-AUTHORIZED
    });

    it("ensures that transfer to self fails", () => {
      const eventId = createEvent(100, 1000000);
      simnet.mineEmptyBlocks(10);

      const buyResult = simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet1);
      const ticketId = Number((buyResult.result.value as any).value);

      const { result } = simnet.callPublicFn(
        "event",
        "transfer-ticket",
        [Cl.uint(ticketId), Cl.principal(wallet1)],
        wallet1
      );
      expect(result).toStrictEqual(Cl.error(Cl.uint(110))); // ERR-INVALID-RECIPIENT
    });
  });

  describe("Ticket Refund", () => {
    it("ensures that organizer can refund a ticket", () => {
      const eventId = createEvent(100, 1000000);
      simnet.mineEmptyBlocks(10);

      const buyResult = simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet1);
      const ticketId = Number((buyResult.result.value as any).value);

      const { result } = simnet.callPublicFn(
        "event",
        "refund-ticket",
        [Cl.uint(ticketId)],
        deployer
      );
      expect(result).toStrictEqual(Cl.ok(Cl.bool(true)));
    });

    it("ensures that non-organizer cannot refund a ticket", () => {
      const eventId = createEvent(100, 1000000);
      simnet.mineEmptyBlocks(10);

      const buyResult = simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet1);
      const ticketId = Number((buyResult.result.value as any).value);

      const { result } = simnet.callPublicFn(
        "event",
        "refund-ticket",
        [Cl.uint(ticketId)],
        wallet2
      );
      expect(result).toStrictEqual(Cl.error(Cl.uint(100))); // ERR-NOT-AUTHORIZED
    });
  });

  describe("Event Management", () => {
    it("ensures that organizer can cancel event before it starts", () => {
      const eventId = createEvent(100, 1000000);

      const { result } = simnet.callPublicFn(
        "event",
        "cancel-event",
        [Cl.uint(eventId)],
        deployer
      );
      expect(result).toStrictEqual(Cl.ok(Cl.bool(true)));
    });

    it("ensures that organizer can invalidate a ticket", () => {
      const eventId = createEvent(100, 1000000);
      simnet.mineEmptyBlocks(10);

      const buyResult = simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet1);
      const ticketId = Number((buyResult.result.value as any).value);

      const { result } = simnet.callPublicFn(
        "event",
        "invalidate-ticket",
        [Cl.uint(ticketId)],
        deployer
      );
      expect(result).toStrictEqual(Cl.ok(Cl.bool(true)));
    });
  });

  describe("Read-Only Functions - Clarity 4 Features", () => {
    it("ensures that get-contract-hash returns a hash", () => {
      const { result } = simnet.callReadOnlyFn(
        "event",
        "get-contract-hash",
        [],
        deployer
      );
      expect(result.type).toBe("ok");
    });

    it("ensures that verify-contract-integrity returns true", () => {
      const { result } = simnet.callReadOnlyFn(
        "event",
        "verify-contract-integrity",
        [],
        deployer
      );
      expect(result).toStrictEqual(Cl.ok(Cl.bool(true)));
    });

    it("ensures that get-event-id-string converts uint to ascii", () => {
      const { result } = simnet.callReadOnlyFn(
        "event",
        "get-event-id-string",
        [Cl.uint(42)],
        deployer
      );
      expect(result.type).toBe("ok");
    });

    it("ensures that get-ticket-id-string converts uint to ascii", () => {
      const { result } = simnet.callReadOnlyFn(
        "event",
        "get-ticket-id-string",
        [Cl.uint(123)],
        deployer
      );
      expect(result.type).toBe("ok");
    });

    it("ensures that get-event-status-string returns correct status", () => {
      const eventId = createEvent(100, 1000000);

      const { result } = simnet.callReadOnlyFn(
        "event",
        "get-event-status-string",
        [Cl.uint(eventId)],
        deployer
      );
      expect(result).toStrictEqual(Cl.ok(Cl.stringAscii("UPCOMING")));
    });

    it("ensures that get-ticket-valid-status returns correct status", () => {
      const eventId = createEvent(100, 1000000);
      simnet.mineEmptyBlocks(10);

      const buyResult = simnet.callPublicFn("event", "buy-ticket", [Cl.uint(eventId)], wallet1);
      const ticketId = Number((buyResult.result.value as any).value);

      const { result } = simnet.callReadOnlyFn(
        "event",
        "get-ticket-valid-status",
        [Cl.uint(ticketId)],
        deployer
      );
      expect(result).toStrictEqual(Cl.ok(Cl.stringAscii("VALID")));
    });
  });
});

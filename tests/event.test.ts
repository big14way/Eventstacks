import { describe, expect, it, beforeEach } from "vitest";
import { Cl } from "@stacks/transactions";

const accounts = simnet.getAccounts();
const deployer = accounts.get("deployer")!;
const wallet1 = accounts.get("wallet_1")!;
const wallet2 = accounts.get("wallet_2")!;
const wallet3 = accounts.get("wallet_3")!;

describe("Event Ticketing Contract Tests", () => {
  beforeEach(() => {
    simnet.setEpoch("3.0");
  });
  it("ensures that organizer can create an event successfully", () => {
    const { result } = simnet.callPublicFn(
      "event",
      "create-event",
      [Cl.uint(100), Cl.uint(1000000)],
      deployer
    );
    expect(result).toStrictEqual(Cl.ok(Cl.uint(0))); // First event should have ID 0
  });

  it("ensures that event creation fails with zero tickets", () => {
    const { result } = simnet.callPublicFn(
      "event",
      "create-event",
      [Cl.uint(0), Cl.uint(1000000)],
      deployer
    );
    expect(result).toStrictEqual(Cl.error(Cl.uint(8))); // Error u8: Invalid total tickets
  });

  it("ensures that event creation fails with zero price", () => {
    const { result } = simnet.callPublicFn(
      "event",
      "create-event",
      [Cl.uint(100), Cl.uint(0)],
      deployer
    );
    expect(result).toStrictEqual(Cl.error(Cl.uint(9))); // Error u9: Invalid price
  });

  it("ensures that user can buy a ticket for an existing event", () => {
    // First create an event
    simnet.callPublicFn(
      "event",
      "create-event",
      [Cl.uint(100), Cl.uint(1000000)],
      deployer
    );

    // Then buy a ticket
    const { result } = simnet.callPublicFn(
      "event",
      "buy-ticket",
      [Cl.uint(0)],
      wallet1
    );
    expect(result).toStrictEqual(Cl.ok(Cl.uint(0))); // Ticket ID 0
  });

  it("ensures that buying a ticket fails for non-existent event", () => {
    const { result } = simnet.callPublicFn(
      "event",
      "buy-ticket",
      [Cl.uint(999)],
      wallet1
    );
    expect(result).toStrictEqual(Cl.error(Cl.uint(10))); // Error u10: Event not found
  });

  it("ensures that ticket owner can transfer their ticket", () => {
    // Create event
    simnet.callPublicFn(
      "event",
      "create-event",
      [Cl.uint(100), Cl.uint(1000000)],
      deployer
    );

    // Buy ticket
    simnet.callPublicFn(
      "event",
      "buy-ticket",
      [Cl.uint(0)],
      wallet1
    );

    // Transfer ticket
    const { result } = simnet.callPublicFn(
      "event",
      "transfer-ticket",
      [Cl.uint(0), Cl.principal(wallet2)],
      wallet1
    );
    expect(result).toStrictEqual(Cl.ok(Cl.bool(true)));
  });

  it("ensures that non-owner cannot transfer a ticket", () => {
    // Create event
    simnet.callPublicFn(
      "event",
      "create-event",
      [Cl.uint(100), Cl.uint(1000000)],
      deployer
    );

    // Buy ticket with wallet1
    simnet.callPublicFn(
      "event",
      "buy-ticket",
      [Cl.uint(0)],
      wallet1
    );

    // Try to transfer from wallet2 (not the owner)
    const { result } = simnet.callPublicFn(
      "event",
      "transfer-ticket",
      [Cl.uint(0), Cl.principal(wallet3)],
      wallet2
    );
    expect(result).toStrictEqual(Cl.error(Cl.uint(4))); // Error u4: Not the owner
  });

  it("ensures that organizer can refund a ticket", () => {
    // Create event
    simnet.callPublicFn(
      "event",
      "create-event",
      [Cl.uint(100), Cl.uint(1000000)],
      deployer
    );

    // Buy ticket
    simnet.callPublicFn(
      "event",
      "buy-ticket",
      [Cl.uint(0)],
      wallet1
    );

    // Refund ticket
    const { result } = simnet.callPublicFn(
      "event",
      "refund-ticket",
      [Cl.uint(0)],
      deployer
    );
    expect(result).toStrictEqual(Cl.ok(Cl.bool(true)));
  });

  it("ensures that non-organizer cannot refund a ticket", () => {
    // Create event
    simnet.callPublicFn(
      "event",
      "create-event",
      [Cl.uint(100), Cl.uint(1000000)],
      deployer
    );

    // Buy ticket
    simnet.callPublicFn(
      "event",
      "buy-ticket",
      [Cl.uint(0)],
      wallet1
    );

    // Try to refund from non-organizer
    const { result } = simnet.callPublicFn(
      "event",
      "refund-ticket",
      [Cl.uint(0)],
      wallet2
    );
    expect(result).toStrictEqual(Cl.error(Cl.uint(7))); // Error u7: Only organizer can refund
  });

  it("ensures that multiple tickets can be sold and tracked correctly", () => {
    // Create event with 3 tickets
    simnet.callPublicFn(
      "event",
      "create-event",
      [Cl.uint(3), Cl.uint(1000000)],
      deployer
    );

    // Buy three tickets
    const result1 = simnet.callPublicFn(
      "event",
      "buy-ticket",
      [Cl.uint(0)],
      wallet1
    );
    expect(result1.result).toStrictEqual(Cl.ok(Cl.uint(0)));

    const result2 = simnet.callPublicFn(
      "event",
      "buy-ticket",
      [Cl.uint(0)],
      wallet2
    );
    expect(result2.result).toStrictEqual(Cl.ok(Cl.uint(1)));

    const result3 = simnet.callPublicFn(
      "event",
      "buy-ticket",
      [Cl.uint(0)],
      wallet3
    );
    expect(result3.result).toStrictEqual(Cl.ok(Cl.uint(2)));
  });

  it("ensures that buying fails when event is sold out", () => {
    // Create event with only 1 ticket
    simnet.callPublicFn(
      "event",
      "create-event",
      [Cl.uint(1), Cl.uint(1000000)],
      deployer
    );

    // First user buys the ticket
    simnet.callPublicFn(
      "event",
      "buy-ticket",
      [Cl.uint(0)],
      wallet1
    );

    // Second user tries to buy (should fail - sold out)
    const { result } = simnet.callPublicFn(
      "event",
      "buy-ticket",
      [Cl.uint(0)],
      wallet2
    );
    expect(result).toStrictEqual(Cl.error(Cl.uint(1))); // Error u1: No tickets remaining
  });
});

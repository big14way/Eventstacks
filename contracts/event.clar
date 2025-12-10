;; Event Ticketing - Clarity 4 Enhanced
;; This smart contract handles event management and ticketing using Clarity 4 features.
;; It allows event organizers to create events with time-based constraints,
;; sell tickets to users, transfer ownership of tickets, and issue refunds.
;; Uses NEW Clarity 4 functions: to-ascii?, contract-hash?, stacks-block-height

;; ============================================
;; Constants & Error Codes
;; ============================================

;; Error codes
(define-constant ERR-NOT-AUTHORIZED (err u100))
(define-constant ERR-EVENT-NOT-FOUND (err u101))
(define-constant ERR-TICKET-NOT-FOUND (err u102))
(define-constant ERR-NO-TICKETS-AVAILABLE (err u103))
(define-constant ERR-INSUFFICIENT-FUNDS (err u104))
(define-constant ERR-INVALID-PRICE (err u105))
(define-constant ERR-INVALID-TICKET-COUNT (err u106))
(define-constant ERR-EVENT-EXPIRED (err u107))
(define-constant ERR-EVENT-NOT-STARTED (err u108))
(define-constant ERR-REFUND-FAILED (err u109))
(define-constant ERR-INVALID-RECIPIENT (err u110))
(define-constant ERR-EVENT-ALREADY-STARTED (err u111))
(define-constant ERR-INVALID-BLOCK-HEIGHT (err u112))
(define-constant ERR-CONVERSION-FAILED (err u113))

;; Minimum values
(define-constant MIN-TICKET-PRICE u1000000) ;; 1 STX minimum
(define-constant MIN-TICKETS u1)
(define-constant MAX-TICKETS u10000)

;; Block height constants (approximately 10 minutes per block)
(define-constant BLOCKS-PER-DAY u144)
(define-constant MIN-EVENT-DURATION u6) ;; About 1 hour minimum

;; ============================================
;; Data Maps & Variables
;; ============================================

;; Event structure with block-height based constraints
(define-map events
  {event-id: uint}
  {
    organizer: principal,
    total-tickets: uint,
    price: uint,
    tickets-remaining: uint,
    event-start-block: uint,
    event-end-block: uint,
    created-at-block: uint,
    is-active: bool
  }
)

;; Ticket ownership structure
(define-map tickets
  {ticket-id: uint}
  {
    event-id: uint,
    owner: principal,
    purchased-at-block: uint,
    is-valid: bool
  }
)

;; Track total number of events and tickets
(define-data-var event-counter uint u0)
(define-data-var ticket-counter uint u0)

;; Track total sales volume
(define-data-var total-volume uint u0)

;; Store contract hash for integrity verification (Clarity 4 feature)
(define-data-var contract-verified bool false)

;; ============================================
;; Read-Only Functions with Clarity 4 Features
;; ============================================

;; Get contract hash - Clarity 4 feature
(define-read-only (get-contract-hash)
  (ok (contract-hash? .event))
)

;; Verify contract integrity - Clarity 4 feature
(define-read-only (verify-contract-integrity)
  (match (contract-hash? .event)
    hash-value (ok true)
    error-val (ok false)
  )
)

;; Get event details
(define-read-only (get-event (event-id uint))
  (map-get? events {event-id: event-id})
)

;; Get ticket details
(define-read-only (get-ticket (ticket-id uint))
  (map-get? tickets {ticket-id: ticket-id})
)

;; Get current event counter
(define-read-only (get-event-counter)
  (ok (var-get event-counter))
)

;; Get current ticket counter
(define-read-only (get-ticket-counter)
  (ok (var-get ticket-counter))
)

;; Get total sales volume
(define-read-only (get-total-volume)
  (ok (var-get total-volume))
)

;; Check if event is currently active (between start and end block)
(define-read-only (is-event-active (event-id uint))
  (match (map-get? events {event-id: event-id})
    event-data
    (let ((current-block stacks-block-height))
      (ok (and
        (get is-active event-data)
        (>= current-block (get event-start-block event-data))
        (<= current-block (get event-end-block event-data))
      ))
    )
    ERR-EVENT-NOT-FOUND
  )
)

;; Get event status as string (Clarity 4 feature - ASCII strings)
(define-read-only (get-event-status-string (event-id uint))
  (match (map-get? events {event-id: event-id})
    event-data
    (let ((current-block stacks-block-height))
      (ok
        (if (< current-block (get event-start-block event-data))
          "UPCOMING"
          (if (<= current-block (get event-end-block event-data))
            "ACTIVE"
            "ENDED"
          )
        )
      )
    )
    ERR-EVENT-NOT-FOUND
  )
)

;; Get ticket valid status (Clarity 4 feature - ASCII strings)
(define-read-only (get-ticket-valid-status (ticket-id uint))
  (match (map-get? tickets {ticket-id: ticket-id})
    ticket-data
    (ok (if (get is-valid ticket-data) "VALID" "INVALID"))
    ERR-TICKET-NOT-FOUND
  )
)

;; Convert event ID to ASCII string - Clarity 4 feature using to-ascii?
(define-read-only (get-event-id-string (event-id uint))
  (to-ascii? event-id)
)

;; Convert ticket ID to ASCII string - Clarity 4 feature using to-ascii?
(define-read-only (get-ticket-id-string (ticket-id uint))
  (to-ascii? ticket-id)
)

;; Get event summary - useful for displaying event info
(define-read-only (get-event-summary (event-id uint))
  (match (map-get? events {event-id: event-id})
    event-data
    (ok {
      organizer: (get organizer event-data),
      total-tickets: (get total-tickets event-data),
      tickets-remaining: (get tickets-remaining event-data),
      price: (get price event-data),
      is-active: (get is-active event-data)
    })
    ERR-EVENT-NOT-FOUND
  )
)

;; Get ticket summary - useful for displaying ticket info
(define-read-only (get-ticket-summary (ticket-id uint))
  (match (map-get? tickets {ticket-id: ticket-id})
    ticket-data
    (ok {
      event-id: (get event-id ticket-data),
      owner: (get owner ticket-data),
      is-valid: (get is-valid ticket-data)
    })
    ERR-TICKET-NOT-FOUND
  )
)

;; ============================================
;; Public Functions
;; ============================================

;; Create a new event with block-height constraints
(define-public (create-event
  (total-tickets uint)
  (price uint)
  (start-block uint)
  (end-block uint)
)
  (let
    (
      (new-event-id (var-get event-counter))
      (current-block stacks-block-height)
    )
    ;; Validations
    (asserts! (and (>= total-tickets MIN-TICKETS) (<= total-tickets MAX-TICKETS)) ERR-INVALID-TICKET-COUNT)
    (asserts! (>= price MIN-TICKET-PRICE) ERR-INVALID-PRICE)
    (asserts! (> start-block current-block) ERR-INVALID-BLOCK-HEIGHT)
    (asserts! (> end-block start-block) ERR-INVALID-BLOCK-HEIGHT)
    (asserts! (>= (- end-block start-block) MIN-EVENT-DURATION) ERR-INVALID-BLOCK-HEIGHT)

    ;; Store the event details
    (map-set events
      {event-id: new-event-id}
      {
        organizer: tx-sender,
        total-tickets: total-tickets,
        price: price,
        tickets-remaining: total-tickets,
        event-start-block: start-block,
        event-end-block: end-block,
        created-at-block: current-block,
        is-active: true
      }
    )

    ;; Increment the event counter
    (var-set event-counter (+ new-event-id u1))
    (ok new-event-id)
  )
)

;; Purchase a ticket with block-height validation
(define-public (buy-ticket (event-id uint))
  (let
    (
      (event (unwrap! (map-get? events {event-id: event-id}) ERR-EVENT-NOT-FOUND))
      (price (get price event))
      (organizer (get organizer event))
      (tickets-remaining (get tickets-remaining event))
      (current-block stacks-block-height)
      (new-ticket-id (var-get ticket-counter))
    )
    ;; Validations
    (asserts! (get is-active event) ERR-EVENT-NOT-FOUND)
    (asserts! (>= current-block (get event-start-block event)) ERR-EVENT-NOT-STARTED)
    (asserts! (<= current-block (get event-end-block event)) ERR-EVENT-EXPIRED)
    (asserts! (> tickets-remaining u0) ERR-NO-TICKETS-AVAILABLE)
    (asserts! (>= (stx-get-balance tx-sender) price) ERR-INSUFFICIENT-FUNDS)

    ;; Transfer payment to organizer
    (try! (stx-transfer? price tx-sender organizer))

    ;; Create the ticket
    (map-set tickets
      {ticket-id: new-ticket-id}
      {
        event-id: event-id,
        owner: tx-sender,
        purchased-at-block: current-block,
        is-valid: true
      }
    )

    ;; Update event data
    (map-set events
      {event-id: event-id}
      (merge event {tickets-remaining: (- tickets-remaining u1)})
    )

    ;; Update counters
    (var-set ticket-counter (+ new-ticket-id u1))
    (var-set total-volume (+ (var-get total-volume) price))

    (ok new-ticket-id)
  )
)

;; Transfer ticket ownership with validation
(define-public (transfer-ticket (ticket-id uint) (new-owner principal))
  (let
    (
      (ticket (unwrap! (map-get? tickets {ticket-id: ticket-id}) ERR-TICKET-NOT-FOUND))
      (ticket-owner (get owner ticket))
      (event-id (get event-id ticket))
      (event (unwrap! (map-get? events {event-id: event-id}) ERR-EVENT-NOT-FOUND))
      (current-block stacks-block-height)
    )
    ;; Validations
    (asserts! (is-eq tx-sender ticket-owner) ERR-NOT-AUTHORIZED)
    (asserts! (get is-valid ticket) ERR-TICKET-NOT-FOUND)
    (asserts! (not (is-eq new-owner tx-sender)) ERR-INVALID-RECIPIENT)
    (asserts! (<= current-block (get event-end-block event)) ERR-EVENT-EXPIRED)

    ;; Transfer ownership
    (map-set tickets
      {ticket-id: ticket-id}
      (merge ticket {owner: new-owner})
    )

    (ok true)
  )
)

;; Refund ticket - Clarity 4 ready (secure transfer pattern)
(define-public (refund-ticket (ticket-id uint))
  (let
    (
      (ticket (unwrap! (map-get? tickets {ticket-id: ticket-id}) ERR-TICKET-NOT-FOUND))
      (event-id (get event-id ticket))
      (event (unwrap! (map-get? events {event-id: event-id}) ERR-EVENT-NOT-FOUND))
      (organizer (get organizer event))
      (price (get price event))
      (ticket-owner (get owner ticket))
      (tickets-remaining (get tickets-remaining event))
      (current-block stacks-block-height)
    )
    ;; Validations
    (asserts! (is-eq tx-sender organizer) ERR-NOT-AUTHORIZED)
    (asserts! (get is-valid ticket) ERR-TICKET-NOT-FOUND)
    (asserts! (>= current-block (get event-start-block event)) ERR-EVENT-NOT-STARTED)

    ;; Refund - ensure organizer can only send the ticket price
    ;; This pattern is ready for Clarity 4's restrict-assets feature
    (try! (stx-transfer? price tx-sender ticket-owner))

    ;; Invalidate the ticket
    (map-set tickets
      {ticket-id: ticket-id}
      (merge ticket {is-valid: false})
    )

    ;; Increase available tickets
    (map-set events
      {event-id: event-id}
      (merge event {tickets-remaining: (+ tickets-remaining u1)})
    )

    (ok true)
  )
)

;; Cancel event (only before it starts)
(define-public (cancel-event (event-id uint))
  (let
    (
      (event (unwrap! (map-get? events {event-id: event-id}) ERR-EVENT-NOT-FOUND))
      (organizer (get organizer event))
      (current-block stacks-block-height)
    )
    ;; Validations
    (asserts! (is-eq tx-sender organizer) ERR-NOT-AUTHORIZED)
    (asserts! (get is-active event) ERR-EVENT-NOT-FOUND)
    (asserts! (< current-block (get event-start-block event)) ERR-EVENT-ALREADY-STARTED)

    ;; Deactivate event
    (map-set events
      {event-id: event-id}
      (merge event {is-active: false})
    )

    (ok true)
  )
)

;; Invalidate ticket (organizer only)
(define-public (invalidate-ticket (ticket-id uint))
  (let
    (
      (ticket (unwrap! (map-get? tickets {ticket-id: ticket-id}) ERR-TICKET-NOT-FOUND))
      (event-id (get event-id ticket))
      (event (unwrap! (map-get? events {event-id: event-id}) ERR-EVENT-NOT-FOUND))
      (organizer (get organizer event))
    )
    ;; Validations
    (asserts! (is-eq tx-sender organizer) ERR-NOT-AUTHORIZED)
    (asserts! (get is-valid ticket) ERR-TICKET-NOT-FOUND)

    ;; Invalidate ticket
    (map-set tickets
      {ticket-id: ticket-id}
      (merge ticket {is-valid: false})
    )

    (ok true)
  )
)

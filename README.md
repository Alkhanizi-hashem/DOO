# Service Triage Decision Desk

A static working prototype for deciding how to handle five incoming business requests when staff, appointment slots, approval limits, VIP data, and a knowledge base are constrained.

## What It Does

The screen prioritizes incoming requests and shows the decision fields needed by the business:

- Priority
- AI confidence
- Recommended action
- Owner
- Suggested response
- Reason

It also explains what may happen if a request is delayed and what the business could lose.

## Current Scenario

The prototype is preloaded with five requests:

1. VIP booking canceled
2. New customer wants earliest slot today
3. Angry customer charged twice
4. Simple pricing question
5. Urgent issue with threat of bad review

The default operating constraints are:

- 2 staff members available
- 3 appointment slots left today
- Refunds above $150 need manager approval
- VIP list is available
- Knowledge base is available

## How To Run

No build step or server is required.

Open `index.html` directly in a browser:

```text
/home/hasehm/Desktop/DOO/index.html
```

## How To Use

1. Adjust the top controls for staff available, slots left today, and refund approval limit.
2. Toggle VIP list or knowledge base availability in the Rules panel.
3. Select any request in the Priority Queue.
4. Edit request details such as urgency, customer emotion, reputation risk, refund amount, and AI confidence.
5. Review the generated decision:
   - Priority
   - AI confidence
   - Recommended action
   - Owner
   - Suggested response
   - Reason
6. Use `Copy Plan` to copy the full triage plan.
7. Use `Copy Message` to copy the selected request's customer response and internal handoff note.

## Decision Logic

The app calculates a precise priority score from weighted business signals:

- Base queue weight
- Urgency
- Customer emotion
- Reputation risk
- Request type
- VIP priority
- Manager approval requirement
- Appointment slot pressure
- AI containment discount

The score is not only mathematical. The explanation also considers real operational risk, including:

- Bad review or public complaint risk
- Chargeback or payment trust risk
- VIP relationship damage
- Lost same-day booking revenue
- Whether AI can resolve the issue without using staff
- Whether a manager must approve the action

## Routing Rules

- High-risk emotional issues may be assigned to staff.
- Refunds above the approval limit go to the manager.
- Simple, low-risk questions can be resolved by AI from the knowledge base.
- New bookings can be handled by AI when confidence is high and slots are available.
- VIP recovery is assigned to staff when capacity is available.

## Files

- `index.html` - page structure and decision screen markup
- `styles.css` - responsive UI styling
- `app.js` - request data, scoring model, routing logic, explanations, and copy actions

## Notes

This is a prototype. It uses local browser storage to remember edits. Press `Reset` in the UI to restore the default scenario.

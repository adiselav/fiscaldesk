# Data standards

Scope: Firestore documents and monetary values. Cite rule IDs (`DATA-<n>`) in plans, critiques and reviews.

## DATA-1. Keep transactions linked to accounts of the same owner

Verify the parent and write the child in one Firestore transaction. Check for linked records and delete an account atomically to prevent orphaned records. Save the account name at entry time for historical display.

```text
Rename a1 from Alpha to Beta: existing entries keep the label Alpha.
Delete a1 while transaction t1 references it: reject with 409.
Move t1 to a2: verify ownership of both accounts and copy the name of a2.
```

Source: [PWCC Firestore](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/firebase/cloud-firestore) and [Architecture](../ARCHITECTURE.md)

## DATA-2. Store integer minor units and separate RON, EUR and USD totals

Parse decimal digits into safe integers and reject excess precision. Group by currency and operation to avoid adding unlike units. Keep gross amounts, fees and tax withheld separate so the user can reconcile each statement.

```text
Dividend: 12.30 USD gross, 1.23 USD withheld -> 1230 and 123 minor units
Interest: 20.00 RON gross -> 2000 minor units in a different group
Sale: 80.00 EUR gross -> 8000 minor units of proceeds, gain unknown
Input: 0.005 EUR -> reject without rounding
```

Source: [Architecture](../ARCHITECTURE.md)

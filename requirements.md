# SplitFair requirements

SplitFair splits a group's shared bills fairly, down to the last cent, and tells
everyone who pays whom. It runs in the browser with no server and no sign-up.

TraceLoop checks this file on every pull request. Each criterion below is kept
only when a passing test whose name carries its ID proves it, for example
`test('REQ-2.1 ...')`. Money is always stored in whole cents.

## REQ-1 Build the group and its expenses
Why: every split is only as good as the names and amounts typed in.

- REQ-1.1 WHEN a person is added with a blank name, THE SYSTEM SHALL reject it with the message "Name is required".
- REQ-1.2 WHEN a person is added with a name already in the group, ignoring case, THE SYSTEM SHALL reject it with the message "Name already in group".
- REQ-1.3 WHEN a group already has 20 people, THE SYSTEM SHALL refuse to add another person.
- REQ-1.4 WHEN an amount is typed with more than 2 decimal places, THE SYSTEM SHALL reject it with the message "Use at most 2 decimals".
- REQ-1.5 WHEN an amount is 0, negative or not a number, THE SYSTEM SHALL reject it with the message "Enter an amount above 0".

## REQ-2 Split one expense fairly
Why: a split that loses or invents a cent, or always charges the same person extra, is not fair.

- REQ-2.1 WHEN an expense is split equally, THE SYSTEM SHALL give every person a whole-cent share and make the shares add up to the exact total.
- REQ-2.2 WHEN an equal split leaves extra cents, THE SYSTEM SHALL give 1 extra cent each to the people listed first.
- REQ-2.3 WHEN an expense is split by shares, THE SYSTEM SHALL split it in proportion to each person's shares and give leftover cents to the largest remainders.
- REQ-2.4 WHEN exact amounts do not add up to the total, THE SYSTEM SHALL reject the split and name the difference in cents.
- REQ-2.5 WHEN percentages do not add up to 100, THE SYSTEM SHALL reject the split.

## REQ-3 Settle up
Why: people want to know who pays whom, in as few payments as possible.

- REQ-3.1 WHEN balances are worked out, THE SYSTEM SHALL give each person what they paid minus what they owe, and the balances SHALL add up to 0.
- REQ-3.2 WHEN payments are suggested, THE SYSTEM SHALL clear every balance with at most 1 fewer payment than the number of people.
- REQ-3.3 WHEN every balance is 0, THE SYSTEM SHALL show the message "All settled up".

## REQ-4 Keep the group between visits
Why: a trip's expenses are added over days, so closing the tab must not lose them.

- REQ-4.1 WHEN the page is opened again, THE SYSTEM SHALL restore the people and expenses saved in this browser.
- REQ-4.2 WHEN the saved data cannot be read, THE SYSTEM SHALL start an empty group and show the message "Saved data was unreadable, so a new group was started".

## REQ-5 Share the result
Why: the group chat is where people actually settle up.

- REQ-5.1 WHEN the summary is copied, THE SYSTEM SHALL produce plain text with 1 line per suggested payment, written as "Asha pays Ben ₹120.50".

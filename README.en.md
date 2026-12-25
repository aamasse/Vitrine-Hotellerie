# A sales assistant for hotels and event venues

[Français](README.md) · **English** · [Contact me](#contact-me)

It reads wedding, seminar and stay enquiries, spots what's missing or could be a problem, and prepares a reply.
The team reviews, decides and sends.

**[Try the demo](https://aamasse.github.io/Vitrine-Hotellerie/)**: it opens in your browser, with nothing to install. The demo is in French.

![Demo screen, in French: a wedding enquiry, the capacity warning and the draft reply](images/demonstration.png)

The venue, guests and dates shown here are fictional.

## What it's for

| Common situation | What the assistant does |
|---|---|
| An enquiry arrives on a Saturday, in the middle of service | It prepares a draft, ready to review |
| The message gives no exact date or number of guests | It asks the right questions, three at most |
| The group is too large for the room | It flags this before anything is promised |
| The date is already taken in the calendar | It flags this before the reply goes out |
| The client doesn't answer | It suggests follow-ups, cancelled as soon as they reply |

## Its rules

- **Nothing is sent automatically.** A person approves every text. Any change cancels the approval.
- **No made-up prices or availability.** Whatever is missing becomes a question.
- **Read-only calendar.** The assistant never creates or changes a booking.

## The path of an enquiry

```mermaid
flowchart LR
  A[Email or form] --> B[Enquiry is read]
  B --> C[Checks: capacity, calendar, missing details]
  C --> D[Draft]
  D --> E{Team review}
  E -- needs changes --> D
  E -- approved --> F[Sent by the team]
  F --> G[Tracking and follow-ups]
```

## Try the demo

[Open the demo](https://aamasse.github.io/Vitrine-Hotellerie/). There's nothing to install, and nothing you type is sent anywhere.

You can edit the incoming message: paste an enquiry **in French** and see what the assistant understands.

## Estimate what's at stake

[What do unanswered enquiries cost you?](https://aamasse.github.io/Vitrine-Hotellerie/calculateur/) Enter five numbers to get a rough estimate. The
calculator is in French. Your numbers stay in your browser.

## What's published here

This demo runs on simple rules, without AI. It follows the principles of a tool designed for a venue in France that
hosts stays and events. That tool uses AI models. Its code and data remain private.

To run the tests, with Node.js: `node --test tests/`

## Contact me

Do you run a hotel or an event venue? Write to me in English or French: Adrien Amasse,
[amasse.adrien@gmail.com](mailto:amasse.adrien@gmail.com).

## Rights

© 2026 Adrien Amasse. All rights reserved. The code is visible for information only. Reusing it requires written permission.

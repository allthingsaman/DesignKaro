# Conversational FAQ

The page is the questions people really ask, in the order they ask them, each answered plainly
under it. It reads like an honest interview with the business.

## Use it when

- **Kinds of site:** clinics and therapists, lawyers and accountants, schools and courses, insurance,
  a product that meets doubt (privacy, price, switching cost), a regulated field, a first-time buyer's
  guide. Also as one section near pricing on any site.
- **Material it needs:** six to twelve real questions, from the owner, their emails, calls or reviews,
  and their real answers. Questions the owner never hears do not belong.
- **Not for:** a page whose job is to show (a portfolio, a menu); there the pictures answer.

## Structure

1. **Header** · Edge or Minimal, with the one action.
2. **Hero** · a plain h1 naming the business and the place (`layout.md` § 3), then the first
   question people ask set large, its short answer right under it, and the action in its working
   form ("Book a first session", the number to tap).
3. **The questions** · grouped by the visitor's order of doubt: what is it, is it for me, what does
   it cost, how does it start, what if it goes wrong. Each question an `<h2>` or a `<summary>`,
   each answer one or two short paragraphs, with a link where it leads somewhere.
4. **One object in the long answers** · a price table under "What does it cost?", a short numbered
   list under "How does it start?", a map link under "Where are you?". No more than one per answer.
5. **The person behind the answers** · name, role, a photo slot, how to reach them.
6. **The action** · after the last question, with when they will hear back if the owner gave a
   response time.
7. **Footer** · the practical facts.

## Hero, nav and footer

- **Hero:** Statement (the first question set large under a plain h1), Column (question and answer
  as the first lines of one narrow column) or Counter (the number to tap or the booking, beside the
  first answer).
- **Nav:** Edge or Minimal.
- **Footer:** Statement (one closing line and the contact), Facts for a clinic or office, or
  Colophon.

## Rhythm and spacing

- Hairline rules between questions, or none and a change of paper between groups; pick one.
- Questions at `--step-2`, answers at body size and the measure; `--space-s` between a question and
  its answer, `--space-2xl` between pairs.
- Open answers by default when there are fewer than eight; use `<details>` when there are more.

## On phones

- One column. `<details>` rows with 44px tall summaries, the whole row tappable.
- Tables inside answers turn into stacked rows.
- The action stays reachable: in the header and after the last group.

## AI tells it risks

- **Invented questions that are really sales lines** ("Why are we the best?") → only questions
  people asked.
- **Vague answers** ("It depends on your needs") → a fact, a price, a time, a yes or no.
- **An accordion of fifteen closed rows** → show the important answers open; group the rest.
- **Animated plus icons spinning** → a plain marker that turns, with `--dur-2`.

## Skeleton

```html
<main id="main" class="container">
  <section class="hero faq-hero">
    <h1>Physiotherapy clinic in Aundh, Pune</h1>
    <p class="first-q">Do I need a referral to see you?</p>
    <p>No. Book directly; we will ask for any reports at the first session.</p>
    <a class="btn" href="/book">Book a first session</a>
  </section>
  <section class="section faq" aria-labelledby="cost">
    <h2 id="cost">Cost and time</h2>
    <details open>
      <summary><h3>What does a session cost?</h3></summary>
      <p><span data-slot="price of a 50-minute session">₹ …</span> for 50 minutes. Paid after the session.</p>
    </details>
    <details>…</details>
  </section>
  <section class="section">…who answers: name · role · photo slot · contact…</section>
</main>
```

```css
.faq-hero { padding-block: var(--section); max-width: 40rem; }
.first-q { font-family: var(--font-display); font-size: var(--step-4); margin-block: var(--space-l) var(--space-s); }
.faq details { border-top: var(--rule) solid var(--line); padding-block: var(--space-l); }
.faq summary { cursor: pointer; min-height: 2.75rem; list-style: none; }
.faq summary h3 { display: inline; font-size: var(--step-2); }
.faq details > p { margin-top: var(--space-s); }
```

*Origin: adapted from Hallmark (MIT, Copyright (c) 2026 Hallmark contributors), macrostructure 06 "Conversational FAQ".*

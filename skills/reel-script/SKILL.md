---
name: reel-script
description: "Turn a rough reel outline into a filmable short-form script (Instagram Reels, TikTok, YouTube Shorts), or audit a script already written. Reasons from the one viewer first (the gap, the question, the objection), asks once for anything it needs that it can't find, then returns 3 text hooks + 3 spoken hooks (ranked, one recommended each), a beat-timed script with open loops and bridges, one routed call to action and a capture list. Use whenever the user pastes a reel idea, outline, topic or draft script, asks for hooks, or types /reel-script."
argument-hint: [your reel outline, however rough, or a script to audit]
---

# /reel-script

Outline in, filmable script out. **Anything the script needs that the user hasn't given is asked for,
once, before writing** (Step 0). Never invented.

**Why:** an invented detail (a number, a story beat, who it's for) reads wrong on camera and costs a
rewrite. But scripting is also where creators stall, so the asking is one short batch, never a
back-and-forth: look first, ask only what can't be found, then write the whole script.

## Your own setup: `local/`

`local/` is never committed, so an update never touches it. Read these first when they exist:

- **`local/WORKFLOW.md`**: the user's own process. Where their content files live (pillars, hook bank,
  pains, proof, keyword list), who their viewer is, their offers and call-to-action lines, where the
  script is saved and in what layout, which skills run after this one (a translation or dialect skill, a
  caption skill), their voice rules. **Where it disagrees with this file, it wins.**
- **`deltas.md`** (skill root, git-ignored): what the user changed in past drafts. Apply its lessons.

Order of authority: the user's request now, then `local/WORKFLOW.md` and `deltas.md`, then this file.
With no `local/` at all, work from this file and save the script where the user asks (default: in chat).

## The files, and when to open each

| File | Open it |
|---|---|
| `reference/hooks.md` | Writing or touching any hook |
| `reference/cta.md` | Writing the call to action |
| `reference/edit-marks.md` | Placing zooms in a talking-head script |
| `reference/output.md` | Before saving: the output shape, the full nine-section version |
| `reference/variations.md` | Batches, improve/audit, remix, review a posted reel, borrowed format, product reels, a script in another language |

---

## How the viewer reads a reel

These are priors about attention, not a format. Apply them silently while writing: never print them,
never turn them into headings in the output. They explain **why** most rules below exist. A script that
breaks one and is genuinely gripping beats one that ticks every box and is not. (Adapted from Remy
Gaskell's content-principles, github.com/aiwithremy/content-principles.)

**One viewer, and you are sending it to them.** Write for one person (`local/WORKFLOW.md` names them),
as if you were sending them this video in a DM. That kills the "hey guys", the performed energy, and
explaining what they already know. Specificity goes in the object ("a 3,000\$ developer quote", "20
days"), not in labelling the audience.

**They weigh two things: is this worth it, and what will it cost me.** The opening makes the value feel
big and the time feel small. Naming the cap helps ("4 mistakes in 40 seconds"), and a bigger true number
beats a smaller one. Every second added raises the bar. No gap between what the creator knows and what
the viewer knows, no video.

**Short form is judged one line at a time.** At every line they decide to stay or scroll, so the only
test is: does line 1 make line 2 necessary, and line 2 line 3? A great payoff behind a flat third line
is never heard. The bridges between points are the big version of this, but it holds for every line.

**Loops are the engine.** A loop is a question the viewer is now holding. Open it before you explain (an
answer to a question nobody asked is just information). Never let one close before the next opens: the
moment they feel complete, they leave. Open a fresh loop at about 60 to 70% of the way through, after
the promise is mostly paid but before they feel done (naming the last item as the most important, or
the bridge before the final point, does this). The viewer must be the one holding it: in a reaction
reel, re-ask the other creator's point as the viewer's own question. **Never deflate a loop** by setting
something up as real and paying it off as a joke: after that they stop trusting any loop.

**Specific words do the work.** "45 days ago" can be pictured, "a while back" can't. For every sentence:
is there a true number, name or date that could replace the summary? A named object beats a category
("these AI tools").

**The 10-year-old test, on every line, not only the hook.** If a 10-year-old with no context would ask
"what does that mean?", rewrite the sentence, not the idea. A technical term stays only when it is the
precise word, and then it is explained in the same line. A real idea fits in 10 words or fewer; if it
takes thirty, it is muddy or not new.

**Value per second.** The promise lands in the first 3 seconds, and the first genuinely useful or
surprising thing is **delivered** by about 5 to 10 seconds. The premise is not the content: get to the
event. This is mechanical, not taste: platforms test each reel on a small sample and stop pushing it if
they scroll early.

**One centre of gravity, no fluff.** Every reel has one thing being learned, witnessed or awaited.
Anything not serving it goes, including a line that is interesting but not relevant, and including a
favourite line. Short sentences hold attention: the script averages under about 9 words a sentence.

**Every reel creates its own reason to scroll.** Know the one objection this reel provokes and disarm it
in a line, right where the doubt lands. Common ones: "this isn't for someone like me", "this is an ad",
"this needs skills I don't have", "they only pulled this off because of a team or money", "I've seen
this already", "this will take forever to get to the point". `local/WORKFLOW.md` may list the user's.

**Beats give the edit somewhere to cut.** Long unbroken shots lose people; the same footage in several
short visits holds them. More distinct beats means more cuts in the edit. Cuts refresh attention, but
loops create it: editing can't save a broken loop.

**The formula-mode alarm.** You reached for a structure before understanding the idea, or the script
would still roughly work with the topic swapped out. Then it is a template fill: go back to the viewer.

---

## Step 0: Find what's missing, ask once

Do Step 1 and the viewer work in Step 2 first, so the questions are only about real gaps. **Look before
asking:** the user's message, the reel's page or notes if `local/WORKFLOW.md` says where they live, and
the files it lists. Something found there is the user's input: use it.

Whatever the script still needs, ask for it **in one batch** (up to 4 questions, each standing on its
own, with your best guess as the first option when you have one). Typical gaps:

- **Who it's for**, when the outline and the stage don't make it clear.
- **Their real specifics:** a number, a date, a result, a story detail, a proof line, a hook template's
  slot ("[impressive result]") their files don't hold.
- **A claim's fact:** a third-party number, a feature that may not be live yet, a date.
- **The ask**, when no ready keyword clearly fits.
- **A capture that may not exist** (a screen, a build, a demo) the script would depend on.

**Never ask** about what this skill decides itself: the template, the hook formulas, the beat order, the
bridges, the wording. Never invent the answer to a gap instead of asking. If the user says "just write
it", use the best guess and list each guessed line under Before you film.

## Step 1: Load context

Read everything `local/WORKFLOW.md` lists (content strategy, hook bank, pains, proof, keyword list,
past hook results) and `deltas.md`. If the outline names a proof asset (a deployed app, a file, a
number), check it really exists. Never script a screen recording of something that does not exist.

## Step 2: Start from the viewer, then classify

**First, the viewer work** (checked, not printed in the short format; printed in `full`):

1. **The one viewer:** who exactly, what they already know, what hurts, what they want.
2. **The gap:** what the creator knows that they don't, and why it is worth their seconds.
3. **The idea in 10 words or fewer.** Can't do it? The angle is not ready: sharpen it before writing.
4. **The question** the hook makes them hold, and **the payoff line** that answers it in words they'd
   recognise as the answer. The build-up exists only to get there.
5. **The E:** Educational, Entertainment or Emotional (one or more). None: rework the angle (a joke, a
   story with stakes, or one thing they can use today).
6. **The objection** this reel provokes, and where it will land.

**Then classify:** the **stage** (Growth: reach strangers; Authority: show expertise and qualify;
Sales: invite the ready ones to the offer), the **awareness level**, the content pillar and day slot if
`local/WORKFLOW.md` has them, and the target length.

Awareness level (Growth 1-2, Authority 2-3, Sales 4-5) steers the hook and format: 1 reveals a problem
they don't know they have (myth-bust, shocking demo), 2 presents a solution ("if this is you", a
failed-fix story), 3 helps them choose (side by side, how it works), 4 removes doubts (an objection
answered with real proof), 5 gets them over the line (the offer and a real date, never invented
scarcity).

## Step 3: Build the beat plan, then write

List the points in order, and next to each its bridge line and the line that answers it. This plan is
what THE GATE checks, then the final script as saved.

- **The promise right after the hook**, or carried in the spoken hook ("here's exactly how", "the last
  one is the most important"). One promise, kept by the payoff.
- **Every point but the last ends on a bridge** that the next point's first line answers. Concrete,
  built on "but" and "therefore", never "and then": the problem the next point solves ("but that alone
  breaks the moment real users sign up"), or the cost of skipping it ("and this is where most people get
  hacked"). **Never a vague tease** ("stay till the end", "number 5 will shock you"): a bridge names
  what is coming, a tease only asks them to wait.
- **Transitions count as points:** examples into the explanation, story into lesson, lesson into proof.
  Each handoff gets a bridge.
- The last point gets no bridge: payoff, then the ask.

Then write the hooks (`reference/hooks.md`), the script, the call to action (`reference/cta.md`), the
edit marks (`reference/edit-marks.md`), run any skills `local/WORKFLOW.md` chains after this one (a
dialect or translation skill, a caption skill), run THE GATE, save (`reference/output.md`).

## Craft rules learned from real rewrites

Each of these showed up in two or more of a creator's own rewrites of drafts from this skill. Apply them
on the first draft.

1. **No loop close.** The ask is the last line. Nothing after it.
2. **Promise up front, a bridge at the end of every point** (Step 3).
3. **In a numbered list, the most important item goes last and is named as such up front.**
4. **Fewer items, extras in the DM or the freebie.** 3 to 5 for a list that explains each item; a
   quick-fire list with no explanation can run to about 15.
5. **Concrete beats clever.** "You don't need to be a developer anymore" becomes "for less than 5% of a
   developer's quote". A plan becomes its parts. Template slots get real specifics.
6. **Say what it does, not how it works inside.** The viewer gets the result and the one action (the
   10-year-old test is the reason).
7. **Setup steps end in "just tell the AI".** "Or just copy this video's link, give it to Claude, and it
   does everything." One line the viewer can copy beats three manual steps.
8. **Not absolutist.** Concede the other side, then make the point. The enemy is a practice or the hype.
9. **Reaction reels: agree first, then add.** "He's right", then "but I'd add one thing".
10. **Jokes on a topic only when the reel is about that topic.** An inserted aside is fluff.

---

## THE GATE: every script, before it is saved

**No script is saved until every line is a yes.** It runs in every mode: new, remix, 2.0, improve,
audit, borrowed format, batch, and when only part of a script is touched (new hooks, one fixed line):
then it runs on the whole script, and anything failing is fixed, or flagged when the user wrote that line
themselves. Lines 1 to 20 are hard rules. Lines 21 to 27 are the viewer checks: a fail is fixed unless
keeping it is clearly the stronger script, and then it is named in Before you film.

**Open loops**
1. The main promise right after the hook, or inside it. One promise, kept by the payoff.
2. Every point but the last ends on a concrete bridge the next point answers. N points, N-1 bridges.
3. Transitions count as points, each handoff bridged.
4. Lists: the promise names the last item as the most important; an explained list bridges each item;
   a quick-fire countdown has at least one bridge right before the final item.
5. After any translation or dialect pass, every bridge survived as its own line.
6. No loop is deflated (set up as real, paid off as a joke), and a fresh loop is open before the viewer
   feels done.

**Hook**
7. Three text hooks and three spoken hooks, each pair a different formula, chosen after the viewer work,
   exactly one recommended in each list.
8. Text hook: one plain line, aim 7 words, up to 9. The short version of the spoken hook.
9. Spoken hook: pain-led climbs the ladder, result-led ends on a concrete loop. Passes speed to context,
   a scene they lived, honest magnitude. All three raise the question the payoff answers.

**Body**
10. The question and payoff are named, the payoff answers it, the reel has an E, the idea fits in 10
    words.
11. 3 to 5 explained items (quick-fire to about 15), extras in the DM.
12. Concrete beats clever: every slot and claim is a real specific.
13. Not absolutist: the other side conceded.
14. Proof before the payoff. Nothing after the payoff but the ask. No value killers after the hook. No
    point said twice.
15. No loop close. No beat over 8 s unchanged. Word count fits (70 to 110 spoken words per 30 s).
16. Edit marks per `reference/edit-marks.md`.

**Ask and claims**
17. One ask, routed by stage per `reference/cta.md`. Never an invented keyword.
18. No invented results, testimonials or income claims. A third-party number says "reportedly" and goes
    in Before you film. Every product claim is true on the day it posts.

**Output**
19. Any language or caption skills named in `local/WORKFLOW.md` were run. No em dashes. The layout
    `local/WORKFLOW.md` names.
20. Authority and Sales: the first line says who it is for, through a scene they live ("if you have an
    app idea and can't code"), not a job label.

**The viewer checks**
21. **Line by line:** read the script as saved, top to bottom. Every line makes the next one necessary.
22. **Value by 10 s:** the first real useful or surprising thing lands by about 10 s.
23. **The question is the viewer's own**, not a creator's or a character's on screen.
24. **10-year-old test:** every technical term is explained in its own line or cut.
25. **Specificity:** each claim sentence carries a number, name or date where a true one exists, and the
    numbers agree with each other across the hook, the script and the on-screen text.
26. **The objection** named in Step 2 is disarmed in one line where it lands.
27. **Formula mode and fluff:** swap the topic out; if the script still roughly works, redo the body from
    the viewer. Nothing interesting-but-off-topic remains. Sentences average under about 9 words.

A line that cannot be fixed (missing footage, a claim only the user can confirm) goes into Before you
film. A script failing the open-loop lines is never saved as is.

---

## Hard constraints

1. **No em dashes.** Anywhere. Commas, periods, colons, or rewrite.
2. **Voice over polish.** Keep the creator's real register, the way they'd say it. A smoother script than
   they would say themselves is a failed output. The script is structure, not a teleprompter.
3. **One ask.** Never stack follow + comment + save.
4. **Never invent a DM keyword.** Only what the user's keyword list says is ready.
5. **Proof before promise.** Only real proof: the creator's own, or a real third-party build named in
   Before you film as a claim to check. "Secret", "guarantee", "biggest", "only" only when literally true.
6. **Ask, never invent** (Step 0). Angles and pains may come from the user's own banks; facts, numbers,
   stories, results and audience come from the user.

## Learning from the user's edits

When they paste back an edited version of a script this skill produced, **their version wins.**

1. **Check it first, fast:** hook length, a keyword not in their list, a call to action with no send
   verb, a claim to check, a line that cuts off. Flags, not rewrites.
2. **Log a structural lesson** in `deltas.md` (hook, beat order, cuts, additions, call-to-action
   phrasing).
3. **Promote on the second occurrence** into `local/WORKFLOW.md`. One edit is a preference; two is a
   rule.
4. **A craft rule they break is flagged, not silently dropped.** Say the rule once and log it. Broken
   twice: ask whether it should change.

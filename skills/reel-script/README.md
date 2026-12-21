# reel-script

*Part of [husein-skills](https://github.com/huseinaa/husein-skills), all my Claude Code skills in one repo.*

A Claude Code skill that turns a rough reel idea into a script you can film: Instagram Reels, TikTok or
YouTube Shorts. It's the skill I script every one of my reels with.

It doesn't hand Claude a template to fill. It starts from the one person watching (what they already
know, what they want, what makes them scroll), then builds the hooks and the script around the one
question that person is holding.

---

## What it does

1. **Asks once for what it can't find.** Before writing, it looks in your message and your own files. If
   something is still missing, like who the reel is for or a real number from your work, it asks you, all
   in one go. It never makes up a fact, a result or a story.
2. **Works out the viewer first:** the one person it's for, the gap between what you know and what they
   know, the idea in 10 words, the question the hook makes them hold, and the objection that would make
   them scroll.
3. **Writes 3 text hooks and 3 spoken hooks**, each from a different hook formula, and recommends one of
   each. The text hook is the short line on screen, the spoken hook is the first thing you say.
4. **Writes the script with open loops:** the promise right after the hook, and a bridge at the end of
   every point that the next point answers. That's what keeps people watching past each point.
5. **Picks one call to action** based on what the reel is for: follow or comment for reach, a freebie
   keyword to qualify, your offer keyword to sell.
6. **Checks every script before it's saved** against a 27-line gate: open loops, hook, body, the ask,
   honest claims, and the viewer checks (does every line make the next one necessary? does the first
   real value land by 10 seconds? would a 10-year-old understand every line?).
7. **Learns from your edits.** Paste back the version you actually filmed and it logs what you changed.
   The same change twice becomes a rule.

It can also **audit a script you already wrote**, review a posted reel from its stats, remix a reel that
did well, or borrow the shape of a viral reel without copying its lines.

```
## Text hooks
A. 7 security holes to close before launch (list)
B. Claude Code won't close these for you (contrarian)
C. Is your AI app safe to launch? (question)

## Spoken hooks
A. ...
**A is the pick.** It names the number and caps the time cost.

## Script
[opening]
Text Hook: 7 security holes to close before launch
[hook zoom]
...
```

---

## What you need

- **Claude Code** (or another agent that reads skills, like Codex).
- Nothing else. No scripts, no API keys.

---

## Install

One line (needs [Node.js](https://nodejs.org)):

```
npx skills add huseinaa/husein-skills --skill reel-script -g
```

Or from a clone of this repo:

```
powershell -ExecutionPolicy Bypass -File install.ps1 reel-script      # Windows
./install.sh reel-script                                              # Mac / Linux
```

---

## Use it

Paste your idea, however rough:

```
/reel-script a reel about why AI-built apps break after the first 10 users
```

Or paste a script you wrote and ask it to audit it. Ask for `full` to see all the working (the viewer
read-back, a timed beat table, the capture list and the one place the script will lose people).

---

## Make it yours: `local/WORKFLOW.md`

The skill works out of the box, but it gets much better once it knows your setup. Create
`local/WORKFLOW.md` inside the skill's folder and write, in plain words:

- **Your viewer:** who your reels are for, and the objections they usually have.
- **Your files:** where your content pillars, hook ideas, audience pains and proof live.
- **Your keywords:** which DM keywords are live and what each one sends.
- **Your ask lines:** your exact follow line and your offer line.
- **Where scripts go:** a Notion page, a file, a doc, and the layout you want.
- **What runs after it:** a caption skill, a translation or dialect skill.
- **Your voice:** the words you use, and the ones you never say.

`local/` is never committed, so updating the skill never touches it. Your edits are logged in
`deltas.md` in the same folder, also never committed.

---

## Good to know

- **One opening is filmed.** You get three hook options, but you film one. Posting near-identical
  versions of a reel gets them flagged by Instagram as "similar to something you posted before".
- **No em dashes, one ask, no invented keywords, no invented results.** These are hard rules.
- **It's structure, not a teleprompter.** Say it your way on camera. If you're still fiddling after 25
  minutes, film the ugly version: a posted 6/10 beats an unposted 9/10.

---

## Credit

The viewer principles (one viewer, line 1 sells line 2, curiosity loops, the 10-year-old test, value per
second, the objection) are adapted, in my own words, from Remy Gaskell's
[content-principles](https://github.com/aiwithremy/content-principles). The rest comes from scripting
and rewriting my own reels.

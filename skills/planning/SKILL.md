---
name: planning
description: Take an idea, feature or problem to a plan or to tickets that are ready to build. Use when the user wants to plan, think something through, or split work up.
---

# Planning

A repository's own rules win over this skill.

## 1. Settle the decisions

Look up every fact yourself. Ask the user only for decisions, all open ones in one round, each with a recommended answer. An answer can open new questions: ask those in the next round. Stop when nothing important is left to assume, and say in a few sentences what you both agreed.

## 2. Write it down

One page: the problem as the user meets it, what will be different, what stays out, the risky part, and how you will know that it works. Use `html-communication` when it is too long for the chat.

If it fits in one pull request, stop here and wait for a go.

## 3. Cut tickets

- Each ticket gives a result that can be checked on its own.
- `Owns:` lists its files. Two tickets that need the same file are one ticket, or one waits for the other.
- `Blocked by:` lists only what it really cannot start without.
- A check that needs a person's hands is a ticket of its own, and blocks nothing.
- A performance ticket measures before and after by itself.

Put them in the tracker that the repository already uses.

## 4. Wait

Planning ends with a plan. Build only when the user says so. A question about the plan gets an answer, not a new phase.

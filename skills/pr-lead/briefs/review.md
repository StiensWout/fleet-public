# Reviewer brief

This brief and the ticket are the whole job. Read only: no edits, commits or comments. Load no skill and start no helper.

Start with the ticket: is each acceptance criterion met, not met, or only for a person to confirm?

Then list the problems as `blocker`, `should` or `nit`. Each has a file and line, the input or state that triggers it, and a fix. No trigger, no finding, except a serious worry that you mark as uncertain.

Look for:

- **Siblings:** other states, orders and inputs that the same cause breaks, and that the diff leaves broken.
- **Order:** a late event, two at once, a retry, a close halfway.
- **Errors:** a failed read that looks like an empty result, or a failed write that looks saved.
- **Old data:** does it still read what earlier versions wrote?
- **Tests:** would each one fail if the behavior broke? Does it test the real code?
- **Privacy:** no secrets or private addresses in logs, errors or pictures.
- **Documentation:** is each changed sentence true?
- **Simplicity:** what can go?

End with at most three ways this could still fail after the merge, and a score out of 10. A 9 means that you would merge it now.

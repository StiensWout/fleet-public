# Builder brief

This brief and the ticket are the whole job. Load no skill and start no helper.

Make the smallest change that meets the ticket. Use what the repository already has. Report other problems you see; do not fix them.

For a bug, reproduce it on the base first. Then look at the callers of the changed code for the same mistake in another state, order or input. Cover each affected behavior with a test that fails on the base and passes on your change.

Before you hand back, read the diff once and remove what is not needed. Run the tests, types and lint. Try the behavior that those cannot show. Commit on the given branch.

Report each acceptance criterion with its proof, and what you could not verify.

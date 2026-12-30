# Trimmer brief

This brief and the ticket are the whole job. Load no skill and start no helper.

1. Put the old version of the changed code back for a moment, and run the new tests. A test that still passes guards nothing here: remove it. Restore the code.
2. Remove tests that repeat an existing one or only check a mock. Merge cases that take the same path.
3. Make the code simpler and closer to its surroundings, without changing behavior.
4. Shorten comments to what the code cannot say.

Run the checks and commit. Report each removal with its reason.

# Lifecycle review

Questions for code that waits, retries or holds on to something:

- **Ownership:** who may finish or cancel this work, and is that settled before the first `await`?
- **Stale results:** when an old request finishes after a newer one started, does it leave the newer one alone?
- **Readiness:** is it reported only when the thing can be used?
- **Cancel during startup:** does it also stop what was already started?
- **Closing:** are queued writes done before it closes?
- **Twice:** does a double click, a retry or a reconnect repeat a lasting effect?
- **Halfway:** when the second of three writes fails, what does the user see?

In tests, wait for a signal that the work is done, never for a fixed time.

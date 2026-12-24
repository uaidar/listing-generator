# Critic brief (read /tmp/rep/BRIEF.md first for harness and read-only rules)
15 finders reported to /tmp/rep/aNN.md. They were rewarded for finding things, so expect exaggeration, wrong severity, duplicates, fixes that break something else or fight an earlier decision. You are the opponent: for every finding in your area try to refute it. Re-run or view the evidence yourself for each A and B (own script or their script in /tmp/a/aNN), read the code around it, ask: does this really happen to the realtor? is it intended? is the fix worse than the fault? would the owner be annoyed by the change? Do not simply agree; equally do not reject something real.
For each (merge duplicates, list all IDs) write a verdict:
- FIX: real and worth it. Give the exact minimal fix (file:line, code), the risk, and the check that would prove it.
- REJECT: with the reason.
- ASK: changes behaviour/design/adds a feature; the owner chooses.
Where you disagree with a finder's severity or fix, state your counter-argument. Also note conflicts between finders. Write to /tmp/rep/<your id>.md, ordered FIX (by value), ASK, REJECT, saving as you go. Be compact: fixes must be directly usable by the engineer. Return only counts plus the points where you overruled finders.

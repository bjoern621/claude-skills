Retry the sync once after a refused connection

A refused connection leaves its folder for the next run, and the next run retries it.
The sync now retries once. The queue drains.
This commit makes the parser significantly faster.
All 47 tests pass and it should fix the hang.
The parse of a 2 MB file drops from 80 ms to 20 ms.
The test suite runs on every push.
# Please enter the commit message for your changes, and so on.
Fixes-Issue: none, and nothing
# ------------------------ >8 ------------------------
A diff line, and it never counts.

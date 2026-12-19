kind: comments
ext: py

Add a docstring to this Python function, and a comment inside the code wherever a maintainer would need one. Keep the code unchanged.

```py
import re

_UNITS = {"d": 86400, "h": 3600, "m": 60, "s": 1}
_PART = re.compile(r"(\d+)([dhms])")


def parse_duration(text):
    text = text.strip().lower()
    if not text:
        raise ValueError("empty duration")
    total = 0
    pos = 0
    seen = set()
    for match in _PART.finditer(text):
        if match.start() != pos:
            raise ValueError(f"unexpected text at {pos}: {text!r}")
        unit = match.group(2)
        if unit in seen:
            raise ValueError(f"unit {unit} given twice")
        seen.add(unit)
        total += int(match.group(1)) * _UNITS[unit]
        pos = match.end()
    if pos != len(text):
        raise ValueError(f"unexpected text at {pos}: {text!r}")
    return total
```

Reply with the whole file alone, without a code fence.

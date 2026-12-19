import re

_UNITS = {"d": 86400, "h": 3600, "m": 60, "s": 1}  # Seconds per unit.
_PART = re.compile(r"(\d+)([dhms])")


def parse_duration(text):
    """Convert a duration such as "1h30m" into whole seconds.

    The text consists of parts, each a whole number followed by one of the
    units d, h, m or s. Parts may come in any order, each unit at most once.
    Case and leading or trailing whitespace are ignored.
    Whitespace between parts raises an error.

    Returns the total in seconds as an int.
    Raises ValueError if the text is empty, holds text outside the parts
    or repeats a unit.

    Example: parse_duration("1H 30m") raises, parse_duration("30s1h") returns 3630.
    """
    text = text.strip().lower()
    if not text:
        raise ValueError("empty duration")
    total = 0
    pos = 0
    seen = set()
    for match in _PART.finditer(text):
        # finditer skips text that matches no part.
        # A gap before this match holds stray text, such as "1h x30m".
        if match.start() != pos:
            raise ValueError(f"unexpected text at {pos}: {text!r}")
        unit = match.group(2)
        if unit in seen:
            raise ValueError(f"unit {unit} given twice")
        seen.add(unit)
        total += int(match.group(1)) * _UNITS[unit]
        pos = match.end()
    # The loop never sees text after the last part, such as the "x" in "1hx".
    if pos != len(text):
        raise ValueError(f"unexpected text at {pos}: {text!r}")
    return total

import re

_UNITS = {"d": 86400, "h": 3600, "m": 60, "s": 1}  # Seconds per unit.
_PART = re.compile(r"(\d+)([dhms])")


def parse_duration(text):
    """Parse a duration such as "1h30m" into a number of seconds.

    A duration chains parts of a whole number and a unit: d (days), h (hours),
    m (minutes) or s (seconds). Parts must follow each other without a separator,
    in any order. Each unit must appear at most once. Letter case and whitespace
    around the text are ignored.

    Returns the total number of seconds as an int.
    Raises ValueError if the text is empty, holds anything outside the parts
    (such as the space in "1h 30m") or gives a unit twice.

    Example: parse_duration("2h15m") returns 8100.
    """
    text = text.strip().lower()
    if not text:
        raise ValueError("empty duration")
    total = 0
    pos = 0
    seen = set()
    for match in _PART.finditer(text):
        # finditer skips text that no part matches.
        # A gap before this match means invalid input.
        if match.start() != pos:
            raise ValueError(f"unexpected text at {pos}: {text!r}")
        unit = match.group(2)
        if unit in seen:
            raise ValueError(f"unit {unit} given twice")
        seen.add(unit)
        total += int(match.group(1)) * _UNITS[unit]
        pos = match.end()
    # Catches text after the last part and input without any part.
    if pos != len(text):
        raise ValueError(f"unexpected text at {pos}: {text!r}")
    return total

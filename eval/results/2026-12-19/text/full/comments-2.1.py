import re

# Seconds per unit.
_UNITS = {"d": 86400, "h": 3600, "m": 60, "s": 1}
_PART = re.compile(r"(\d+)([dhms])")


def parse_duration(text):
    """Parse a duration such as "1h30m" into a whole number of seconds.

    The text must consist of parts, each made of digits followed by a unit:
    d (days), h (hours), m (minutes) or s (seconds).
    Parts may come in any order. Each unit may appear once.
    Upper case and whitespace around the text are accepted.
    Whitespace between parts raises ValueError.

    Example: parse_duration("1h30m") returns 5400.

    Raises ValueError if the text is empty, holds anything other than parts
    or gives a unit twice.
    """
    text = text.strip().lower()
    if not text:
        raise ValueError("empty duration")
    total = 0
    pos = 0
    seen = set()
    for match in _PART.finditer(text):
        # finditer skips text between matches. A gap before this match means stray characters.
        if match.start() != pos:
            raise ValueError(f"unexpected text at {pos}: {text!r}")
        unit = match.group(2)
        if unit in seen:
            raise ValueError(f"unit {unit} given twice")
        seen.add(unit)
        total += int(match.group(1)) * _UNITS[unit]
        pos = match.end()
    # Catches stray text after the last part or text without any part.
    if pos != len(text):
        raise ValueError(f"unexpected text at {pos}: {text!r}")
    return total

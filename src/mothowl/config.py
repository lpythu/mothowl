"""Zero-dependency JSON and subset-YAML loader for Mothowl manifests."""

import json
from pathlib import Path
from typing import Any


def _strip_comment(line: str) -> str:
    in_single = False
    in_double = False
    escaped = False
    for idx, ch in enumerate(line):
        if escaped:
            escaped = False
            continue
        if ch == "\\" and in_double:
            escaped = True
            continue
        if ch == "'" and not in_double:
            in_single = not in_single
        elif ch == '"' and not in_single:
            in_double = not in_double
        elif ch == "#" and not in_single and not in_double:
            if idx == 0 or line[idx - 1].isspace():
                return line[:idx].rstrip()
    return line.rstrip()


def _parse_scalar(raw: str) -> Any:
    val = raw.strip()
    if val == "" or val in ("null", "Null", "NULL", "~"):
        return None
    if val in ("true", "True", "TRUE"):
        return True
    if val in ("false", "False", "FALSE"):
        return False
    if (val.startswith('"') and val.endswith('"')) or (
        val.startswith("'") and val.endswith("'")
    ):
        if val.startswith('"'):
            try:
                return json.loads(val)
            except json.JSONDecodeError:
                return val[1:-1]
        return val[1:-1].replace("''", "'")
    if (val.startswith("[") and val.endswith("]")) or (
        val.startswith("{") and val.endswith("}")
    ):
        try:
            return json.loads(val)
        except json.JSONDecodeError:
            if val.startswith("[") and val.endswith("]"):
                inner = val[1:-1].strip()
                if not inner:
                    return []
                return [_parse_scalar(part) for part in _split_flow_list(inner)]
            return val
    try:
        if val.startswith("0") and len(val) > 1 and val[1:].isdigit():
            return val
        return int(val)
    except ValueError:
        pass
    try:
        return float(val)
    except ValueError:
        return val


def _split_flow_list(text: str) -> list[str]:
    parts: list[str] = []
    buf: list[str] = []
    in_single = False
    in_double = False
    for ch in text:
        if ch == "'" and not in_double:
            in_single = not in_single
        elif ch == '"' and not in_single:
            in_double = not in_double
        if ch == "," and not in_single and not in_double:
            parts.append("".join(buf).strip())
            buf = []
        else:
            buf.append(ch)
    tail = "".join(buf).strip()
    if tail:
        parts.append(tail)
    return parts


def _split_key_value(content: str) -> tuple[str, str] | None:
    in_single = False
    in_double = False
    for idx, ch in enumerate(content):
        if ch == "'" and not in_double:
            in_single = not in_single
        elif ch == '"' and not in_single:
            in_double = not in_double
        elif ch == ":" and not in_single and not in_double:
            if idx + 1 == len(content) or content[idx + 1].isspace():
                key = content[:idx].strip().strip('"').strip("'")
                rest = content[idx + 1 :].strip()
                return (key, rest)
    return None


def _parse_block(lines: list[tuple[int, str]], start: int, indent: int) -> tuple[Any, int]:
    if start >= len(lines):
        return (None, start)
    _, first = lines[start]
    if first == "-" or first.startswith("- "):
        items: list[Any] = []
        idx = start
        while idx < len(lines):
            cur_indent, text = lines[idx]
            if cur_indent < indent or not (text == "-" or text.startswith("- ")):
                break
            if cur_indent > indent:
                raise ValueError(f"unexpected indentation in list item: {text}")
            rest = text[1:].strip() if text.startswith("- ") else ""
            idx += 1
            if not rest:
                if idx < len(lines) and lines[idx][0] > indent:
                    val, idx = _parse_block(lines, idx, lines[idx][0])
                    items.append(val)
                else:
                    items.append(None)
                continue
            kv = _split_key_value(rest)
            if kv is not None:
                key, vraw = kv
                entry: dict[str, Any] = {}
                if vraw == "":
                    if idx < len(lines) and lines[idx][0] > indent:
                        entry[key], idx = _parse_block(lines, idx, lines[idx][0])
                    else:
                        entry[key] = None
                else:
                    entry[key] = _parse_scalar(vraw)
                if idx < len(lines) and lines[idx][0] > indent:
                    more_indent = lines[idx][0]
                    sub, idx = _parse_block(lines, idx, more_indent)
                    if not isinstance(sub, dict):
                        raise ValueError(f"expected mapping continuation after list item: {rest}")
                    entry.update(sub)
                items.append(entry)
            else:
                items.append(_parse_scalar(rest))
        return (items, idx)

    mapping: dict[str, Any] = {}
    idx = start
    while idx < len(lines):
        cur_indent, text = lines[idx]
        if cur_indent < indent:
            break
        if cur_indent > indent:
            raise ValueError(f"unexpected indentation in mapping: {text}")
        if text == "-" or text.startswith("- "):
            break
        kv = _split_key_value(text)
        if kv is None:
            raise ValueError(f"invalid mapping line: {text}")
        key, vraw = kv
        idx += 1
        if vraw == "":
            if idx < len(lines) and lines[idx][0] > indent:
                mapping[key], idx = _parse_block(lines, idx, lines[idx][0])
            else:
                mapping[key] = None
        else:
            mapping[key] = _parse_scalar(vraw)
    return (mapping, idx)


def parse_simple_yaml(text: str) -> Any:
    """Parse JSON or clean indentation-based YAML without external dependencies."""
    stripped = text.strip()
    if not stripped:
        return {}
    if stripped[0] in ("{", "["):
        return json.loads(stripped)
    prepared: list[tuple[int, str]] = []
    for raw in text.splitlines():
        cleaned = _strip_comment(raw)
        if not cleaned.strip():
            continue
        if cleaned.strip() == "---":
            continue
        indent = len(cleaned) - len(cleaned.lstrip(" "))
        if "\t" in cleaned[:indent]:
            raise ValueError("tabs are not allowed for YAML indentation")
        prepared.append((indent, cleaned.strip()))
    if not prepared:
        return {}
    value, next_idx = _parse_block(prepared, 0, prepared[0][0])
    if next_idx != len(prepared):
        raise ValueError(f"unparsed trailing content at: {prepared[next_idx][1]}")
    return value


def load_config(path: str | Path) -> dict[str, Any]:
    """Load a YAML or JSON configuration file into a dict."""
    file_path = Path(path).expanduser()
    text = file_path.read_text(encoding="utf-8")
    if file_path.suffix.lower() == ".json":
        data = json.loads(text)
    else:
        try:
            import yaml  # type: ignore[import-untyped]
        except ImportError:
            data = parse_simple_yaml(text)
        else:
            data = yaml.safe_load(text) or {}
    if not isinstance(data, dict):
        raise ValueError(f"configuration root must be a mapping: {file_path}")
    return data

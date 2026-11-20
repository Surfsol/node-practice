import csv
import io
import json
from pathlib import Path

import pandas as pd
import streamlit as st

SUPPORTED = {".csv", ".json", ".jsonl", ".log"}


def load_csv(path: Path) -> pd.DataFrame:
    return pd.read_csv(path)


def load_jsonl(path: Path) -> pd.DataFrame:
    lines = []
    for line in path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        lines.append(stripped)
    if not lines:
        return pd.DataFrame()
    return pd.read_json(io.StringIO("\n".join(lines)), lines=True)


def load_json(path: Path) -> pd.DataFrame:
    data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(data, list):
        return pd.DataFrame(data)
    if isinstance(data, dict):
        return pd.DataFrame([data])
    raise ValueError("JSON must be a list of objects or one object")


def load_log(path: Path) -> pd.DataFrame:
    lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
    return pd.DataFrame({"line_no": range(1, len(lines) + 1), "text": lines})


def load_file(path: Path) -> pd.DataFrame:
    suffix = path.suffix.lower()
    if suffix == ".csv":
        df = load_csv(path)
    elif suffix == ".jsonl":
        df = load_jsonl(path)
    elif suffix == ".json":
        df = load_json(path)
    elif suffix == ".log":
        df = load_log(path)
    else:
        raise ValueError(f"unsupported type {suffix}")
    df.insert(0, "source_file", path.name)
    return df


def load_folder(folder: Path):
    tables = {}
    skipped = []
    errors = []
    if not folder.is_dir():
        raise NotADirectoryError(f"{folder} is not a folder")
    for path in sorted(folder.iterdir()):
        if not path.is_file():
            continue
        suffix = path.suffix.lower()
        if suffix not in SUPPORTED:
            skipped.append(path.name)
            continue
        try:
            tables[path.name] = load_file(path)
        except Exception as exc:
            errors.append(f"{path.name}: {exc}")
    return tables, skipped, errors


def merge_tables(left: pd.DataFrame, right: pd.DataFrame, keys: list[str], how: str) -> pd.DataFrame:
    left = left.rename(columns={"source_file": "source_file_left"})
    right = right.rename(columns={"source_file": "source_file_right"})
    return left.merge(right, on=keys, how=how)


def stdlib_shape(path: Path) -> tuple[int, int]:
    """Row and column counts without pandas. Column count includes source_file."""
    suffix = path.suffix.lower()
    if suffix == ".csv":
        with path.open(newline="", encoding="utf-8") as handle:
            rows = list(csv.reader(handle))
        if not rows:
            return 0, 1
        return len(rows) - 1, len(rows[0]) + 1
    if suffix == ".jsonl":
        objects = []
        for line in path.read_text(encoding="utf-8").splitlines():
            stripped = line.strip()
            if not stripped or stripped.startswith("#"):
                continue
            objects.append(json.loads(stripped))
        keys = set()
        for obj in objects:
            if isinstance(obj, dict):
                keys.update(obj)
        return len(objects), len(keys) + 1
    if suffix == ".json":
        data = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(data, list):
            keys = set()
            for obj in data:
                if isinstance(obj, dict):
                    keys.update(obj)
            return len(data), len(keys) + 1
        if isinstance(data, dict):
            return 1, len(data) + 1
        raise ValueError("JSON must be a list of objects or one object")
    if suffix == ".log":
        lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
        return len(lines), 3
    raise ValueError(f"unsupported type {suffix}")


def to_xlsx_bytes(df: pd.DataFrame) -> bytes:
    buf = io.BytesIO()
    df.to_excel(buf, index=False, engine="openpyxl")
    return buf.getvalue()


def init_state():
    st.session_state.setdefault("tables", {})
    st.session_state.setdefault("skipped", [])
    st.session_state.setdefault("errors", [])
    st.session_state.setdefault("folder_path", "")
    st.session_state.setdefault("theories", [])


def pick_folder() -> str:
    import tkinter as tk
    from tkinter import filedialog

    root = tk.Tk()
    root.withdraw()
    root.attributes("-topmost", True)
    initial = st.session_state.get("folder_path") or None
    chosen = filedialog.askdirectory(parent=root, initialdir=initial)
    root.destroy()
    return chosen


def store_loaded(folder: str):
    try:
        tables, skipped, errors = load_folder(Path(folder))
    except Exception as exc:
        st.session_state.tables = {}
        st.session_state.skipped = []
        st.session_state.errors = [str(exc)]
    else:
        st.session_state.tables = tables
        st.session_state.skipped = skipped
        st.session_state.errors = errors
        for key in ("view_name", "left_name", "right_name", "match_on"):
            st.session_state.pop(key, None)
        names = list(tables)
        if names:
            st.session_state.pending_view = names[0]
    st.rerun()


def render_investigation():
    st.text_area("Customer issue", key="customer_issue")
    if st.button("Add theory"):
        st.session_state.theories.append({})
        st.rerun()
    resolved = []
    for i in range(len(st.session_state.theories)):
        st.text_area(f"Theory {i + 1}", key=f"theory_{i}")
        st.text_area("Evidence", key=f"evidence_{i}")
        if st.checkbox("This evidence fixes the issue", key=f"fixes_{i}"):
            resolved.append(i + 1)
    if resolved:
        names = ", ".join(f"Theory {n}" for n in resolved)
        st.success(f"Issue resolved by {names}")
    elif st.session_state.theories:
        st.info("Issue open. Add another theory if this evidence does not fix it.")


def main():
    st.set_page_config(page_title="Evidence table viewer", layout="wide")
    init_state()
    st.title("Evidence table viewer")

    with st.sidebar:
        if "pending_folder" in st.session_state:
            st.session_state.folder_path = st.session_state.pop("pending_folder")
            st.session_state.load_now = True
        folder = st.text_input("Folder", key="folder_path")
        if st.button("Browse"):
            try:
                chosen = pick_folder()
            except Exception as exc:
                st.session_state.errors = [f"Could not open the folder dialog: {exc}"]
            else:
                if chosen:
                    st.session_state.pending_folder = chosen
            st.rerun()
        load_now = st.session_state.pop("load_now", False)
        if st.button("Load", type="primary") or load_now:
            store_loaded(folder)
        if st.session_state.skipped:
            st.caption("Skipped")
            st.write("\n".join(st.session_state.skipped))
        if st.session_state.errors:
            st.caption("Errors")
            for message in st.session_state.errors:
                st.error(message)

    render_investigation()

    tables = st.session_state.tables
    if not tables:
        st.info("Choose a folder, or paste a path and click Load.")
        return

    names = list(tables)
    if "pending_view" in st.session_state:
        st.session_state.view_name = st.session_state.pop("pending_view")
    if st.session_state.get("view_name") not in names:
        st.session_state.view_name = names[0]
    selected = st.selectbox("Table", names, key="view_name")
    current = tables[selected]
    pandas_shape = (len(current), len(current.columns))
    source = Path(st.session_state.folder_path) / selected
    if source.is_file():
        try:
            stdlib = stdlib_shape(source)
        except Exception as exc:
            st.write(f"pandas   {pandas_shape[0]} rows, {pandas_shape[1]} columns")
            st.error(f"stdlib count failed: {exc}")
        else:
            st.write(f"pandas   {pandas_shape[0]} rows, {pandas_shape[1]} columns")
            st.write(f"stdlib   {stdlib[0]} rows, {stdlib[1]} columns")
            st.write("match" if pandas_shape == stdlib else "differ")
    else:
        st.write(f"{pandas_shape[0]} rows, {pandas_shape[1]} columns")
        st.caption("Merged in the app. No second count.")
    st.dataframe(current)
    st.download_button(
        "Download xlsx",
        data=to_xlsx_bytes(current),
        file_name=f"{selected}.xlsx",
        mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )

    st.subheader("Merge")
    left_name = st.selectbox("Left table", names, key="left_name")
    right_name = st.selectbox("Right table", names, key="right_name")
    common = sorted(set(tables[left_name].columns) & set(tables[right_name].columns))
    if "match_on" in st.session_state:
        st.session_state.match_on = [c for c in st.session_state.match_on if c in common]
    keys = st.multiselect("Match on", common, key="match_on")
    how = st.selectbox("Join", ["left", "inner", "outer"])
    result_name = st.text_input("Save as", value="merged")
    if st.button("Merge"):
        if not keys:
            st.error("Pick at least one column to match on.")
        elif not result_name.strip():
            st.error("Name the new table.")
        else:
            merged = merge_tables(tables[left_name], tables[right_name], keys, how)
            st.session_state.tables[result_name.strip()] = merged
            st.session_state.pending_view = result_name.strip()
            st.rerun()


if __name__ == "__main__":
    main()

import csv, sqlite3, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

from openpyxl import Workbook

try:
    from zoneinfo import ZoneInfo
    utc, sp = ZoneInfo("UTC"), ZoneInfo("America/Sao_Paulo")
except ImportError:  # Python 3.8 has no zoneinfo; Sao Paulo is UTC-3 year round
    utc, sp = timezone.utc, timezone(timedelta(hours=-3))

DATA = Path("sample-investigation/data")
device = sys.argv[1]

def clocks(ts):
    t = datetime.fromisoformat(ts.replace("Z", "+00:00"))
    return t.astimezone(utc).strftime("%H:%M:%S"), t.astimezone(sp).strftime("%H:%M:%S")

db = sqlite3.connect(":memory:")
db.row_factory = sqlite3.Row
for path in sorted(DATA.glob("*.csv")):
    with path.open(newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    if not rows:
        continue
    cols = [c for c in rows[0] if c]
    name = path.stem.replace("-", "_")
    db.execute(f"CREATE TABLE {name} ({','.join(cols)})")
    db.executemany(
        f"INSERT INTO {name} VALUES ({','.join('?' * len(cols))})",
        [tuple(r.get(c) or "" for c in cols) for r in rows],
    )

print(f"{device}   UTC | Sao Paulo")
sql = """
SELECT p.recorded_at_utc, p.unit_id, p.account_id, p.ignition, p.sats,
       CASE WHEN m.recorded_at_utc IS NULL THEN 'no' ELSE 'yes' END AS on_map
FROM positions p
LEFT JOIN customer_map m
  ON m.device_id = p.device_id AND m.recorded_at_utc = p.recorded_at_utc
WHERE p.device_id = ?
ORDER BY p.recorded_at_utc
"""
for r in db.execute(sql, (device,)):
    u, s = clocks(r["recorded_at_utc"])
    print(f"{u} | {s}  unit={r['unit_id']} account={r['account_id']} ign={r['ignition']} sats={r['sats']} on_map={r['on_map']}")

print("--- config ---")
config_sql = "SELECT * FROM config_changes WHERE device_id=? ORDER BY at_utc"
for r in db.execute(config_sql, (device,)):
    u, s = clocks(r["at_utc"])
    print(f"{u} | {s}  {r['field']} {r['old_value']} -> {r['new_value']} ack={r['device_ack']}")

wb = Workbook()
pos = wb.active
pos.title = "Positions"
pos.append(["source_file", "utc", "sao_paulo", "unit_id", "account_id", "ignition", "sats", "on_map", "map_file"])
for r in db.execute(sql, (device,)):
    u, s = clocks(r["recorded_at_utc"])
    pos.append(["positions.csv", u, s, r["unit_id"], r["account_id"], r["ignition"], r["sats"], r["on_map"], "customer-map.csv"])

cfg = wb.create_sheet("Config")
cfg.append(["source_file", "utc", "sao_paulo", "field", "old_value", "new_value", "device_ack"])
for r in db.execute(config_sql, (device,)):
    u, s = clocks(r["at_utc"])
    cfg.append(["config-changes.csv", u, s, r["field"], r["old_value"], r["new_value"], r["device_ack"]])

out = f"timeline-{device}.xlsx"
wb.save(out)
print(out)

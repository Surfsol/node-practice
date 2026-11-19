# Ticket 44118

Open this after you have written `answers/TEMPLATE.md`.

## Facts

Truck 1842 last appeared on the customer map at 2026-11-16 11:02:05 UTC (08:02 Sao Paulo), still tagged `acct_norte`. From 11:03:05 UTC the same device kept sending a valid fix about once a minute, ignition on, 11 satellites, RSSI −68, and ingest answered 202. Those later rows are stored with `account_id` `acct_norte_staging`.

Truck 1841, on the same firmware and at the same depot, stayed on `acct_norte` and stayed on the map. Truck 1839, on older firmware, also has a last-seen time of 12:27 UTC. This is one truck, not the depot and not the firmware.

The customer checked the map at about 08:10 Sao Paulo. The truck had already left that map at 08:03.

## Cause

At 11:02:38 UTC, job `cfg-7741` by r.almeida changed `account_id` on DEV-4418 from `acct_norte` to `acct_norte_staging`. The job comment says the spare DEV-4419. The device that acked was DEV-4418, which is installed in truck 1842. DEV-4419 is `in_stock` on the shelf and has no last-seen time.

The device log records the apply at 11:02:40 UTC and the next uplink at 11:03:05 UTC already carries `acct_norte_staging`. The map query in `customer_map.sql` keeps a row only when `account_id` is `acct_norte`, so the new positions are stored and hidden.

The line:

```
2026-11-16T11:02:38Z,cfg-7741,r.almeida,move spare DEV-4419 to staging,DEV-4418,account_id,acct_norte,acct_norte_staging,acked
```

Ruled out:

- Dead device or dead GNSS, which is what the October ticket was. This window has `fix=valid`, `sats=11`, and HTTP 202 the whole time. The installed device is DEV-4418, not the unit that was removed in October.
- Firmware 4.2.1. Truck 1841 runs the same build and stays on the map. The 4.2.1 note describes a sleep bug that needs ignition off. Ignition is on.
- A depot or carrier outage. 1841 and 1839 keep reporting.
- The webhook 401s. They start at 10:55 UTC, before the map drop, and they fail for 1841 as well as 1842. 1841 is still on the map, so a rejected webhook is not what removes a truck from this map. It is a separate fault: the customer's transport system is rejecting the bearer token for every unit.

## Note to the customer

Truck 1842 is still sending positions. The last one on your map was 08:02. At 08:02 a configuration change tagged that device to a staging account, so later positions are stored and do not show on your map. The screen in the cab being on matches what we see. This is not the failure from October, and a replacement device is not what fixes it.

We are putting the device back on your account. I do not yet have a time for when it will show on the map again. I will update you when the next position arrives on your account.

Separately, deliveries to your transport system are being rejected with "invalid bearer" for every truck, including ones that are still on the map. That started before 1842 disappeared. Tell me if you want that handled as its own ticket.

## Note to engineering

Scope: one device, DEV-4418, unit 1842, customer `acct_norte`. From 11:03:05 UTC its positions are stored as `acct_norte_staging`. No other device received `cfg-7741`.

Timeline: job submitted 11:02:38 UTC, device ack 11:02:40 UTC, first staged position 11:03:05 UTC. Comment names spare DEV-4419. That spare is in stock and was not the ack target.

Reproduction: apply `tpl_staging_account` so a device stamps `account_id=acct_norte_staging`, post a valid fix, and run `customer_map.sql` for `acct_norte`. Ingest returns 202 and the map omits the row. Putting `acct_norte` back on the device makes the next 202 show up on the map.

Already checked: raw positions, both device traces, ingest, the customer-map export, firmware note, October ticket, and the webhook log.

The webhook 401 is real and is not this cause. Do not bundle it into the account fix.

## Checklist

Before replacing hardware for "stopped reporting":

1. Find the last row on the customer map and the last row in `positions` for that device, in any account.
2. If raw rows continue under a different `account_id`, read `config-changes.csv` for that device in the minute before the stamp changed.
3. If the job comment names a different device than `device_id`, stop. The push hit the wrong unit.
4. Compare a truck at the same site that is still on the map before calling it a firmware or carrier failure.
5. A webhook error that also hits the healthy truck is a second ticket.

Query for the next one:

```sql
SELECT recorded_at_utc, unit_id, device_id, account_id, ignition, sats
FROM positions
WHERE device_id = 'DEV-4418'
ORDER BY recorded_at_utc;
```

A row that exists here and is missing from `customer-map.csv` has an `account_id` other than `acct_norte`.

"""Local, account-scoped history. No GPS coordinates or image bytes."""

from pathlib import Path
import json, os, secrets, sqlite3, time
from flask import request, g


def setup(app):
    app.config["DATABASE"] = os.environ.get(
        "PANTA_RAKSHA_DB", str(Path(app.instance_path) / "farm.sqlite3")
    )

    @app.teardown_appcontext
    def close(error):
        if "db" in g:
            g.db.close()


def db():
    from flask import current_app

    if "db" not in g:
        path = Path(current_app.config["DATABASE"])
        path.parent.mkdir(exist_ok=True, parents=True)
        g.db = sqlite3.connect(path)
        g.db.execute(
            "CREATE TABLE IF NOT EXISTS log(id INTEGER PRIMARY KEY, owner TEXT, kind TEXT, at INTEGER, payload TEXT)"
        )
        g.db.execute("CREATE INDEX IF NOT EXISTS user_log ON log(owner,id)")
    return g.db


def save(kind, payload):
    with db() as conn:
        conn.execute(
            "INSERT INTO log(owner,kind,at,payload) VALUES (?,?,?,?)",
            (g.sid, kind, int(time.time()), json.dumps(payload, ensure_ascii=False)),
        )
        conn.execute(
            "DELETE FROM log WHERE owner=? AND id NOT IN (SELECT id FROM log WHERE owner=? ORDER BY at DESC,id DESC LIMIT 100)",
            (g.sid, g.sid),
        )


def history(kind=None):
    sql = "SELECT kind,at,payload FROM log WHERE owner=?"
    args = [g.sid]
    if kind:
        sql += " AND kind=?"
        args.append(kind)
    return [
        dict(kind=k, at=t, data=json.loads(d))
        for k, t, d in db().execute(sql + " ORDER BY at DESC,id DESC", args)
    ]


def clear():
    with db() as conn:
        conn.execute("DELETE FROM log WHERE owner=?", (g.sid,))


def sync(items):
    with db() as conn:
        conn.execute("BEGIN IMMEDIATE")
        seen = {r["data"].get("uid") for r in history("scan")}
        for timestamp, payload in items:
            if payload["uid"] not in seen:
                conn.execute(
                    "INSERT INTO log(owner,kind,at,payload) VALUES (?,?,?,?)",
                    (g.sid, "scan", timestamp, json.dumps(payload)),
                )
                seen.add(payload["uid"])
        conn.execute(
            "DELETE FROM log WHERE owner=? AND id NOT IN (SELECT id FROM log WHERE owner=? ORDER BY at DESC,id DESC LIMIT 100)",
            (g.sid, g.sid),
        )

import os
from pathlib import Path
from dotenv import load_dotenv
from psycopg.conninfo import make_conninfo
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

load_dotenv(Path(__file__).with_name(".env"))
conninfo = os.getenv("DATABASE_URL") or make_conninfo(
    host=os.getenv("DB_HOST", "localhost"), port=os.getenv("DB_PORT", "5432"),
    dbname=os.getenv("DB_NAME", "voynexa"), user=os.getenv("DB_USER", "postgres"),
    password=os.getenv("DB_PASSWORD", ""))
pool = ConnectionPool(conninfo, min_size=1, max_size=10, open=False, kwargs={"row_factory": dict_row})

def q(sql, args=None, fetch=True):
    with pool.connection() as c:
        cur = c.execute(sql, args)
        return cur.fetchall() if fetch else None

def init_db():
    pool.open(wait=True, timeout=10)
    q(Path(__file__).with_name("schema.sql").read_text(), fetch=False)

import sqlite3

from langgraph.checkpoint.sqlite import SqliteSaver
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from utils.constants import CHECKPOINT_DB, MEMORY_DB
from utils.helpers import create_dir

class LanggraphConnection:

    def __init__(self):
        create_dir(["data"])
        self.conn = sqlite3.connect(
            CHECKPOINT_DB,
            check_same_thread=False
        )

    def get_checkpointer(self):
        return SqliteSaver(self.conn)

    def close(self):
        self.conn.close()

class MemoryConnection:
    def __init__(self):
        create_dir(["data"])
        self.engine = create_engine(
            MEMORY_DB,
            connect_args={"check_same_thread": False}
        )
        self.SessionLocal = sessionmaker(bind=self.engine, autoflush=False, autocommit=False)

    def get_engine(self):
        return self.engine

    def get_session(self):
        return self.SessionLocal()
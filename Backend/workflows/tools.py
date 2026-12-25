from dotenv import load_dotenv
from langchain_core.tools import tool
from langchain_tavily import TavilySearch
import math

from database.execution import save_memory, search_memory
from workflows.rag import retrieve_from_rag

load_dotenv()

CURRENT_THREAD_ID = "default"

def set_current_thread_id(thread_id: str):
    global CURRENT_THREAD_ID
    CURRENT_THREAD_ID = thread_id

web_search = TavilySearch(
    max_results=5,
    topic="general",
    search_depth="advanced",
)

@tool
def calculator(expression: str) -> str:
    """
    Useful for simple calculations. Input should be valid mathematical expression
    """

    try:
        allowed = {
            "math": math,
            "abs": abs,
            "round": round,
            "min": min,
            "max": max,
            "sum": sum,
        }

        result = eval(expression, {"__builtins__": {}}, allowed)
        return str(result)
    except Exception as ex:
        return f"Calculation Error: {ex}"

@tool
def remember_this(memory: str) -> str:
    """
    Save an important user preference or facts into long-term memory.
    Use this when user ask to remember anything
    """

    return save_memory(
        CURRENT_THREAD_ID,
        memory=memory,
    )

@tool
def recall_memory(query: str) -> str:
    """
    Recall saved long-term memories about the user or this conversation
    """

    return search_memory(
        thread_id=CURRENT_THREAD_ID,
        query=query,
    )

@tool
def search_upload_documents(query: str) -> str:
    """
    Search relevant information from uploaded documents
    Use this when the user ask about Uploaded PDF, TXT, notes, files, or documents
    """

    return retrieve_from_rag(
        query=query,
        thread_id=CURRENT_THREAD_ID,
    )

tools = [
    calculator,
    remember_this,
    recall_memory,
    search_upload_documents,
    web_search,
]
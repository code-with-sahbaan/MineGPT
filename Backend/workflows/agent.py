from dotenv import load_dotenv
from langchain_core.messages import SystemMessage
from langchain_openai import ChatOpenAI
from langgraph.graph import MessagesState, StateGraph, START
from langgraph.prebuilt import ToolNode, tools_condition

from database.connection import LanggraphConnection
from utils.constants import SYSTEM_PROMPT, DEFAULT_MODEL
from utils.load_ssl import load_ssl
from workflows.tools import tools

load_dotenv()
load_ssl()

def build_agent(model_name: str = DEFAULT_MODEL):
    llm = ChatOpenAI(
        model=model_name,
        streaming=True,
    )

    llm_with_tools = llm.bind_tools(tools)

    def chatbot_node(state: MessagesState):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + state["messages"]
        response = llm_with_tools.invoke(messages)
        return {
            "messages": response,
        }

    tool_node = ToolNode(tools=tools)
    workflow = StateGraph(MessagesState)

    workflow.add_node("chatbot", chatbot_node)
    workflow.add_node("tools", tool_node)
    workflow.add_edge(START, "chatbot")
    workflow.add_conditional_edges("chatbot", tools_condition)
    workflow.add_edge("tools", "chatbot")

    conn = LanggraphConnection()

    return workflow.compile(checkpointer = conn.get_checkpointer())


AGENT_CACHE = {}

def get_agent(model_name: str = DEFAULT_MODEL):
    """
    CREATE A LANGGRAPH AGENT IF NOT EXISTS
    OTHERWISE RETURN FROM CACHE
    """

    if model_name not in AGENT_CACHE:
        AGENT_CACHE[model_name] = build_agent(model_name)

    return AGENT_CACHE[model_name]
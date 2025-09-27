import { Send } from "lucide-react";
import { useEffect, useReducer, useRef, useState } from "react";
import { sendMessage as apiSendMessage } from "../../api/chat";

const DRAFT_KEY = "chat_draft_v1";

const initialState = {
  chats: [
    {
      id: "1",
      text: "What is a MVP?",
      messages: [
        {
          id: "1",
          sender: "user",
          text: "What is a MVP?",
        },
        {
          id: "2",
          sender: "ai",
          text: "An MVP (Minimum Viable Product) is a product with just enough features to satisfy early customers and provide feedback for future development.",
        },
      ],
    },
    {
      id: "2",
      text: "Say hello",
      messages: [
        {
          id: "3",
          sender: "user",
          text: "hi",
        },
        {
          id: "4",
          sender: "ai",
          text: "Hello! How can I assist you today?",
        },
      ],
    },
  ],
  messages: [],
  status: "idle",
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "LOAD":
      return { ...state, messages: action.payload.messages || [] };
    case "ADD_MESSAGE":
      return { ...state, messages: [...state.messages, action.payload] };
    case "SET_STATUS":
      return { ...state, status: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload, status: "error" };
    case "RESET_MESSAGES":
      return { ...state, messages: [] };
    default:
      return state;
  }
}

export const ChatWindow = ({ activeTab, setActiveTab }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [draft, setDraft] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) setDraft(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, draft);
  }, [draft]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [state.messages]);

  useEffect(() => {
    if (!activeTab && state.chats.length > 0) {
      setActiveTab(state.chats[0].id);
    }
  }, [activeTab, state.chats, setActiveTab]);

  useEffect(() => {
    if (activeTab === "ai-assistant") {
      dispatch({ type: "LOAD", payload: { messages: [] } });
    } else {
      const chat = state.chats.find((c) => c.id === activeTab);
      if (chat) {
        dispatch({ type: "LOAD", payload: { messages: chat.messages } });
      }
    }
  }, [activeTab, state.chats]);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const timestamp = new Date().toLocaleString("en-US", {
      hour: "numeric",
      minute: "numeric",
      hour12: true,
      month: "short",
      day: "numeric",
    });

    const userMsg = {
      id: Date.now().toString(),
      sender: "user",
      text,
      timestamp,
    };

    dispatch({ type: "ADD_MESSAGE", payload: userMsg });
    setDraft("");
    dispatch({ type: "SET_STATUS", payload: "sending" });

    try {
      const aiResponse = await apiSendMessage(text, { timeoutMs: 8000 });
      const aiMsg = {
        id: `${Date.now()}-ai`,
        sender: "ai",
        text: aiResponse.text,
        timestamp,
      };
      dispatch({ type: "ADD_MESSAGE", payload: aiMsg });
      dispatch({ type: "SET_STATUS", payload: "idle" });
    } catch (err) {
      dispatch({
        type: "SET_ERROR",
        payload: err.message || "Failed to send message",
      });
    }
  };

  return (
    <main className="flex flex-col h-[88vh] min-h-0 w-full bg-gray-50 font-sans p-2">
      <header className="p-4 flex items-center justify-between bg-gray-50">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900">
            AI Assistant
          </h1>
          <p className="text-xs md:text-lg text-gray-500 mt-1">
            Get instant answers on launching, managing, or scaling your startup
          </p>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden mt-2 bg-white rounded-xl border border-gray-400 shadow-lg">
        <aside
          className="w-64 bg-gray-50 border-r border-gray-400 rounded-l-xl"
          aria-label="chat history"
        >
          <div className="p-4 border-b border-gray-300 flex items-center justify-between">
            <h2 className="font-semibold text-lg text-gray-800">New Chat</h2>
            <button
              className="cursor-pointer text-gray-500 hover:bg-gray-100 p-1 rounded-full transition-colors h-11 w-11 text-2xl font-bold"
              onClick={() => dispatch({ type: "RESET_MESSAGES" })}
              aria-label="Start new chat"
            >
              +
            </button>
          </div>
          <div className="overflow-y-auto h-[calc(100%-64px)]">
            {state.chats && state.chats.length > 0 ? (
              state.chats.map((chat) => (
                <div
                  key={chat.id}
                  className={`p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-300 text-sm text-gray-800 truncate ${
                    activeTab === chat.id ? "bg-gray-200" : ""
                  }`}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveTab(chat.id)}
                >
                  {chat.text}
                </div>
              ))
            ) : (
              <div className="p-4 text-gray-500">No chats yet</div>
            )}
          </div>
        </aside>
        <section className="flex-1 flex flex-col p-2" aria-live="polite">
          {state.messages.length === 0 ? (
            <div className="flex-1 flex flex-col justify-center items-center px-4 text-center">
              <p className="text-gray-500 text-sm md:text-base max-w-md">
                Get instant answers on launching, managing, or scaling your
                startup — from legal basics to business strategy.
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 flex flex-col gap-3">
              {state.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    msg.sender === "ai" ? "self-start" : "self-end"
                  }`}
                >
                  <div
                    className={`max-w-xs md:max-w-md p-3 rounded-xl ${
                      msg.sender === "ai"
                        ? "bg-gray-100 text-gray-900"
                        : "bg-blue-600 text-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm">
                        {msg.sender === "ai" ? "AI Assistant" : "Brunda"}
                      </span>
                      <span
                        className={`text-xs ${
                          msg.sender === "ai"
                            ? "text-gray-500"
                            : "text-blue-200"
                        }`}
                      >
                        {msg.timestamp}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                  </div>
                  {msg.sender === "user" && (
                    <div className="flex-shrink-0">
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}

          <form
            className="p-3 md:p-4 border-t border-gray-200 bg-gray-50 rounded-b-xl"
            onSubmit={handleSend}
            aria-label="Send message"
          >
            <div className="flex items-center bg-white border border-gray-300 rounded-full px-3 md:px-4 py-2 shadow-sm">
              <input
                type="text"
                placeholder="Type a message..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="flex-1 outline-none bg-transparent text-gray-800 placeholder-gray-400 text-lg"
                aria-label="Message input"
              />
              <button
                type="submit"
                disabled={state.status === "sending"}
                className="cursor-pointer ml-2 text-blue-600 hover:text-blue-800 p-2 rounded-full bg-blue-200 h-10 w-10 hover:bg-blue-300 transition-colors disabled:opacity-50"
                aria-label="Send message"
              >
                <Send size={20} />
              </button>
            </div>
            {state.status === "error" && (
              <div className="text-red-600 text-sm mt-2" role="alert">
                {state.error || "Failed to send message"}
              </div>
            )}
          </form>
        </section>
      </div>
    </main>
  );
};

export default ChatWindow;

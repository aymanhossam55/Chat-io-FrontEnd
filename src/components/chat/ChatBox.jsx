import { useEffect, useRef, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addMessage, fetchMessages } from "../../redux/reducers/messageReducer";
import Message from "./Message";
import Loading from "./../common/Loading";
import PropTypes from "prop-types";
import groupImg from "../../assets/groupChats.jpg";
import { IoIosArrowBack } from "react-icons/io";
import { toast } from "react-toastify";
import socket from "../../utils/Socket";
import { apiRequest } from "../../utils/api";

const ChatBox = ({ selectedChat, handleBack }) => {
  const { userInfo } = useSelector((state) => state.user);
  const [typing, setTyping] = useState(false);
  const [whoIsTyping, setWhoIsTyping] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false); 
  const { messages, loading } = useSelector((state) => state.messages);
  const { chatName, img, picture } = selectedChat;
  const messagesRef = useRef();
  const typingTimeoutRef = useRef(null);  
  const dispatch = useDispatch();
  const otherUser = selectedChat.usersRef?.find(
    (user) => String(user._id) !== String(userInfo._id)
  );
  const lastSeenVisibility =
    localStorage.getItem("lastSeenVisibility") || "on";
  const presenceLabel = otherUser
    ? lastSeenVisibility === "off"
      ? "Conversation"
      : otherUser.isOnline
        ? "Online"
        : otherUser.lastSeen
          ? `Last seen ${new Date(otherUser.lastSeen).toLocaleString([], {
              dateStyle: "short",
              timeStyle: "short"
            })}`
          : "Conversation"
    : selectedChat.usersRef
      ? "Group conversation"
      : "Conversation";

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    socket.emit("joinChat", selectedChat._id);
    return () => {
      socket.emit("leaveChat", selectedChat._id);
      socket.off("typing");
      socket.off("stopTyping");
      socket.off("messageReceived");
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [selectedChat._id]);

  useEffect(() => {
    dispatch(fetchMessages(selectedChat._id));
  }, [dispatch, selectedChat._id]);

  const sendMessage = useCallback(
    async (e) => {
      e.preventDefault();
      if (isSending) return;

      setIsSending(true);
      setTyping(false);
      socket.emit("stopTyping", selectedChat._id);

      if (newMessage.trim() === "") {
        toast.error("Message cannot be empty");
        setIsSending(false);
        return;
      }

      try {
        const data = await apiRequest("/api/message", {
          method: "POST",
          body: {
            chatId: selectedChat._id,
            content: newMessage,
            contentType: "text",
          }
        });
        dispatch(addMessage(data.data));
        socket.emit("newMessage", data.data);
        setNewMessage("");
      } catch (error) {
        toast.error(error.message);
      } finally {
        setIsSending(false);
      }
    },
    [isSending, newMessage, selectedChat._id, dispatch]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter" && !isSending) {
        sendMessage(e);
      } else {
        socket.emit("typing", selectedChat._id, userInfo.username);
      }
    },
    [sendMessage, isSending, selectedChat._id, userInfo.username]
  );

  useEffect(() => {
    socket.on("typing", (username) => {
      setWhoIsTyping(username);
      setTyping(true);

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

      typingTimeoutRef.current = setTimeout(() => {
        setTyping(false);
        setWhoIsTyping("");
      }, 1000); 
    });

    socket.on("stopTyping", () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      setTyping(false);
      setWhoIsTyping("");
    });

    socket.on("messageReceived", (message) => {
      if (message && message.content) {
        dispatch(addMessage(message));
      }
    });
  }, [dispatch]);

  return (
    <div className="relative flex h-[calc(100dvh-4.25rem-env(safe-area-inset-bottom))] flex-col overflow-hidden md:h-[100dvh] lg:h-[100dvh]">
  <div className="flex h-16 shrink-0 justify-between items-center border-b border-base-300 bg-base-100 px-3 sm:px-5">
    <div className="flex items-center gap-4">
      <div className="relative">
        <img
          src={picture || img || groupImg}
          alt="Chat"
          className="h-12 w-12 rounded-full"
        />
      </div>
      <div className="min-w-0">
        <p className="truncate text-base font-bold sm:text-lg">{chatName}</p>
        <p className="text-xs text-base-content/60">{presenceLabel}</p>
      </div>
    </div>
    <button
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base-content/70 hover:bg-base-200"
      onClick={handleBack}
    >
      <IoIosArrowBack />
      <span className="sr-only">Back</span>
    </button>
  </div>

  <div
    className="flex-1 overflow-y-auto px-3 py-4 sm:px-5 w-full break-words"
    ref={messagesRef}
  >
    {loading ? (
      <Loading />
    ) : (
      <>
        {messages.map((message) => (
          <Message msg={message} key={message._id} />
        ))}
        {typing && (
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1.5">
              <div className="w-2 h-2 bg-base-content/50 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-base-content/50 rounded-full animate-bounce delay-75"></div>
              <div className="w-2 h-2 bg-base-content/50 rounded-full animate-bounce delay-150"></div>
            </div>
            <span className="text-sm text-muted capitalize">
              {whoIsTyping} is typing...
            </span>
          </div>
        )}
      </>
    )}
  </div>

  {/* Message input form */}
  <form
    onSubmit={sendMessage}
    method="post"
    className="flex shrink-0 items-center gap-2 border-t border-base-300 bg-base-100 p-2.5 sm:gap-3 sm:p-4"
  >
    <input
      type="text"
      placeholder="Type a message"
      className="input input-bordered w-full px-4 text-base-content"
      value={newMessage}
      onChange={(e) => setNewMessage(e.target.value)}
      onKeyDown={handleKeyDown}
    />
    <button className="btn bg-primary text-white" disabled={isSending}>
      {isSending ? "Sending..." : "Send"}
    </button>
  </form>
</div>

  );
};

ChatBox.propTypes = {
  selectedChat: PropTypes.object.isRequired,
  handleBack: PropTypes.func.isRequired,
};

export default ChatBox;

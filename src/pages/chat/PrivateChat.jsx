import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import RightSide from "../../components/common/RightSide";
import {
  changePrivateChatName,
  fetchChats
} from "../../redux/reducers/chatReducer";
import ChatSkelton from "../../components/chat/ChatSkelton";
import ChatBox from "../../components/chat/ChatBox";
import AddUserToChat from "../../components/chat/AddUserToChat";
import socket from "../../utils/Socket";
import { IoClose, IoSearch } from "react-icons/io5";

const PrivateChat = () => {
  const { userInfo } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const { privateChats, loading } = useSelector((state) => state.chat);
  const [selectedChat, setSelectedChat] = useState();
  const [searchQuery, setSearchQuery] = useState("");
  const searchModalRef = useRef(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    socket.on("chatCreated", () => {
      dispatch(fetchChats(searchQuery));
    });
  }, [dispatch, searchQuery]);

  useEffect(() => {
    dispatch(fetchChats());
  }, [dispatch]);

  useEffect(() => {
    dispatch(changePrivateChatName(userInfo._id));
  }, [privateChats, dispatch, userInfo._id]);

  const handleSearch = () => {
    const query = searchQuery.trim();
    if (!query) {
      setHasSearched(false);
      return;
    }
    setHasSearched(true);
  };
  const filteredChats = hasSearched
    ? privateChats.filter((chat) =>
        `${chat.chatName || ""} ${chat.latestMessage?.content || ""}`
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase())
      )
    : [];
  const openSearch = () => {
    setSearchQuery("");
    setHasSearched(false);
    searchModalRef.current?.showModal();
  };
  const closeSearch = () => {
    searchModalRef.current?.close();
  };

  const handleBack = () => {
    setSelectedChat(null);
  };

  return (
    <div className="app-content w-full grid grid-cols-12">
      <div
        className={`${
          selectedChat ? "md:block hidden" : ""
        } col-span-12 md:col-span-4 lg:col-span-3 border-r border-base-300 bg-base-100 p-3 sm:p-4`}
      >
        <div className="flex justify-between mb-3">
          <h1 className="text-xl font-bold sm:text-2xl">Messages</h1>
          <AddUserToChat />
        </div>
        <dialog ref={searchModalRef} className="modal">
          <div className="modal-box max-h-[85dvh] w-[calc(100%-1.5rem)] max-w-lg">
            <form method="dialog">
              <button
                type="submit"
                className="btn btn-sm btn-circle btn-ghost absolute right-3 top-3"
                aria-label="Close search"
              >
                <IoClose />
              </button>
            </form>
            <h3 className="mb-4 pr-10 text-lg font-bold">Search conversations</h3>
            <form
              className="mb-4 flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                handleSearch();
              }}
            >
              <label className="w-full">
                <span className="sr-only">Search conversations</span>
                <input
                  autoFocus
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Name or username"
                  className="input input-bordered w-full"
                />
              </label>
              <button type="submit" className="btn btn-primary">
                <IoSearch />
              </button>
            </form>
            {!hasSearched ? (
              <p className="py-8 text-center text-sm text-muted">Enter a name to search.</p>
            ) : filteredChats.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted">No conversations found.</p>
            ) : (
              <ul className="max-h-[55dvh] overflow-y-auto">
                {filteredChats.map((chat) => (
                  <li key={chat._id}>
                    <button
                      type="button"
                      className="chat-list-item flex w-full items-center gap-3 rounded-xl p-3 text-left"
                      onClick={() => {
                        setSelectedChat(chat);
                        closeSearch();
                      }}
                    >
                      <img
                        src={chat.img}
                        alt=""
                        className="h-12 w-12 rounded-full object-cover"
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold capitalize">{chat.chatName}</span>
                        <span className="block truncate text-sm text-muted">
                          {chat?.latestMessage?.content || "No messages yet"}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <form method="dialog" className="modal-backdrop">
            <button>Close</button>
          </form>
        </dialog>
        <div className="mb-4">
          <button
            type="button"
            className="btn btn-outline w-full justify-start gap-2 border-base-300 bg-base-200 text-base-content/70"
            onClick={openSearch}
          >
            <IoSearch fontSize={18} />
            Search conversations
          </button>
        </div>

        {
          <ul className="h-[calc(100dvh-14rem-env(safe-area-inset-bottom))] overflow-y-auto pr-1 pb-4 md:h-[calc(100dvh-9.5rem)] md:pb-6">
            {loading ? (
              <ChatSkelton />
            ) : privateChats.length === 0 ? (
              <li className="surface-card mx-1 p-5 text-center text-sm text-base-content/60">No conversations found</li>
            ) : (
              privateChats.map((chat) => (
                <li
                  key={chat._id}
                  className={`chat-list-item mb-2 rounded-xl p-2.5 flex items-center gap-3 cursor-pointer ${
                    selectedChat && selectedChat._id === chat._id
                      ? "chat-list-item-active"
                      : ""
                  } bg-base-200 text-base-content hover:bg-base-300/60`}
                >
                  <div
                    className="flex items-center gap-3 w-full"
                    onClick={() => {
                      setSelectedChat(chat);
                    }}
                  >
                    <img
                      src={chat.img}
                      height={0}
                      width={0}
                      className="h-12 w-12 rounded-full"
                      alt=""
                    />
                    <div className="flex flex-col">
                      <p className="capitalize">{chat.chatName}</p>
                      <p 
                        className="text-sm truncate max-w-[200px]" 
                        style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                      >
                        {chat?.latestMessage?.content || ""}
                      </p>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        }
      </div>
      <div
        className={`col-span-12 md:col-span-8 lg:col-span-9 bg-base-100 ${
          selectedChat ? "" : "hidden md:block"
        }`}
      >
        {selectedChat ? (
          <ChatBox selectedChat={selectedChat} handleBack={handleBack} />
        ) : (
          <RightSide />
        )}
      </div>
    </div>
  );
};

export default PrivateChat;

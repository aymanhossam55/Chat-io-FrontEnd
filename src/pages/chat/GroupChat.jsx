import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import RightSide from "../../components/common/RightSide";
import { fetchGroupChats } from "../../redux/reducers/chatReducer";
import ChatSkelton from "../../components/chat/ChatSkelton";
import ChatBox from "../../components/chat/ChatBox";
import groupImg from "../../assets/groupChats.jpg";
import AddUserToGroupChat from "./../../components/chat/AddUserToGroupChat";

const GroupChat = () => {
  const isDark = useSelector((state) => state.theme.darkMode);
  const dispatch = useDispatch();
  const { groupChats, loading } = useSelector((state) => state.chat);
  const [selectedChat, setSelectedChat] = useState();
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    dispatch(fetchGroupChats());
  }, [dispatch]);

  const handleSearch = () => {
    dispatch(fetchGroupChats(searchQuery)); 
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
          <h1 className="text-xl font-bold sm:text-2xl">Groups</h1>
          <AddUserToGroupChat />
        </div>
        <div className="flex gap-2 mb-4 justify-between">
          <input
            type="text"
            placeholder="Search "
            className="input input-bordered w-full bg-base-100"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button className="btn btn-primary px-4" onClick={handleSearch}>Search</button>
        </div>

        {
 <ul className="h-[calc(100dvh-10rem)] overflow-y-auto pr-1 pb-24 md:pb-6">
        {loading ? (
          <ChatSkelton />
        ) : groupChats.length === 0 ? (
          <li className="surface-card mx-1 p-5 text-center text-sm text-base-content/60">No groups found</li>
        ) : (
          groupChats.map((chat) => (
            <li
              key={chat._id}
              className={`chat-list-item mb-2 rounded-xl p-2.5 flex items-center gap-3 cursor-pointer ${
                selectedChat && selectedChat._id === chat._id
                  ? "chat-list-item-active"
                  : ""
              } ${isDark ? "bg-black text-white" : "bg-white text-black"}`}
            >
              <div
                className="flex items-center gap-3 w-full"
                onClick={() => {
                  setSelectedChat(chat);
                }}
              >
                <img
                  src={chat.picture || groupImg}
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

export default GroupChat;

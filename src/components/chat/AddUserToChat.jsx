import { useRef, useState } from "react";
import { IoClose, IoSearch } from "react-icons/io5";
import { toast } from "react-toastify";
import defaultAvatar from "../../assets/defaultProfile.jpg";
import { useDispatch, useSelector } from "react-redux";
import { fetchChats } from "../../redux/reducers/chatReducer";
import socket from "../../utils/Socket";
import { apiRequest } from "../../utils/api";

const AddUserToChat = () => {
  const { userInfo } = useSelector((state) => state.user);
  const addModal = useRef(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const dispatch = useDispatch();

  const handleOnUserSelect = async (user) => {
    try {
      const data = await apiRequest("/api/chat/", {
        method: "POST",
        body: { userId: user._id }
      });
      handleResearch();
      addModal.current.close();
      dispatch(fetchChats());
      socket.emit("newChat", data, userInfo._id);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleOnSubmit = async (e) => {
    e.preventDefault();
    const query = search.trim();
    if (!query) {
      setSearchError("Enter a username, email, or phone number");
      setUsers([]);
      setIsFormSubmitted(false);
      return;
    }
    setSearchError("");
    setIsSearching(true);
    setIsFormSubmitted(true);
    try {
      const data = await apiRequest(`/api/user/?search=${encodeURIComponent(query)}`);
      setUsers(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSearching(false);
    }
  };

  const onSearchChange = (e) => {
    setSearch(e.target.value);
    setSearchError("");
  };

  const handleResearch = () => {
    setIsFormSubmitted(false);
    setSearch("");
  };

  return (
    <div>
      {/* Open the modal using document.getElementById('ID').showModal() method */}
      <button
        className="btn btn-primary capitalize"
        onClick={() => {
          addModal.current.showModal();
          handleResearch();
        }}
      >
        add user
      </button>
      <dialog id="add-modal" className="modal" ref={addModal}>
        <div className="modal-box">
          <form method="dialog">
            {/* if there is a button in form, it will close the modal */}
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
              <IoClose />
            </button>
          </form>
          <h3 className="font-bold text-lg">Add user to chat</h3>
          {isFormSubmitted ? (
            <div>
              {users.length === 0 ? (
                <p className="flex flex-col justify-center items-center">
                  No user found with the search term{" "}
                  <span className="font-bold">{search}</span>
                  <button
                    className="btn btn-primary w-full capitalize"
                    onClick={handleResearch}
                  >
                    research
                  </button>
                </p>
              ) : (
                <ul className="max-h-[55dvh] overflow-y-auto p-2">
                  {users.map((user) => (
                    <li
                      onClick={() => {
                        handleOnUserSelect(user);
                      }}
                      key={user._id}
                      className="chat-list-item mb-2 flex cursor-pointer items-center gap-3 rounded-xl p-3"
                    >
                      <img
                        height={0}
                        width={0}
                        className="h-12 w-12 shrink-0 rounded-full object-cover"
                        src={user.avatar || defaultAvatar}
                        alt=""
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold capitalize">{user.name || user.username}</span>
                        <span className="block truncate text-sm text-muted">@{user.username}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <form
              method="POST"
              onSubmit={handleOnSubmit}
              className="flex flex-wrap gap-2"
            >
              <label htmlFor="username">
                <span className="font-bold text-sm">
                  username or email or phone number{" "}
                  <span className="text-red-500">*</span>
                </span>
                <input
                  value={search}
                  onChange={onSearchChange}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") handleOnSubmit(event);
                  }}
                  type="text"
                  placeholder="Search user"
                  disabled={isSearching}
                  className="input input-bordered w-full mt-2 mb-4"
                />
                {searchError && <span className="mb-2 block text-sm text-error">{searchError}</span>}
              </label>
              <button type="submit" className="btn btn-primary gap-2 capitalize w-full" disabled={isSearching}>
                <IoSearch />
                {isSearching ? "Searching..." : "Search"}
              </button>
            </form>
          )}
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </div>
  );
};

export default AddUserToChat;

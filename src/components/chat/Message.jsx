import { PropTypes } from "prop-types";
import { useSelector } from "react-redux";
import defaultAvatar from "../../assets/defaultProfile.jpg";

const Message = ({ msg }) => {
  const userId = useSelector((state) => state.user.userInfo._id);
  return (
    <div
      className={`chat ${userId == msg.sender._id ? "chat-end" : "chat-start"} mb-2`} 
    >
      <div className="chat-image avatar">
        <div className="w-10 rounded-full">
          <img
            alt={msg.sender.username}
            src={msg.sender.avatar ? msg.sender.avatar : defaultAvatar}
          />
        </div>
      </div>
      <div className="chat-header text-sm text-gray-600">
        {msg.sender.username}
        <time className="text-xs opacity-50 ml-2">
          {new Date(msg.updatedAt).toGMTString()}
        </time>
      </div>
      {msg.contentType === "text" ? (
        <div className={`chat-bubble max-w-[78vw] break-words sm:max-w-md ${userId == msg.sender._id ? "chat-bubble-primary" : ""}`}>{msg.content}</div>  
      ) : null}
      <div className="chat-footer opacity-50 capitalize"></div>
    </div>
  );
};

Message.propTypes = {
  msg: PropTypes.object.isRequired,
};

export default Message;

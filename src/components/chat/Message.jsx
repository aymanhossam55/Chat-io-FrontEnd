import { PropTypes } from "prop-types";
import { useSelector } from "react-redux";
import defaultAvatar from "../../assets/defaultProfile.jpg";
import { IoCheckmark, IoCheckmarkDone } from "react-icons/io5";

const Message = ({ msg }) => {
  const userId = useSelector((state) => state.user.userInfo._id);
  const isOwnMessage = userId == msg.sender._id;
  const status = msg.status || msg.deliveryStatus;
  const isRead =
    status === "read" ||
    Boolean(msg.readAt) ||
    (Array.isArray(msg.readBy) && msg.readBy.some((item) => {
      const id = typeof item === "object" ? item._id : item;
      return String(id) !== String(userId);
    }));
  const isDelivered =
    status === "delivered" ||
    Boolean(msg.deliveredAt) ||
    isRead;
  return (
    <div
      className={`chat ${isOwnMessage ? "chat-end" : "chat-start"} mb-2`} 
    >
      <div className="chat-image avatar">
        <div className="w-10 rounded-full">
          <img
            alt={msg.sender.username}
            src={msg.sender.avatar ? msg.sender.avatar : defaultAvatar}
          />
        </div>
      </div>
      <div className="chat-header text-sm text-muted">
        {msg.sender.username}
        <time className="text-xs opacity-50 ml-2">
          {new Date(msg.updatedAt).toGMTString()}
        </time>
      </div>
      {msg.contentType === "text" ? (
        <div className={`chat-bubble max-w-[78vw] break-words sm:max-w-md ${isOwnMessage ? "chat-bubble-primary" : ""}`}>
          <span>{msg.content}</span>
          {isOwnMessage && (
            <span
              className={`ml-2 inline-flex align-middle ${isRead ? "text-info" : "text-base-content/60"}`}
              title={isRead ? "Read" : isDelivered ? "Delivered" : "Sent"}
              aria-label={isRead ? "Read" : isDelivered ? "Delivered" : "Sent"}
            >
              {isDelivered ? <IoCheckmarkDone fontSize={16} /> : <IoCheckmark fontSize={16} />}
            </span>
          )}
        </div>
      ) : null}
      <div className="chat-footer opacity-50 capitalize"></div>
    </div>
  );
};

Message.propTypes = {
  msg: PropTypes.object.isRequired,
};

export default Message;

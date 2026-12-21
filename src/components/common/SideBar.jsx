import PropTypes from "prop-types";
import { TiMessageTyping } from "react-icons/ti";
import { Link, useLocation } from "react-router-dom";
import Logo from "./Logo";
import { IoArrowRedoCircleOutline } from "react-icons/io5";
import { FaBell } from "react-icons/fa";
import { LuUser2 } from "react-icons/lu";
import { HiOutlineUserGroup } from "react-icons/hi";
import { FaQuestionCircle } from "react-icons/fa";
import { GoGear } from "react-icons/go";
import siteMap from "../../sitemap";
import { useDispatch, useSelector } from "react-redux";
import socket from "./../../utils/Socket";
import { useEffect } from "react";
// import {
//   addNotification,
//   fetchNotifications
// } from "../../redux/reducers/notificationReducer";

export default function SideBar({ children }) {
  const userInfo = useSelector((state) => state.user.userInfo);
  const location = useLocation();
  const dispatch = useDispatch();
  // const notificationsCounter = useSelector(
  //   (state) => state.notifications.length
  // );

  useEffect(() => {
    // dispatch(fetchNotifications());
  }, [dispatch]);

  useEffect(() => {
    socket.emit("subscribe", userInfo._id);
    // socket.on("notificationReceived", (notification) => {
    //   dispatch(addNotification(notification));
    // });
    return () => {
      socket.emit("unsubscribe", userInfo._id);
      socket.disconnect();
    };
  }, [userInfo._id, dispatch]);

  return (
    <div className="drawer lg:drawer-open">
      <input id="my-drawer-2" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content grid pb-16 lg:pb-0">
        <label
          htmlFor="my-drawer-2"
          className="drawer-button lg:hidden max-w-max p-3"
        >
          <IoArrowRedoCircleOutline fontSize={24} />
        </label>
        {children}
        <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-5 border-t border-base-300 bg-base-100 pb-[calc(.5rem+env(safe-area-inset-bottom))] px-2 pt-2 text-base-content lg:hidden">
          {[
            [siteMap.chats.path, <TiMessageTyping key="chats" />, "Chats"],
            [siteMap.groups.path, <HiOutlineUserGroup key="groups" />, "Groups"],
            [siteMap.notifications.path, <FaBell key="notifications" />, "Alerts"],
            [siteMap.userInfo.path, <LuUser2 key="profile" />, "Profile"],
            [siteMap.settings.path, <GoGear key="settings" />, "Settings"]
          ].map(([path, icon, label]) => (
            <Link
              key={path}
              to={path}
              className={`flex min-w-0 flex-col items-center gap-1 rounded-lg px-1 py-1 text-[11px] ${
                location.pathname === path
                  ? "bg-primary/10 text-primary"
                  : "text-base-content/70"
              }`}
            >
              <span className="text-xl">{icon}</span>
              <span className="truncate">{label}</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="drawer-side">
        <label
          htmlFor="my-drawer-2"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <ul className="flex flex-col items-center justify-between bg-primary text-white min-h-full h-full w-32 p-4">
          {/* Sidebar content here */}
          <li>
            <Logo containerClass="" imgClass="rounded-full h-16 w-16" />
          </li>
          <li>
            <ul className="flex flex-col gap-2">
              <li>
                <Link
                  className={`${
                    location.pathname === siteMap.chats.path &&
                    "text-primary bg-base-100"
                  } hover:text-primary hover:bg-base-100 h-fit flex flex-col items-center p-2 rounded-lg`}
                  to={siteMap.chats.path}
                >
                  <TiMessageTyping fontSize={24} />
                  <p className="capitalize">chats</p>
                </Link>
              </li>
              <li>
                <Link
                  className={`${
                    location.pathname === siteMap.notifications.path &&
                    "text-primary bg-base-100"
                  } hover:text-primary hover:bg-base-100 h-fit flex flex-col items-center p-2 rounded-lg`}
                  to={siteMap.notifications.path}
                >
                  <div className="relative">
                    {/* <span className="h-4 w-4 flex justify-center items-center rounded-full absolute top-1 left-0 bg-red-600 text-white">
                      {notificationsCounter}
                    </span> */}
                    <FaBell fontSize={24} />
                  </div>
                  <p className="capitalize">notifications</p>
                </Link>
              </li>
              <li>
                <Link
                  className={`${
                    location.pathname === siteMap.userInfo.path &&
                    "text-primary bg-base-100"
                  } hover:text-primary hover:bg-base-100 h-fit flex flex-col items-center p-2 rounded-lg`}
                  to={siteMap.userInfo.path}
                >
                  <LuUser2 fontSize={24} />
                  <p className="capitalize">user info</p>
                </Link>
              </li>
              <li>
                <Link
                  className={`${
                    location.pathname === siteMap.groups.path &&
                    "text-primary bg-base-100"
                  } hover:text-primary hover:bg-base-100 h-fit flex flex-col items-center p-2 rounded-lg`}
                  to={siteMap.groups.path}
                >
                  <HiOutlineUserGroup fontSize={24} />
                  <p className="capitalize">groups</p>
                </Link>
              </li>
            </ul>
          </li>
          <li>
            <ul className="flex flex-col gap-2">
              <li>
                <Link
                  className={`${
                    location.pathname === siteMap.settings.path &&
                    "text-primary bg-base-100"
                  } hover:text-primary hover:bg-base-100 h-fit flex flex-col items-center p-2 rounded-lg`}
                  to={siteMap.settings.path}
                >
                  <GoGear fontSize={24} />
                  <p className="capitalize">settings</p>
                </Link>
              </li>
              <li className="flex justify-center">
                <img
                  src={userInfo.avatar}
                  alt="avatar"
                  width={0}
                  height={0}
                  className="h-12 w-12 rounded-full"
                />
              </li>
            </ul>
            <ul>
              <li className="mt-4">
                {" "}
                <Link
                  className={`${
                    location.pathname === siteMap.FAQs.path &&
                    "text-primary bg-base-100"
                  } hover:text-primary hover:bg-base-100 h-fit flex flex-col items-center p-2 rounded-lg`}
                  to={siteMap.FAQs.path}
                >
                  <FaQuestionCircle fontSize={24} />
                  <p className="capitalize">FAQs</p>
                </Link>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </div>
  );
}

SideBar.propTypes = {
  children: PropTypes.node.isRequired
};

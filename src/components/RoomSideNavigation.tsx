
import useTabs from "@/hooks/useTabs";
import RoomActions from "./RoomActions";
import { IconType } from "react-icons";
import {
    FaFacebookMessenger,
    FaSearch,
    FaUsers,
} from "react-icons/fa";
import { RiVideoFill } from "react-icons/ri";
import { useContext } from "react";
import UserContext from "@/contexts/UserContext";
import VideoPlayerContext from "@/contexts/VideoPlayerContext";
import MiniVideoPlayer from "./MiniVideoPlayer";

interface RoomSideNavigationProps {
    room: Room;
}

type RoomView = "chat" | "video player" | "members" | "search";

const views: {
    name: RoomView;
    Icon: IconType;
    onlyAdmin: boolean;
}[] = [
        { name: "search", Icon: FaSearch, onlyAdmin: true },
        { name: "video player", Icon: RiVideoFill, onlyAdmin: false },
        { name: "chat", Icon: FaFacebookMessenger, onlyAdmin: false },
        { name: "members", Icon: FaUsers, onlyAdmin: false },
    ];

export default function RoomSideNavigation({ room }: RoomSideNavigationProps) {
    const user = useContext(UserContext);
    const { videoId } = useContext(VideoPlayerContext);
    const { activeTab, goTo } = useTabs();
    const isAdmin = user._id == (room.admin as User)._id;

    return (
        <div className="w-1/5 h-full flex flex-col border-r border-zinc-800 bg-zinc-950">

            <RoomActions room={room} />

            <div className="h-px w-full bg-zinc-800" />

            <div className="flex flex-col gap-1 px-3 py-3">
                {views.map(({ name, Icon, onlyAdmin }) => {
                    if (onlyAdmin && !isAdmin) return null;

                    const isActive = activeTab === name;

                    return (
                        <button
                            key={name}
                            onClick={() => goTo(name)}
                            className={`
                                w-full flex items-center gap-3 px-3 py-2.5
                                rounded-lg text-sm capitalize
                                transition-all duration-200
                                ${isActive
                                    ? "bg-zinc-800 text-white"
                                    : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                                }
                            `}
                        >
                            <Icon className="text-base shrink-0" />

                            <span>{name}</span>

                            {isActive && (
                                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-color" />
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="grow" />

            {videoId && <MiniVideoPlayer room={room} />}

        </div>
    );
}

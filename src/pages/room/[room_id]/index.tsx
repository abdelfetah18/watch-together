import { TabsManager } from "@/components/TabsManager";

import App from "@/components/Layout/App";
import useRoomNew from "@/hooks/useRoomNew";
import RoomSideNavigation from "@/components/RoomSideNavigation";
import RoomViews from "@/components/RoomViews";
import VideoPlayerContext from "@/contexts/VideoPlayerContext";
import useVideoPlayer from "@/hooks/useVideoPlayer";

export default function Room() {
    const { isLoading, room } = useRoomNew();
    const useVideoPlayerValue = useVideoPlayer({ room });

    return (
        <App title={`room/${room._id}`}>
            {
                !isLoading && (
                    <TabsManager defaultTab="video player">
                        <VideoPlayerContext.Provider value={useVideoPlayerValue}>
                            <div className="w-full h-full overflow-auto flex flex-row dark:bg-zinc-950">
                                <RoomSideNavigation room={room} />
                                <RoomViews room={room} />
                            </div>
                        </VideoPlayerContext.Provider>
                    </TabsManager>
                )
            }
        </App>
    )
}

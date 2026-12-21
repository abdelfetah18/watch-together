import { TabsManager } from "@/components/TabsManager";

import App from "@/components/Layout/App";
import useRoomNew from "@/hooks/useRoomNew";
import RoomSideNavigation from "@/components/RoomSideNavigation";
import RoomViews from "@/components/RoomViews";
import VideoPlayerContext from "@/contexts/VideoPlayerContext";
import useVideoPlayer from "@/hooks/useVideoPlayer";
import { RoomWebSocketProvider } from "@/contexts/WebSocketContext";
import { protectedPageProps } from "@/utils/request_auth";

export function getServerSideProps({ req }) {
    return protectedPageProps(req);
}

function RoomContent({ room }: { room: Room }) {
    const useVideoPlayerValue = useVideoPlayer({ room });

    return (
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

export default function Room() {
    const { isLoading, room } = useRoomNew();

    return (
        <App title={`room/${room._id}`}>
            {!isLoading && room._id && (
                <RoomWebSocketProvider key={room._id} roomId={room._id}>
                    <RoomContent room={room} />
                </RoomWebSocketProvider>
            )}
        </App>
    )
}

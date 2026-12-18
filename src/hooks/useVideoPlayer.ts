import { useContext, useEffect, useRef, useState } from "react";
import UserContext from "@/contexts/UserContext";
import useWebSocket from "@/hooks/useWebSocket";
import { PlayerState } from "@/components/room/YoutubeVIdeoPlayer";

export type UseVideoPlayerReturn = {
    videoPlayerRef: React.MutableRefObject<VideoPlayerObject>;
    onReady: () => void;
    onPlay: () => void;
    onPause: () => void;
    onSync: () => void;
    togglePlay: () => void;
    isPlaying: () => boolean;
    seekTo: (timestamp: number) => void;
    destroy: () => void;
    videoId: string;
    videoInfo: VideoInfo;
    currentTime: number;
    duration: number;
    setVideoId: React.Dispatch<React.SetStateAction<string>>;
    timestampDiff: number;
}

export default function useVideoPlayer({ room }: { room: Room; }): UseVideoPlayerReturn {
    const user = useContext(UserContext);
    const ws = useWebSocket();
    const isAdmin = user._id == (room.admin as User)?._id;
    const videoPlayerRef = useRef<VideoPlayerObject>(null);

    const [videoId, setVideoId] = useState(room.video_player?.video_id);
    const [videoInfo, setVideoInfo] = useState<VideoInfo>({ title: "" });
    const [timestampDiff, setTimestampDiff] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const videoIdRef = useRef(videoId);
    const handlePayloadRef = useRef<(payload: VideoPlayerEventPayload) => void>(() => {});

    videoIdRef.current = videoId;

    const handleVideoPlayerPayload = (payload: VideoPlayerEventPayload): void => {
        if (!videoPlayerRef.current) {
            return;
        }

        if (!isAdmin) {
            handleAction(payload);
        } else {
            if (payload.action == "sync") {
                ws.ws.current?.send<VideoPlayerEventPayload>("video_player", { action: "update", data: { video_url: videoIdRef.current || "", timestamp: videoPlayerRef.current.getCurrentTime() } });
            }
        }
    }

    handlePayloadRef.current = handleVideoPlayerPayload;

    const handleAction = (payload: VideoPlayerEventPayload) => {
        if (!videoPlayerRef.current) {
            return;
        }

        setTimestampDiff(Math.abs(payload.data.timestamp - videoPlayerRef.current.getCurrentTime()));

        if (payload.action == "play") {
            videoPlayerRef.current.play();
        }

        if (payload.action == "pause") {
            videoPlayerRef.current.pause();
        }

        if (payload.action == "start") {
            setVideoId(payload.data.video_url);
            videoPlayerRef.current.start(payload.data.video_url);
        }

        if (payload.action == "update") {
            videoPlayerRef.current.update(payload.data.timestamp);
        }
    }

    useEffect(() => {
        if (!room?._id) {
            return;
        }

        setVideoId(room.video_player?.video_id);
        ws.connect(room._id);
        const socket = ws.ws.current;
        const handleMessage = ({ detail }: CustomEvent<VideoPlayerEventPayload>) => {
            handlePayloadRef.current(detail);
        };
        socket.addEventListener("video_player", handleMessage);

        const syncTimeout = setTimeout(() => {
            if (!isAdmin) {
                socket.send<VideoPlayerEventPayload>("video_player", { action: "sync", data: { video_url: room.video_player?.video_id || "", timestamp: 0 } });
            }
        }, 3000);

        return () => {
            clearTimeout(syncTimeout);
            socket.removeEventListener("video_player", handleMessage);
            socket.close();
        };
    }, [room?._id]);


    const onPause = () => {
        if (!videoPlayerRef.current) {
            return;
        }

        if (isAdmin) {
            let payload: VideoPlayerEventPayload = { action: "pause", data: { video_url: videoId, timestamp: videoPlayerRef.current.getCurrentTime() } };
            ws.ws.current.send("video_player", payload)
        }
    }

    const onPlay = () => {
        if (!videoPlayerRef.current) {
            return;
        }

        if (isAdmin) {
            let payload: VideoPlayerEventPayload = { action: "play", data: { video_url: videoId, timestamp: videoPlayerRef.current.getCurrentTime() } };
            ws.ws.current.send("video_player", payload)
        }
    }

    const onReady = () => {
        const videoPlayer = room.video_player as VideoPlayer | undefined;
        if (videoPlayer.is_playing) {
            videoPlayerRef.current.play();
            videoPlayerRef.current.update(videoPlayer.timestamp);
        }

        setVideoInfo(videoPlayerRef.current.getVideoInfo());
        setDuration(videoPlayerRef.current.getDuration());
        const intervalId = setInterval(() => {
            if (!videoPlayerRef.current) {
                clearInterval(intervalId);
                return;
            }
            setCurrentTime(videoPlayerRef.current.getCurrentTime());
        }, 1000);
    }

    const onSync = () => {
        if (!videoPlayerRef.current) {
            return;
        }

        if (!isAdmin) {
            let payload: VideoPlayerEventPayload = { action: "sync", data: { video_url: videoId, timestamp: videoPlayerRef.current.getCurrentTime() } };
            ws.ws.current.send("video_player", payload)
        }
    }

    const togglePlay = () => {
        if (!videoPlayerRef.current) {
            return;
        }

        if (videoPlayerRef.current.getPlayerState() == PlayerState.PLAYING) {
            videoPlayerRef.current.pause();
        } else {
            videoPlayerRef.current.play();
        }
    }

    const isPlaying = () => {
        if (!videoPlayerRef.current) {
            return false;
        }

        return videoPlayerRef.current.getPlayerState() == PlayerState.PLAYING;
    }

    const seekTo = (timestamp: number): void => {
        videoPlayerRef.current.update(timestamp);
    }

    const destroy = () => {
        setVideoInfo({ title: "", author: "" });
        setCurrentTime(0);
        setDuration(0);
        setVideoId("");
        videoPlayerRef.current.destroy();
    }

    return {
        videoPlayerRef,
        onReady,
        onPlay,
        onPause,
        onSync,
        togglePlay,
        isPlaying,
        seekTo,
        destroy,
        videoInfo,
        currentTime,
        duration,
        timestampDiff,
        videoId, setVideoId,
    };
}

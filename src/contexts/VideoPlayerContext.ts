import { UseVideoPlayerReturn } from "@/hooks/useVideoPlayer";
import { createContext } from "react";

export default createContext<UseVideoPlayerReturn>({
    onPause: () => { },
    onPlay: () => { },
    onReady: () => { },
    onSync: () => { },
    setVideoId: () => { },
    togglePlay: () => { },
    isPlaying: () => false,
    seekTo: () => { },
    destroy: () => { },
    timestampDiff: 0,
    videoId: "",
    videoPlayerRef: null,
    videoInfo: { title: "" },
    currentTime: 0,
    duration: 0,
});
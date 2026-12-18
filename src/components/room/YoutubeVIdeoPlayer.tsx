import { MutableRefObject, useEffect, useRef } from "react";

interface YoutubeVideoPlayerProps {
    videoId: string;
    videoPlayerRef: MutableRefObject<VideoPlayerObject>;
    onPlay: () => void;
    onPause: () => void;
    onReady: () => void;
}

class YoutubeVideoPlayerObject implements VideoPlayerObject {
    private isDestroyed = false;

    constructor(private ytPlayer: YT.Player, private playerElement: HTMLElement) { }

    destroy() {
        if (this.isDestroyed) {
            return;
        }

        this.isDestroyed = true;
        this.ytPlayer.destroy();
        this.playerElement.remove();
    }

    play() {
        this.ytPlayer.playVideo();
    }

    pause() {
        this.ytPlayer.pauseVideo();
    }

    start(videoId: string) {
        this.ytPlayer.loadVideoById(videoId, 0);
    }

    update(timestamp: number) {
        this.ytPlayer.seekTo(timestamp, true);
    }

    getCurrentTime(): number {
        return this.ytPlayer.getCurrentTime();
    }

    getDuration(): number {
        return this.ytPlayer.getDuration();
    }

    getPlayerState(): PlayerState {
        return this.ytPlayer.getPlayerState();
    }

    getVideoInfo(): VideoInfo {
        return {
            title: this.ytPlayer.getVideoData().title,
            author: this.ytPlayer.getVideoData().author,
        };
    }
}

export enum PlayerState {
    UNSTARTED = -1,
    ENDED = 0,
    PLAYING = 1,
    PAUSED = 2,
    BUFFERING = 3,
    CUED = 5,
}

export default function YoutubeVideoPlayer({ videoPlayerRef, videoId, onPause, onPlay, onReady }: YoutubeVideoPlayerProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const playerElement = document.createElement("div");
        playerElement.style.width = "100%";
        playerElement.style.height = "100%";
        containerRef.current.appendChild(playerElement);

        const youtubePlayer = new YT.Player(playerElement, {
            videoId,
            width: "100%",
            height: "100%",
            events: {
                onStateChange: () => {
                    if (youtubePlayer.getPlayerState() == YT.PlayerState.PAUSED) { onPause(); }
                    if (youtubePlayer.getPlayerState() == YT.PlayerState.PLAYING) { onPlay(); }
                },
                onReady: (event) => {
                    const iframe = event.target.getIframe();
                    iframe.style.width = "100%";
                    iframe.style.height = "100%";
                    iframe.style.display = "block";
                    onReady();
                },
            },
            playerVars: {
                // controls: 0,
                fs: 1,
                rel: 0,
                loop: 0,
            },
        });

        const playerObject = new YoutubeVideoPlayerObject(youtubePlayer, playerElement);
        videoPlayerRef.current = playerObject;

        return () => {
            playerObject.destroy();
            if (videoPlayerRef.current === playerObject) {
                videoPlayerRef.current = null;
            }
        }
    }, []);

    return (
        <div ref={containerRef} className="w-full h-full aspect-video rounded-lg"></div>
    )
}

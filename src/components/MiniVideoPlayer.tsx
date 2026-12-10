import VideoPlayerContext from "@/contexts/VideoPlayerContext";
import { updateVideoPlayerById } from "@/services/VideoPlayerService";
import { formatDuration } from "@/utils/time";
import { useContext, useState } from "react";
import {
    FaPlay,
    FaPause,
    FaEllipsisV,
    FaStop,
} from "react-icons/fa";
import { RiVideoFill } from "react-icons/ri";

interface MiniVideoPlayerProps {
    room: Room;
}

export default function MiniVideoPlayer({ room }: MiniVideoPlayerProps) {
    const [showPlayerMenu, setShowPlayerMenu] = useState(false);

    const {
        videoInfo,
        currentTime,
        duration,
        togglePlay,
        isPlaying,
        seekTo,
        destroy,
    } = useContext(VideoPlayerContext);

    const progress = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

    const stopVideo = async (): Promise<void> => {
        await updateVideoPlayerById(room._id, room.video_player._id, { video_id: "", is_playing: false, timestamp: 0 });
        destroy();
    }

    return (
        <div className="mt-auto border-t border-zinc-800/80 bg-[#111113] p-3">
            <div className="relative overflow-visible rounded-xl border border-white/[0.06] bg-[#1a1a1e]">

                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary-color/[0.10] via-transparent to-transparent pointer-events-none" />

                <div className="relative p-3">

                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <RiVideoFill className="text-primary-color text-sm" />
                            <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-zinc-400">
                                Now Playing
                            </span>
                        </div>

                        {videoInfo.title && (
                            <span className="flex items-center gap-1.5 text-[10px] text-emerald-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                In sync
                            </span>
                        )}
                    </div>

                    <div className="min-w-0 mb-4">
                        <p
                            title={videoInfo.title}
                            className="text-sm font-semibold text-zinc-100 truncate leading-5"
                        >
                            {videoInfo.title || "Nothing playing"}
                        </p>

                        {videoInfo.author && (
                            <p className="text-xs text-zinc-500 truncate mt-1">
                                {videoInfo.author}
                            </p>
                        )}
                    </div>


                    <div className="mb-3">
                        <div
                            className="
                group relative w-full h-5
                flex items-center cursor-pointer
                select-none touch-none
            "
                            onPointerDown={(e) => {
                                if (!duration) return;

                                const seek = (event: PointerEvent | React.PointerEvent) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const percentage = Math.max(
                                        0,
                                        Math.min(1, (event.clientX - rect.left) / rect.width)
                                    );

                                    seekTo(percentage * duration);
                                };

                                seek(e);

                                const target = e.currentTarget;
                                target.setPointerCapture(e.pointerId);
                            }}
                            onPointerMove={(e) => {
                                if (!duration || !e.buttons) return;

                                const rect = e.currentTarget.getBoundingClientRect();
                                const percentage = Math.max(
                                    0,
                                    Math.min(1, (e.clientX - rect.left) / rect.width)
                                );

                                seekTo(percentage * duration);
                            }}
                        >
                            <div className="
                relative w-full h-[4px]
                rounded-full bg-zinc-700
                group-hover:h-[6px]
                transition-all duration-150
            ">
                                <div
                                    className="
                        absolute left-0 top-0 h-full
                        rounded-full bg-primary-color
                        transition-[width] duration-150
                    "
                                    style={{
                                        width: `${progress}%`,
                                    }}
                                />

                                <div
                                    className="
                        absolute top-1/2 -translate-y-1/2
                        w-3 h-3 rounded-full
                        bg-white shadow-md
                        opacity-0 group-hover:opacity-100
                        transition-opacity duration-150
                    "
                                    style={{
                                        left: `${progress}%`,
                                        transform: "translate(-50%, -50%)",
                                    }}
                                />
                            </div>
                        </div>

                        <div className="
            flex justify-between mt-1
            text-[10px] font-medium
            text-zinc-500 tabular-nums
        ">
                            <span>{formatDuration(currentTime)}</span>
                            <span>{formatDuration(duration)}</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="text-[10px] text-zinc-500">
                            Room playback
                        </span>

                        <div className="flex items-center gap-2">

                            <button
                                onClick={togglePlay}
                                disabled={!videoInfo.title}
                                className="
                                w-9 h-9 flex items-center justify-center
                                rounded-xl bg-primary-color text-white
                                shadow-lg shadow-primary-color/20
                                hover:brightness-110 active:scale-95
                                transition-all
                                disabled:opacity-40 disabled:cursor-not-allowed
                            "
                                title={isPlaying() ? "Pause" : "Play"}
                            >
                                {isPlaying()
                                    ? <FaPause className="text-xs" />
                                    : <FaPlay className="text-xs ml-0.5" />
                                }
                            </button>

                            <div className="relative">
                                <button
                                    onClick={() => setShowPlayerMenu(prev => !prev)}
                                    className="
                                    w-9 h-9 flex items-center justify-center
                                    rounded-xl text-zinc-400
                                    hover:text-white hover:bg-white/[0.06]
                                    transition-all
                                "
                                    title="More options"
                                >
                                    <FaEllipsisV className="text-xs" />
                                </button>

                                {showPlayerMenu && (
                                    <div className="
                                    absolute bottom-full right-0 mb-2
                                    w-44 p-1.5 rounded-xl
                                    bg-[#252529] border border-white/[0.08]
                                    shadow-xl shadow-black/30 z-50
                                ">
                                        <button
                                            onClick={() => {
                                                stopVideo();
                                                setShowPlayerMenu(false);
                                            }}
                                            disabled={!videoInfo.title}
                                            className="
                                            w-full flex items-center gap-2.5
                                            px-3 py-2.5 rounded-lg
                                            text-sm text-red-400
                                            hover:bg-red-500/10
                                            transition-colors
                                            disabled:opacity-40 disabled:cursor-not-allowed
                                        "
                                        >
                                            <FaStop className="text-xs" />
                                            <span>Stop video</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
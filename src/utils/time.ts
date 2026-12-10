export function formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds / 60) % 60;
    const remainingSeconds = Math.floor(seconds) % 60;

    const time = [
        ...(hours > 0 ? [String(hours).padStart(2, '0')] : []),
        String(minutes).padStart(2, '0'),
        String(remainingSeconds).padStart(2, '0')
    ];

    return time.join(':');
}
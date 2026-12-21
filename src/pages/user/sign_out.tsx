import { useEffect, useState } from "react";
import { signOut } from "@/services/UserService";

export default function SignOut() {
    const [error, setError] = useState("");

    useEffect(() => {
        async function handleSignOut() {
            const result = await signOut();
            if (result.isSuccess()) {
                localStorage.removeItem("user_session");
                window.location.replace("/user/sign_in");
                return;
            }

            setError(result.error);
        }

        handleSignOut();
    }, []);

    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 font-bold text-base">
            {error ? (
                <>
                    <p>{error}</p>
                    <button onClick={() => window.location.reload()} className="text-blue-500 underline">
                        Try again
                    </button>
                </>
            ) : (
                <p>Signing out...</p>
            )}
        </div>
    )
}

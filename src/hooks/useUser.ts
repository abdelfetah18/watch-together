import { auth } from "@/services/UserService";
import { useEffect, useState } from "react";

export default function useUser() {
    const [user, setUser] = useState<User>({
        _id: "",
        profile_image: { url: "" },
        username: "",
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        getUser();
    }, []);

    async function getUser() {
        try {
            const result = await auth();
            if (result.isSuccess()) {
                console.log({ result });
                setUser(result.value);
            }
        } finally {
            setIsLoading(false);
        }
    }

    return { user, isLoading };
}

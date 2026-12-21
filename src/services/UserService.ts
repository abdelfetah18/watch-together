import Result from "@/utils/Result";
import axios from "axios";

export async function signIn(username: string, password: string): Promise<Result<string, UserSession>> {
    try {
        const response = await axios.post("/api/auth/sign_in", { username, password });
        const body = response.data;
        return Result.success(body.data);
    } catch (error) {
        if (error.response) {
            const body = error.response.data;
            return Result.failure(body.message);
        }
    }
}

export async function signUp(username: string, email: string, password: string): Promise<Result<string, UserSession>> {
    try {
        const response = await axios.post("/api/auth/sign_up", { username, email, password });
        const body = response.data;
        return Result.success(body.data);
    } catch (error) {
        if (error.response) {
            const body = error.response.data;
            return Result.failure(body.message);
        }
    }
}

export async function signOut(): Promise<Result<string, void>> {
    try {
        await axios.post("/api/auth/sign_out");
        return Result.success(undefined);
    } catch (error) {
        if (error.response) {
            return Result.failure(error.response.data.message);
        }
        return Result.failure("Unable to sign out. Please try again.");
    }
}


export async function auth(): Promise<Result<string, User>> {
    try {
        const response = await axios.get("/api/user");
        const body = response.data;
        return Result.success(body.data);
    } catch (error) {
        if (error.response) {
            const body = error.response.data;
            return Result.failure(body.message);
        }
    }
}

export function saveUserSession(userSession: UserSession): void {
    localStorage.setItem("user_session", JSON.stringify(userSession));
}

export async function updateUserProfilePicture(profileImage: File): Promise<Result<string, User>> {
    try {
        const formData = new FormData();
        formData.set("profile_image", profileImage);
        const response = await axios.post("/api/user/update_profile_image", formData);
        const body = response.data;
        return Result.success(body.data);
    } catch (error) {
        if (error.response) {
            const body = error.response.data;
            return Result.failure(body.message);
        }
    }
}

export async function updateUserProfile(updateUser: UpdateUser): Promise<Result<string, User>> {
    try {
        const response = await axios.post("/api/user", updateUser);
        const body = response.data;
        return Result.success(body.data);
    } catch (error) {
        if (error.response) {
            const body = error.response.data;
            return Result.failure(body.message);
        }
    }
}

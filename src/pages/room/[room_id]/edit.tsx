import { protectedPageProps } from "@/utils/request_auth";
import RoomForm from "@/components/room/RoomForm";

export function getServerSideProps({ req }) {
    return protectedPageProps(req);
}

export default function Edit() {
    return <RoomForm isEditState={true} />
}
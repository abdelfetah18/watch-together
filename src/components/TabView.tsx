import useTabs from "@/hooks/useTabs";
import { ReactNode } from "react";

type TabViewProps = {
    id: string;
    children: ReactNode;
};

const TabView: React.FC<TabViewProps> = ({
    id,
    children,
}) => {
    const { activeTab } = useTabs();

    return <div
        className="w-full h-full"
        style={{
            display: activeTab !== id ? "none" : "block",
        }}
    >{children}</div>;
};

export default TabView;
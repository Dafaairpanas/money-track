import Sidebar from "@/components/Sidebar";
import BottomNav from "@/components/BottomNav";
import SyncStatusBar from "@/components/SyncStatusBar";
import { SidebarProvider } from "@/context/SidebarContext";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <SidebarProvider>
            <div className="flex h-screen overflow-hidden bg-background-light dark:bg-background-dark">
                <Sidebar />
                <div className="flex-1 flex flex-col overflow-hidden">
                    <SyncStatusBar />
                    <main className="flex-1 overflow-y-auto relative pb-16 md:pb-0">
                        {children}
                    </main>
                </div>
                <BottomNav />
            </div>
        </SidebarProvider>
    );
}

import { useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { Menu, X } from "lucide-react";

import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";

const HomePage = () => {
  const { selectedUser } = useChatStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-base-200">
      <div className="flex items-center justify-center pt-20 px-4 pb-4">
        <div className="bg-base-100 rounded-lg shadow-cl w-full max-w-6xl h-[calc(100vh-8rem)] relative overflow-hidden">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="lg:hidden absolute top-4 left-4 z-[60] btn btn-sm btn-primary shadow-lg hover:btn-primary-focus transition-all duration-200 hover:scale-105"
            aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
          >
            <div
              className={`transition-transform duration-200 ${
                isSidebarOpen ? "rotate-90" : "rotate-0"
              }`}
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </div>
          </button>

          <div className="flex h-full rounded-lg overflow-hidden">
            {/* Mobile Overlay */}
            {isSidebarOpen && (
              <div
                className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-[45]"
                onClick={() => setIsSidebarOpen(false)}
              />
            )}

            {/* Sidebar */}
            <div
              className={`
                lg:relative lg:translate-x-0 lg:block
                ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
                fixed lg:static inset-y-0 left-0 z-50 lg:z-auto
                transition-transform duration-300 ease-in-out
                w-72 lg:w-72
              `}
            >
              <Sidebar onClose={() => setIsSidebarOpen(false)} />
            </div>

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              <div className="h-full lg:pt-0 pt-14">
                {!selectedUser ? <NoChatSelected /> : <ChatContainer />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default HomePage;

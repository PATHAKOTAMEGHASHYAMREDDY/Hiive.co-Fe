import { useState } from "react";
import { Menu, X } from "lucide-react";
import RoomList from "../components/RoomList";
import RoomChat from "../components/RoomChat";

const StudyRoomsPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-base-200 pt-16 pb-4">
      <div className="flex h-[calc(100vh-4rem)] max-w-6xl mx-auto bg-base-100 relative overflow-hidden rounded-lg">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="lg:hidden absolute top-4 left-4 z-[60] btn btn-sm btn-primary shadow-lg hover:btn-primary-focus transition-all duration-200 hover:scale-105"
          aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
        >
          <div className={`transition-transform duration-200 ${isSidebarOpen ? 'rotate-90' : 'rotate-0'}`}>
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </div>
        </button>

        {/* Mobile Overlay */}
        {isSidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-[45]"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Room List Sidebar */}
        <div
          className={`
            lg:relative lg:translate-x-0 lg:block
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            fixed lg:static inset-y-0 left-0 z-50 lg:z-auto
            transition-transform duration-300 ease-in-out
            w-80 lg:w-80
          `}
        >
          <RoomList onClose={() => setIsSidebarOpen(false)} />
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 min-w-0">
          <div className="h-full lg:pt-0 pt-14">
            <RoomChat />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyRoomsPage;
import { useState, useRef, useEffect } from "react";
import { Send, Paperclip, AtSign } from "lucide-react";

const MentionInput = ({ 
  value, 
  onChange, 
  onSubmit, 
  onFileSelect,
  placeholder = "Type a message...",
  roomMembers = [],
  disabled = false 
}) => {
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionPosition, setMentionPosition] = useState(0);
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0);
  
  const inputRef = useRef(null);
  const mentionListRef = useRef(null);

  useEffect(() => {
    if (mentionQuery) {
      const filtered = roomMembers.filter(member =>
        member.fullName.toLowerCase().includes(mentionQuery.toLowerCase())
      );
      setFilteredMembers(filtered);
      setSelectedMentionIndex(0);
    }
  }, [mentionQuery, roomMembers]);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    const cursorPosition = e.target.selectionStart;
    
    onChange(newValue);

    // Check for @ mentions
    const textBeforeCursor = newValue.slice(0, cursorPosition);
    const mentionMatch = textBeforeCursor.match(/@(\w*)$/);
    
    if (mentionMatch) {
      setShowMentions(true);
      setMentionQuery(mentionMatch[1]);
      setMentionPosition(mentionMatch.index);
    } else {
      setShowMentions(false);
      setMentionQuery("");
    }
  };

  const handleKeyDown = (e) => {
    if (showMentions && filteredMembers.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedMentionIndex(prev => 
          prev < filteredMembers.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedMentionIndex(prev => 
          prev > 0 ? prev - 1 : filteredMembers.length - 1
        );
      } else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        insertMention(filteredMembers[selectedMentionIndex]);
        return;
      } else if (e.key === "Escape") {
        setShowMentions(false);
        return;
      }
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit(e);
    }
  };

  const insertMention = (member) => {
    const beforeMention = value.slice(0, mentionPosition);
    const afterMention = value.slice(inputRef.current.selectionStart);
    const newValue = `${beforeMention}@${member.fullName} ${afterMention}`;
    
    onChange(newValue);
    setShowMentions(false);
    
    // Focus back to input and set cursor position
    setTimeout(() => {
      inputRef.current.focus();
      const newCursorPosition = mentionPosition + member.fullName.length + 2;
      inputRef.current.setSelectionRange(newCursorPosition, newCursorPosition);
    }, 0);
  };

  const handleMentionClick = (member) => {
    insertMention(member);
  };

  return (
    <div className="relative">
      <form onSubmit={onSubmit} className="flex gap-2 items-end">
        <button
          type="button"
          onClick={onFileSelect}
          className="btn btn-ghost btn-sm"
          disabled={disabled}
        >
          <Paperclip size={16} />
        </button>
        
        <div className="flex-1 relative">
          <textarea
            ref={inputRef}
            value={value}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="textarea textarea-bordered w-full resize-none min-h-[2.5rem] max-h-32"
            rows={1}
            disabled={disabled}
            style={{
              height: 'auto',
              minHeight: '2.5rem'
            }}
            onInput={(e) => {
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px';
            }}
          />
          
          {/* Mention Suggestions */}
          {showMentions && filteredMembers.length > 0 && (
            <div 
              ref={mentionListRef}
              className="absolute bottom-full left-0 mb-2 bg-base-100 border border-base-300 rounded-lg shadow-lg z-50 max-h-48 overflow-y-auto min-w-48"
            >
              <div className="p-2 border-b border-base-300 text-xs text-base-content/60 flex items-center gap-1">
                <AtSign size={12} />
                Mention someone
              </div>
              {filteredMembers.map((member, index) => (
                <button
                  key={member._id}
                  type="button"
                  onClick={() => handleMentionClick(member)}
                  className={`w-full p-2 text-left hover:bg-base-200 flex items-center gap-2 ${
                    index === selectedMentionIndex ? 'bg-base-200' : ''
                  }`}
                >
                  <img
                    src={member.profilePic || "/avatar.png"}
                    alt={member.fullName}
                    className="w-6 h-6 rounded-full"
                  />
                  <span className="text-sm">{member.fullName}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        
        <button 
          type="submit" 
          className="btn btn-primary btn-sm"
          disabled={disabled || (!value.trim())}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};

export default MentionInput;
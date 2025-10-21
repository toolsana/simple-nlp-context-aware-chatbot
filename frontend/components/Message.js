// frontend/components/Message.js
export default function Message({ text, isUser, timestamp, suggestions, options, onSuggestionClick }) {
  return (
    <div className={'flex ' + (isUser ? 'justify-end' : 'justify-start') + ' mb-4'}>
      <div
        className={'max-w-[70%] rounded-lg px-4 py-2 ' + (
          isUser
            ? 'bg-blue-500 text-white rounded-br-none'
            : 'bg-gray-200 text-gray-800 rounded-bl-none'
        )}
      >
        <p className="text-sm whitespace-pre-wrap">{text}</p>

        {/* Show suggestions as clickable buttons */}
        {!isUser && suggestions && suggestions.length > 0 && (
          <div className="mt-3 space-y-2">
            {suggestions.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => onSuggestionClick(suggestion)}
                className="block w-full text-left px-3 py-2 bg-white hover:bg-gray-100 rounded text-sm text-gray-700 border border-gray-300 transition-colors cursor-pointer"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {/* Show options as clickable cards */}
        {!isUser && options && options.length > 0 && (
          <div className="mt-3 space-y-2">
            {options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => onSuggestionClick(option.label)}
                className="block w-full text-left px-3 py-2 bg-white hover:bg-gray-100 rounded text-sm text-gray-700 border border-gray-300 transition-colors cursor-pointer"
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        {timestamp && (
          <p className={'text-xs mt-1 ' + (isUser ? 'text-blue-100' : 'text-gray-500')}>
            {new Date(timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        )}
      </div>
    </div>
  );
}

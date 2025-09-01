import { useState } from "react";
import { MessageCircle, X } from "lucide-react";

export default function WhatsAppChat() {
  const [isOpen, setIsOpen] = useState(false);
  
  // WhatsApp business number for the platform
  const whatsappNumber = "+27123456789"; // Replace with actual platform WhatsApp number
  const message = "Hi! I'm interested in finding a verified service provider through WorxNet.";
  
  const openWhatsApp = () => {
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat widget tooltip */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 mb-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 w-64 border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Need Help?</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">Chat with us on WhatsApp</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              data-testid="close-whatsapp-tooltip"
            >
              <X size={16} />
            </button>
          </div>
          <button
            onClick={openWhatsApp}
            className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors"
            data-testid="open-whatsapp-chat"
          >
            <MessageCircle size={18} />
            Start Chat
          </button>
        </div>
      )}

      {/* Floating WhatsApp button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 bg-opacity-90 hover:bg-opacity-100"
        data-testid="whatsapp-float-button"
        aria-label="Open WhatsApp chat"
      >
        <MessageCircle size={24} />
      </button>
    </div>
  );
}
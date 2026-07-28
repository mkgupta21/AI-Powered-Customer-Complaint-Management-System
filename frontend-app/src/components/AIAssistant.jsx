import React, { useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { UploadCloud, FileText, Send, CheckCircle2, Loader2, Bot } from 'lucide-react';
import axios from 'axios';
import { fillExtractedData } from '../store/complaintSlice';
import { setExtractionStatus, addChatMessage, setDocumentContext } from '../store/assistantSlice';

export default function AIAssistant() {
  const dispatch = useDispatch();
  const { isExtracting, extractionProgress, chatHistory, documentContext } = useSelector(state => state.assistant);
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' or 'paste'
  const [pasteText, setPasteText] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    dispatch(setExtractionStatus({ isExtracting: true, progress: 10 }));
    
    const formData = new FormData();
    formData.append('file', file);

    processExtraction(formData);
  };

  const handleTextSubmit = () => {
    if (!pasteText.trim()) return;
    
    dispatch(setExtractionStatus({ isExtracting: true, progress: 10 }));
    const formData = new FormData();
    formData.append('text', pasteText);
    
    processExtraction(formData);
  };

  const processExtraction = async (formData) => {
    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        dispatch({ type: 'assistant/setExtractionStatus', payload: { isExtracting: true, progress: Math.min(90, extractionProgress + 15) } });
      }, 500);

      const res = await axios.post('http://localhost:8000/api/complaints/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      clearInterval(progressInterval);
      dispatch(setExtractionStatus({ isExtracting: false, progress: 100 }));
      
      if (res.data.extracted_data) {
        dispatch(fillExtractedData(res.data.extracted_data));
        dispatch(setDocumentContext(res.data.original_text));
        
        // Add intro message to chat
        dispatch(addChatMessage({
          role: 'assistant',
          content: "I have successfully analyzed the document and auto-filled the form. What else would you like to know about this complaint?"
        }));
      }

    } catch (error) {
      console.error("Extraction error:", error);
      dispatch(setExtractionStatus({ isExtracting: false, progress: 0 }));
      alert("Failed to process document. Make sure the backend is running and GROQ_API_KEY is set.");
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !documentContext) return;

    const userMessage = chatInput;
    setChatInput('');
    dispatch(addChatMessage({ role: 'user', content: userMessage }));
    
    setIsChatting(true);
    try {
      const res = await axios.post('http://localhost:8000/api/complaints/chat', {
        message: userMessage,
        context: documentContext,
        history: chatHistory.slice(-5) // Send last 5 msgs
      });
      
      dispatch(addChatMessage({ role: 'assistant', content: res.data.reply }));
    } catch (error) {
      console.error(error);
      dispatch(addChatMessage({ role: 'assistant', content: "Sorry, I couldn't process your request." }));
    } finally {
      setIsChatting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 relative">
      
      {/* Top Section: Upload/Paste */}
      <div className="p-6 shrink-0">
        
        {!documentContext ? (
          <>
            <div className="flex bg-slate-200/50 p-1 rounded-lg mb-4">
              <button 
                onClick={() => setActiveTab('upload')}
                className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-all ${activeTab === 'upload' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Upload File
              </button>
              <button 
                onClick={() => setActiveTab('paste')}
                className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-all ${activeTab === 'paste' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Paste Text
              </button>
            </div>

            {activeTab === 'upload' ? (
              <div 
                className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-center bg-white cursor-pointer hover:bg-slate-50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  className="hidden" 
                  accept=".pdf,.txt,.docx"
                />
                <UploadCloud className="w-8 h-8 text-blue-500 mb-3" />
                <p className="text-sm font-medium text-slate-700 mb-1">Drag & drop complaint document here</p>
                <p className="text-xs text-blue-600">or click to browse</p>
                
                <div className="mt-4 text-[10px] text-slate-400">
                  Supported formats: PDF, DOCX, TXT<br/>
                  Max file size: 10MB
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <textarea 
                  className="w-full h-32 p-3 text-sm rounded-xl border border-slate-200 outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100 bg-white resize-none"
                  placeholder="Paste email or text here..."
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                />
                <button 
                  onClick={handleTextSubmit}
                  disabled={isExtracting || !pasteText.trim()}
                  className="w-full py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-700 disabled:opacity-50 transition-colors"
                >
                  Analyze Text
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-medium text-emerald-800">Document Processed</h4>
              <p className="text-xs text-emerald-600 mt-1 leading-relaxed">
                The complaint data has been successfully extracted and populated in the form.
              </p>
              <button 
                onClick={() => dispatch(setDocumentContext(''))}
                className="text-xs font-medium text-emerald-700 underline mt-2"
              >
                Process another document
              </button>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {isExtracting && (
          <div className="mt-6">
            <div className="flex justify-between text-xs font-medium mb-2">
              <span className="text-slate-600 uppercase tracking-wider text-[10px]">Extraction Progress</span>
              <span className="text-blue-600">{extractionProgress}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-blue-600 h-1.5 rounded-full transition-all duration-300 ease-out" 
                style={{ width: `${extractionProgress}%` }}
              ></div>
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              Analyzing document content and extracting key details...
            </p>
          </div>
        )}

      </div>

      {/* Chat Interface */}
      <div className="flex-1 flex flex-col min-h-0 border-t border-slate-200 bg-white">
        
        {/* Chat Header */}
        <div className="p-3 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider px-6 bg-slate-50/50">
          AI Assistant Chat
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {chatHistory.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 px-6">
              <Bot className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-sm">Upload a document first, then you can ask me questions about it here.</p>
            </div>
          ) : (
            chatHistory.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs ${msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-blue-100 text-blue-600'}`}>
                  {msg.role === 'user' ? 'U' : 'AI'}
                </div>
                <div className={`px-4 py-2.5 rounded-2xl text-sm max-w-[85%] ${
                  msg.role === 'user' 
                    ? 'bg-slate-100 text-slate-800 rounded-tr-sm' 
                    : 'bg-blue-50 text-slate-800 border border-blue-100 rounded-tl-sm'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))
          )}
          {isChatting && (
            <div className="flex gap-3">
              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <Loader2 className="w-3 h-3 animate-spin" />
              </div>
              <div className="px-4 py-2.5 rounded-2xl text-sm max-w-[85%] bg-blue-50 text-slate-800 border border-blue-100 rounded-tl-sm">
                <span className="flex gap-1 items-center h-4">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></span>
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 bg-white">
          <div className="relative flex items-center">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={!documentContext}
              placeholder={documentContext ? "Ask anything about the complaint..." : "Upload a document to chat"}
              className="w-full text-sm pl-4 pr-12 py-3 rounded-full border border-slate-200 focus:outline-none focus:border-blue-300 focus:ring-4 focus:ring-blue-50 disabled:bg-slate-50 disabled:text-slate-400 transition-all"
            />
            <button 
              type="submit"
              disabled={!documentContext || !chatInput.trim() || isChatting}
              className="absolute right-2 p-1.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] text-center text-slate-400 mt-2">
            AI responses may contain errors. Please verify information.
          </p>
        </form>

      </div>

    </div>
  );
}

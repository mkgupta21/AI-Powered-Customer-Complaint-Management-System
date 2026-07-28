import React from 'react';
import ComplaintForm from './components/ComplaintForm';
import AIAssistant from './components/AIAssistant';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-7xl w-full flex flex-col md:flex-row gap-6 bg-white shadow-xl rounded-2xl overflow-hidden min-h-[85vh]">
        
        {/* Left Side: Complaint Form */}
        <div className="w-full md:w-2/3 p-8 overflow-y-auto border-r border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-semibold text-slate-800">Log Customer Complaint</h1>
              <p className="text-sm text-slate-500">API & FDF Quality Assurance Module</p>
            </div>
            <div className="px-3 py-1 bg-amber-50 text-amber-700 text-xs font-medium rounded-full border border-amber-200">
              Pending Triage
            </div>
          </div>
          <ComplaintForm />
        </div>

        {/* Right Side: AI Assistant */}
        <div className="w-full md:w-1/3 bg-slate-50/50 flex flex-col">
          <div className="p-6 border-b border-slate-200 bg-white flex items-center gap-2">
            <span className="text-blue-600">✨</span>
            <h2 className="font-medium text-slate-800">AI Complaint Intake Assistant</h2>
            <span className="ml-auto text-[10px] uppercase font-bold tracking-wider text-blue-600 bg-blue-100 px-2 py-0.5 rounded">Beta</span>
          </div>
          <AIAssistant />
        </div>

      </div>
    </div>
  );
}

export default App;

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateField } from '../store/complaintSlice';
import axios from 'axios';

const SectionHeader = ({ num, title }) => (
  <div className="flex items-center gap-2 mb-4 mt-8 first:mt-0">
    <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-medium">
      {num}
    </div>
    <h3 className="text-xs font-bold text-slate-500 tracking-wider uppercase">{title}</h3>
  </div>
);

const InputField = ({ label, field, type = 'text', isTextArea = false }) => {
  const dispatch = useDispatch();
  const value = useSelector((state) => state.complaint[field]);
  
  // Highlight if auto-filled (basic check if not empty, in reality you'd track origin)
  const isFilled = value && value.length > 0;

  return (
    <div className="flex flex-col gap-1.5 mb-4 w-full">
      <label className="text-xs font-medium text-slate-700">{label}</label>
      {isTextArea ? (
        <textarea
          className={`w-full text-sm p-2.5 rounded-lg border focus:ring-2 focus:ring-blue-100 outline-none transition-colors min-h-[100px] resize-y ${isFilled ? 'bg-blue-50/50 border-blue-200 text-slate-800' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
          placeholder="Awaiting AI extraction..."
          value={value}
          onChange={(e) => dispatch(updateField({ field, value: e.target.value }))}
        />
      ) : (
        <input
          type={type}
          className={`w-full text-sm p-2.5 rounded-lg border focus:ring-2 focus:ring-blue-100 outline-none transition-colors ${isFilled ? 'bg-blue-50/50 border-blue-200 text-slate-800' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
          placeholder="Awaiting AI extraction..."
          value={value}
          onChange={(e) => dispatch(updateField({ field, value: e.target.value }))}
        />
      )}
    </div>
  );
};

export default function ComplaintForm() {
  const complaintData = useSelector((state) => state.complaint);
  const dispatch = useDispatch();

  const handleSave = async () => {
    try {
      const res = await axios.post('http://localhost:8000/api/complaints', complaintData);
      alert('Complaint saved successfully (ID: ' + res.data.id + ')');
    } catch (error) {
      console.error(error);
      alert('Failed to save complaint.');
    }
  };

  return (
    <div className="w-full">
      <SectionHeader num="1" title="ORIGIN & CUSTOMER DETAILS" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField label="Complaint Source" field="complaint_source" />
        <InputField label="Customer Name" field="customer_name" />
      </div>

      <SectionHeader num="2" title="PRODUCT & BATCH IDENTIFICATION" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField label="Product Name" field="product_name" />
        <InputField label="Product Strength/Grade" field="product_strength_grade" />
        <InputField label="Batch/Lot Number" field="batch_lot_number" />
        <InputField label="Manufacturing Date" field="manufacturing_date" type="date" />
        <InputField label="Expiry Date" field="expiry_date" type="date" />
        <InputField label="Quantity Affected" field="quantity_affected" />
      </div>

      <SectionHeader num="3" title="COMPLAINT DETAILS" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InputField label="Complaint Type" field="complaint_type" />
        <InputField label="Complaint Date" field="complaint_date" type="date" />
      </div>
      <InputField label="Detailed Complaint Description" field="detailed_complaint_description" isTextArea />

      <SectionHeader num="4" title="INITIAL ASSESSMENT & PRIORITY" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5 mb-4 w-full">
          <label className="text-xs font-medium text-slate-700 flex items-center justify-between">
            Initial Severity
            {complaintData.ai_risk_classification && (
              <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">
                AI Suggested: {complaintData.ai_risk_classification}
              </span>
            )}
          </label>
          <select 
            className={`w-full text-sm p-2.5 rounded-lg border focus:ring-2 focus:ring-blue-100 outline-none transition-colors ${complaintData.initial_severity ? 'bg-blue-50/50 border-blue-200 text-slate-800' : 'bg-slate-50 border-slate-200 text-slate-500'}`}
            value={complaintData.initial_severity || ''}
            onChange={(e) => dispatch(updateField({ field: 'initial_severity', value: e.target.value }))}
          >
            <option value="">Select severity...</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
        <InputField label="Priority" field="priority" />
      </div>

      {complaintData.ai_risk_justification && (
        <div className="mt-4 p-4 bg-indigo-50 border border-indigo-100 rounded-lg text-sm text-indigo-800">
          <strong className="block mb-1 text-xs uppercase tracking-wider text-indigo-600">AI Risk Assessment</strong>
          {complaintData.ai_risk_justification}
        </div>
      )}

      <div className="mt-8 flex justify-between items-center pt-6 border-t border-slate-100">
        <button className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors">
          Reset Form
        </button>
        <button 
          onClick={handleSave}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors flex items-center gap-2"
        >
          Save Complaint
        </button>
      </div>
    </div>
  );
}

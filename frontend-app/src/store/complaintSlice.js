import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  complaint_source: '',
  customer_name: '',
  product_name: '',
  product_strength_grade: '',
  batch_lot_number: '',
  manufacturing_date: '',
  expiry_date: '',
  quantity_affected: '',
  complaint_type: '',
  complaint_date: '',
  detailed_complaint_description: '',
  initial_severity: '',
  priority: '',
  ai_risk_classification: '',
  ai_risk_justification: ''
};

const complaintSlice = createSlice({
  name: 'complaint',
  initialState,
  reducers: {
    updateField: (state, action) => {
      const { field, value } = action.payload;
      if (state.hasOwnProperty(field)) {
        state[field] = value || '';
      }
    },
    fillExtractedData: (state, action) => {
      return { ...state, ...action.payload };
    },
    resetForm: () => initialState,
  },
});

export const { updateField, fillExtractedData, resetForm } = complaintSlice.actions;
export default complaintSlice.reducer;

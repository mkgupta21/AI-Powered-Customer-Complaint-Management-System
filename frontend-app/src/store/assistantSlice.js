import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isExtracting: false,
  extractionProgress: 0,
  chatHistory: [],
  documentContext: '',
};

const assistantSlice = createSlice({
  name: 'assistant',
  initialState,
  reducers: {
    setExtractionStatus: (state, action) => {
      state.isExtracting = action.payload.isExtracting;
      state.extractionProgress = action.payload.progress;
    },
    setDocumentContext: (state, action) => {
      state.documentContext = action.payload;
    },
    addChatMessage: (state, action) => {
      state.chatHistory.push(action.payload);
    },
    resetAssistant: () => initialState,
  },
});

export const { setExtractionStatus, setDocumentContext, addChatMessage, resetAssistant } = assistantSlice.actions;
export default assistantSlice.reducer;

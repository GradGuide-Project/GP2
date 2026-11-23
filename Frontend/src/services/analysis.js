
import API from './api';

const RESULT_KEY = 'analysisResult';

function getErrorMessage(error) {
  if (!error.response) {
    return 'Cannot connect to the server. Please try again.';
  }

  const detail = error.response.data?.detail;

  if (typeof detail === 'string') {
    return detail;
  }

  if (error.response.status === 401) {
    return 'Your session has expired. Please log in again.';
  }

  return 'Something went wrong. Please try again.';
}

// 1. Upload the CV and extract its text.
export async function uploadCV(file) {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await API.post('/cv/upload', formData);
    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

// 2. Run Hybrid ML analysis.
export async function runHybridAnalysis(resumeId) {
  try {
    const response = await API.post(
      `/analysis/hybrid/resume/${resumeId}`
    );

    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

// 3. Generate personalized Gemini AI recommendations.
export async function generateRecommendations(resumeId) {
  try {
    const response = await API.post(
      `/analysis/hybrid/resume/${resumeId}/recommendations`
    );

    return response.data;
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

// 4. Execute the complete analysis pipeline.
export async function analyzeCV(file, onProgress) {
  onProgress?.(1);

  const upload = await uploadCV(file);
  const resumeId = upload.resume_id;

  if (!resumeId) {
    throw new Error('The server did not return a resume ID.');
  }

  onProgress?.(2);

  const analysis = await runHybridAnalysis(resumeId);

  onProgress?.(3);

  const recommendationResponse =
    await generateRecommendations(resumeId);

  const result = {
    resume_id: resumeId,
    analysis,
    recommendations: recommendationResponse.recommendations,
  };

  saveResult(result);

  onProgress?.(4);

  return result;
}

// 5. Save results for the dashboard pages.
export function saveResult(data) {
  sessionStorage.setItem(RESULT_KEY, JSON.stringify(data));
}

export function getResult() {
  try {
    const data = sessionStorage.getItem(RESULT_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

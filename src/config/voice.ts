/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Professional frontend voice synthesizer for SecurePay AI transactions
 */
export function speakFeedback(text: string) {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    console.warn("[Voice] Web Speech Synthesis API not supported or unavailable.");
    return;
  }

  try {
    // Cancel active/queued utterances to prevent sound overlapping/looping
    window.speechSynthesis.cancel();
  } catch (e) {
    console.warn("[Voice] Failed to cancel previous synthesis stream:", e);
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.95; // professional, natural cadence
  utterance.pitch = 1.0;

  // Search for high-quality female or professional AI-style voices (e.g. Google, Apple, Microsoft Zira)
  const voices = window.speechSynthesis.getVoices();
  const activeVoice = voices.find(v => 
    (v.name.toLowerCase().includes('female') || 
     v.name.toLowerCase().includes('zira') || 
     v.name.toLowerCase().includes('siri') || 
     v.name.toLowerCase().includes('google us english')) && 
    v.lang.startsWith('en')
  ) || voices.find(v => v.lang.startsWith('en'));

  if (activeVoice) {
    utterance.voice = activeVoice;
  }

  // Ensure speech synthesis works even if voices are loaded asynchronously
  if (voices.length === 0) {
    window.speechSynthesis.onvoiceschanged = () => {
      const updatedVoices = window.speechSynthesis.getVoices();
      const backupVoice = updatedVoices.find(v => 
        (v.name.toLowerCase().includes('female') || 
         v.name.toLowerCase().includes('zira') || 
         v.name.toLowerCase().includes('siri') || 
         v.name.toLowerCase().includes('google us english')) && 
        v.lang.startsWith('en')
      ) || updatedVoices.find(v => v.lang.startsWith('en'));
      
      if (backupVoice) {
        utterance.voice = backupVoice;
      }
      console.log(`[Voice Feedback] Speaking (deferred): "${text}"`);
      window.speechSynthesis.speak(utterance);
    };
  } else {
    console.log(`[Voice Feedback] Speaking: "${text}"`);
    window.speechSynthesis.speak(utterance);
  }
}

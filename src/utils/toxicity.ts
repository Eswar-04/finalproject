import { User, Message } from '../types';
import { TOXIC_WORDS } from '../context/AppContext';

export const checkToxicity = (text: string): boolean => {
  if (!text) return false;
  const lowerText = text.toLowerCase();
  return TOXIC_WORDS.some(word => lowerText && word.toLowerCase() && lowerText.includes(word.toLowerCase()));
};

export const censorText = (text: string): string => {
  if (!text) return text;
  let censored = text;
  TOXIC_WORDS.forEach(word => {
    const regex = new RegExp(word, 'gi');
    censored = censored.replace(regex, (match) => '*'.repeat(match.length));
  });
  return censored;
};

export const getToxicityPenalty = (currentStreak: number) => {
  const newStreak = currentStreak + 1;
  let isBanned = false;
  let banUntil: Date | undefined;
  let isPermanentlyBanned = false;
  let isMuted = false;
  let muteExpiresAt: Date | undefined;
  let systemMessage: string | null = null;

  if (newStreak >= 10) {
    isPermanentlyBanned = true;
    isBanned = true;
    systemMessage = "CRITICAL: Your account has been PERMANENTLY BANNED due to reaching a toxicity streak of 10. SocialConnect maintains a zero-tolerance policy for persistent toxic behavior.";
  } else if (newStreak === 5) {
    isBanned = true;
    // 10 minutes ban
    const tenMinutes = 10 * 60 * 1000;
    banUntil = new Date(Date.now() + tenMinutes);
    systemMessage = "Your account has been temporarily banned for 10 minutes due to reaching a toxicity streak of 5. Please reflect on your behavior and maintain a positive environment.";
  } else if (newStreak === 3) {
    systemMessage = "ALERT: Your toxicity streak has reached 3. This is a formal warning from SocialConnect. Further toxic behavior will result in temporary and eventually permanent account restrictions.";
  }

  return {
    newStreak,
    isBanned,
    banUntil,
    isPermanentlyBanned,
    isMuted,
    muteExpiresAt,
    systemMessage
  };
};

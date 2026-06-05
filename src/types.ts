/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TransactionStatus = 'SECURE' | 'BLOCKED' | 'REVIEWING';

export interface UpiTransaction {
  id: string;
  amount: number;
  senderVpa: string;
  receiverVpa: string;
  location: string;
  deviceType: 'MOBILE' | 'DESKTOP';
  riskScore: number; // 0 to 100
  status: TransactionStatus;
  time: string; // e.g., "Just Now", "2m ago"
  date: string; // e.g., "Oct 24, 2023"
  riskFactors: string[];
  riskDescriptions: string[];
  aiInsight: string;
}

export interface ActivityLog {
  id: string;
  type: 'CRITICAL_FRAUD' | 'VERIFICATION' | 'SYSTEM';
  title: string;
  timestamp: string;
  message: string;
  color: string;
}

export interface LeaderboardItem {
  id: string;
  label: string;
  sublabel: string;
  riskScore: number;
  type: 'person' | 'node' | 'device';
}

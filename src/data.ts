import { UpiTransaction, ActivityLog, LeaderboardItem } from './types';

export const initialTransactions: UpiTransaction[] = [
  {
    id: '#UPI-49201-92X',
    amount: 12400.00,
    senderVpa: 'sender.alpha@upi',
    receiverVpa: 'merch_9281_pay',
    location: 'Delhi, India',
    deviceType: 'MOBILE',
    riskScore: 12,
    status: 'SECURE',
    time: 'Just Now',
    date: 'Oct 24, 2023',
    riskFactors: [],
    riskDescriptions: [],
    aiInsight: 'Routine secure purchase pattern with high signature trust.'
  },
  {
    id: '#UPI-49201-84A',
    amount: 48250.00,
    senderVpa: 'rajesh.k@okaxis',
    receiverVpa: 'unknown_user_33',
    location: 'Kolkata, India',
    deviceType: 'MOBILE',
    riskScore: 87,
    status: 'BLOCKED',
    time: '2m ago',
    date: 'Oct 24, 2023',
    riskFactors: ['Unknown Device', 'Unusual Location', 'Suspicious Velocity'],
    riskDescriptions: [
      'Transaction initiated from a brand new iPhone 15 Pro not associated with the user profile.',
      'Access point detected in Kolkata. User\'s primary location is Bangalore.',
      'Fourth high-value transaction attempt within 15 minutes.'
    ],
    aiInsight: 'Pattern resembles typical Account Takeover (ATO) tactics observed in recent regional clusters.'
  },
  {
    id: '#UPI-49201-77P',
    amount: 1499.00,
    senderVpa: 'rajesh.k@okaxis',
    receiverVpa: 'amazon_prime_sub',
    location: 'Bangalore, India',
    deviceType: 'DESKTOP',
    riskScore: 5,
    status: 'SECURE',
    time: '5m ago',
    date: 'Oct 24, 2023',
    riskFactors: [],
    riskDescriptions: [],
    aiInsight: 'Recurring prime subscription verified via continuous device telemetry.'
  },
  {
    id: '#UPI-99026-66X',
    amount: 42500.00,
    senderVpa: 'quickpay.9902@okaxis',
    receiverVpa: 'suspicious_escrow',
    location: 'Unknown/VPN',
    deviceType: 'MOBILE',
    riskScore: 98,
    status: 'BLOCKED',
    time: '14:22',
    date: 'Oct 24, 2023',
    riskFactors: ['VPN Usage', 'High Velocity Spill', 'Mismatched VPA Name'],
    riskDescriptions: [
      'Transaction routed through high-risk VPN node in eastern Europe.',
      'Atypical UPI payment rate exceeding 35,000 INR within 2 minutes static window.',
      'VPA label does not align with national registry certificates for this account.'
    ],
    aiInsight: 'High probability of credential leakage or dynamic overlay attack on UPI client.'
  },
  {
    id: '#UPI-11029-Y3T',
    amount: 1200.00,
    senderVpa: 'rahul.verma@paytm',
    receiverVpa: 'food.delivery@paytm',
    location: 'Delhi, India',
    deviceType: 'MOBILE',
    riskScore: 4,
    status: 'SECURE',
    time: '12:05',
    date: 'Oct 24, 2023',
    riskFactors: [],
    riskDescriptions: [],
    aiInsight: 'Verified merchant payment matching historical lunchtime transaction patterns.'
  },
  {
    id: '#UPI-88392-L99',
    amount: 8990.00,
    senderVpa: 'electronics.store@ybl',
    receiverVpa: 'customer_checkout',
    location: 'Mumbai, India',
    deviceType: 'DESKTOP',
    riskScore: 45,
    status: 'REVIEWING',
    time: '22:45',
    date: 'Oct 23, 2023',
    riskFactors: ['Late Night Activity'],
    riskDescriptions: [
      'High value electronics checkout attempted at 11PM local time, usually out of schedule.'
    ],
    aiInsight: 'Ongoing multi-factor review. Secondary biometric confirmation pending clearance.'
  },
  {
    id: '#UPI-55201-44K',
    amount: 15000.00,
    senderVpa: 'rent.payment@okicici',
    receiverVpa: 'landlord_verified',
    location: 'Bangalore, India',
    deviceType: 'DESKTOP',
    riskScore: 8,
    status: 'SECURE',
    time: '18:30',
    date: 'Oct 23, 2023',
    riskFactors: [],
    riskDescriptions: [],
    aiInsight: 'Standard monthly transaction. Matching recurring tenant profile guidelines.'
  }
];

export const initialActivityLogs: ActivityLog[] = [
  {
    id: 'log-1',
    type: 'CRITICAL_FRAUD',
    title: 'CRITICAL FRAUD',
    timestamp: 'JUST NOW',
    message: 'Suspicious UPI sequence detected from 0x77...1a2 to Merchant_Beta. Auto-freeze initiated.',
    color: 'text-error'
  },
  {
    id: 'log-2',
    type: 'VERIFICATION',
    title: 'VERIFICATION',
    timestamp: '2m AGO',
    message: '2FA challenge issued for transaction $4,200.00. Waiting for biometric response.',
    color: 'text-secondary-fixed'
  },
  {
    id: 'log-3',
    type: 'SYSTEM',
    title: 'SYSTEM',
    timestamp: '12m AGO',
    message: 'AI Model v4.2.1 deployed to edge nodes. Latency reduced by 14%.',
    color: 'text-primary'
  }
];

export const initialLeaderboardItems: LeaderboardItem[] = [
  {
    id: 'lb-1',
    label: 'ID: #88392-X',
    sublabel: 'Velocity: 42 transactions/min',
    riskScore: 98.2,
    type: 'person'
  },
  {
    id: 'lb-2',
    label: 'NODE: Singapore-4',
    sublabel: 'Mismatched Geo-IP signatures',
    riskScore: 85.4,
    type: 'node'
  },
  {
    id: 'lb-3',
    label: 'ID: #11029-A',
    sublabel: 'New device login attempt',
    riskScore: 62.1,
    type: 'device'
  }
];

/* Original ticket records extracted from the supplied HTML. */
const initialTickets = [
  {
    "id": "TKT-001",
    "title": "Unable to access dashboard after login",
    "name": "Sarah Johnson",
    "email": "sarah.johnson@email.com",
    "priority": "High",
    "status": "Open",
    "category": "Technical",
    "tags": [
      "#dashboard",
      "#login-issue"
    ],
    "assignee": "Alex Chen",
    "messages": [
      {
        "author": "🎧 Agent • Alex Chen",
        "text": "Hi Sarah, thank you for reaching out. I'm looking into this issue for you. Can you please tell me which browser you're using...",
        "time": "2:22 PM"
      }
    ],
    "originalCount": 2,
    "updated": "Jan 15",
    "order": 0,
    "changed": 0
  },
  {
    "id": "TKT-002",
    "title": "Billing discrepancy on latest invoice",
    "name": "Michael Rodriguez",
    "email": "michael.r@company.com",
    "priority": "Medium",
    "status": "In Progress",
    "category": "Billing",
    "tags": [
      "#billing",
      "#invoice"
    ],
    "assignee": "Emma Wilson",
    "messages": [
      {
        "author": "🎧 Agent • Emma Wilson",
        "text": "Hi Michael, I've reviewed your account and I can see the discrepancy. The additional $40 charge is for API usage that exceeded your plan limits...",
        "time": "11:45 AM"
      }
    ],
    "originalCount": 2,
    "updated": "Jan 15",
    "order": 1,
    "changed": 0
  },
  {
    "id": "TKT-003",
    "title": "Feature request: Dark mode support",
    "name": "Lisa Park",
    "email": "lisa.park@design.co",
    "priority": "Low",
    "status": "Open",
    "category": "Feature Request",
    "tags": [
      "#feature-request",
      "#ui"
    ],
    "assignee": "Unassigned",
    "messages": [
      {
        "author": "👤 Customer • Lisa Park",
        "text": "Would love to see dark mode support added to the application. Many users have been requesting this feature. It would really improve the user experience...",
        "time": "4:20 PM"
      }
    ],
    "originalCount": 1,
    "updated": "Jan 13",
    "order": 2,
    "changed": 0
  },
  {
    "id": "TKT-004",
    "title": "Critical: Payment processing failure",
    "name": "David Kim",
    "email": "david.kim@enterprise.com",
    "priority": "Urgent",
    "status": "In Progress",
    "category": "Technical",
    "tags": [
      "#critical",
      "#payment",
      "#urgent"
    ],
    "assignee": "Alex Chen",
    "messages": [
      {
        "author": "🎧 Agent • Alex Chen",
        "text": "Hi David, I've escalated this to our engineering team immediately. We're investigating the payment gateway issues and will provide updates every 30 minutes...",
        "time": "9:00 AM"
      }
    ],
    "originalCount": 2,
    "updated": "Jan 15",
    "order": 3,
    "changed": 0
  },
  {
    "id": "TKT-005",
    "title": "Account setup assistance needed",
    "name": "Jennifer Adams",
    "email": "jennifer.adams@startup.io",
    "priority": "Medium",
    "status": "Resolved",
    "category": "General",
    "tags": [
      "#onboarding",
      "#setup"
    ],
    "assignee": "Emma Wilson",
    "messages": [
      {
        "author": "👤 Customer • Jennifer Adams",
        "text": "Perfect! The guide was very helpful and I was able to set everything up. Thank you so much for the assistance!",
        "time": "4:30 PM"
      }
    ],
    "originalCount": 3,
    "updated": "Jan 14",
    "order": 4,
    "changed": 0
  }
];

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: 'Collector' | 'Manager';
  status: 'Active' | 'Inactive';
  area: string;
  lastActive: string;
  initials: string;
}

export const mockStaff: Staff[] = [
  {
    id: '1',
    name: 'Marcus Miller',
    email: 'marcus@smartbin.kh',
    role: 'Collector',
    status: 'Active',
    area: 'Phnom Penh Central',
    lastActive: '12 mins ago',
    initials: 'MM',
  },
  {
    id: '2',
    name: 'Sarah Taylor',
    email: 'sarah@smartbin.kh',
    role: 'Manager',
    status: 'Active',
    area: 'Regional Operations',
    lastActive: '4 hours ago',
    initials: 'ST',
  },
  {
    id: '3',
    name: 'Robert Lee',
    email: 'robert@smartbin.kh',
    role: 'Collector',
    status: 'Inactive',
    area: 'Battambang Zone',
    lastActive: '2 days ago',
    initials: 'RL',
  },
  {
    id: '4',
    name: 'Sophea Chan',
    email: 'sophea@smartbin.kh',
    role: 'Collector',
    status: 'Active',
    area: 'Siem Reap',
    lastActive: '28 mins ago',
    initials: 'SC',
  },
];
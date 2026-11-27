import type { ListCategory, Settings } from '../types';

export const DEFAULT_SETTINGS: Settings = {
  sound: true,
  music: false,
  volume: 0.7,
  animation: true,
  reducedMotion: false,
  theme: 'strawberry',
};

export function createSeedLists(): ListCategory[] {
  return [
    {
      id: 'classroom',
      name: 'Classroom',
      lists: [
        { id: 'class-students', name: 'Student names', items: ['Aisha', 'Ben', 'Chloe', 'Diego', 'Elena', 'Farid'] },
        { id: 'class-groups', name: 'Group members', items: ['Group 1', 'Group 2', 'Group 3', 'Group 4'] },
        { id: 'class-qa', name: 'Q&A', items: ['Student 1', 'Student 2', 'Student 3', 'Student 4'] },
        {
          id: 'class-questions',
          name: 'Questions',
          items: [
            'What is your favorite book?',
            'Explain the last topic in one sentence',
            'Ask a question to the class',
            'Share a fun fact',
          ],
        },
        { id: 'class-activities', name: 'Activities', items: ['Pop quiz', 'Think-pair-share', 'Gallery walk', 'Exit ticket'] },
      ],
    },
    {
      id: 'friends',
      name: 'Friends',
      lists: [
        { id: 'friends-names', name: 'Names', items: ['Alex', 'Sam', 'Jordan', 'Riley', 'Taylor'] },
        { id: 'friends-food', name: 'Food', items: ['Pizza', 'Burger', 'Sushi', 'Pasta', 'Tacos'] },
        { id: 'friends-activities', name: 'Activities', items: ['Board games', 'Movie night', 'Karaoke', 'Walk', 'Cook together'] },
        { id: 'friends-movies', name: 'Movies', items: ['Comedy', 'Horror', 'Animation', 'Sci-fi', 'Romance'] },
        { id: 'friends-challenges', name: 'Challenges', items: ['Sing', 'Dance', 'Tell a joke', 'Do an impression'] },
      ],
    },
    {
      id: 'events',
      name: 'Events',
      lists: [
        { id: 'events-prizes', name: 'Prize winners', items: ['Grand prize', 'Second prize', 'Third prize', 'Bonus gift'] },
        { id: 'events-people', name: 'Participants', items: ['Person A', 'Person B', 'Person C', 'Person D'] },
        { id: 'events-draw', name: 'Lucky draw', items: ['Ticket 1', 'Ticket 2', 'Ticket 3', 'Ticket 4', 'Ticket 5'] },
        { id: 'events-teams', name: 'Game participants', items: ['Team Red', 'Team Blue', 'Team Green', 'Team Yellow'] },
      ],
    },
    {
      id: 'food',
      name: 'Food',
      lists: [
        { id: 'food-restaurants', name: 'Restaurants', items: ['Noodle bar', 'Corner cafe', 'Pizza place', 'Salad spot'] },
        { id: 'food-meals', name: 'Food', items: ['Pizza', 'Burger', 'Sushi', 'Pasta'] },
        { id: 'food-drinks', name: 'Drinks', items: ['Iced tea', 'Lemonade', 'Hot cocoa', 'Sparkling water'] },
        { id: 'food-desserts', name: 'Desserts', items: ['Ice cream', 'Brownie', 'Fruit', 'Mochi'] },
      ],
    },
  ];
}

export function uid(): string {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj?.randomUUID) return cryptoObj.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

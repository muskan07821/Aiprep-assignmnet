import { nanoid } from 'nanoid';

export const db = {
  questions: [],   // { id, userId, question, answerId|null, createdAt }
  answers: []      // { id, text, visualization, createdAt }
};

export const makeId = (prefix) => `${prefix}_${nanoid(8)}`;


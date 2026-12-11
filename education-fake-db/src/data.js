import { randomUUID } from "node:crypto";

const teacher = { id: randomUUID(), name: "Ayşe Yılmaz", subject: "Matematik" };
const students = ["Ece Demir", "Can Kaya", "Deniz Arslan", "Mert Şahin", "Elif Çelik"]
  .map(name => ({ id: randomUUID(), name }));

export const db = {
  teachers: [teacher],
  students,
  classes: [{
    id: randomUUID(),
    name: "5-A",
    grade: 5,
    teacherId: teacher.id,
    studentIds: students.map(student => student.id)
  }]
};

export function classView(classroom) {
  return {
    ...classroom,
    teacher: db.teachers.find(item => item.id === classroom.teacherId) ?? null,
    students: classroom.studentIds
      .map(id => db.students.find(item => item.id === id))
      .filter(Boolean)
  };
}

export function createId() {
  return randomUUID();
}

export interface Teacher {
  id: string;
  name: string;
  subject: string | null;
}

export interface Student {
  id: string;
  name: string;
}

export interface Classroom {
  id: string;
  name: string;
  grade: number;
  teacherId: string | null;
  studentIds: string[];
  teacher: Teacher | null;
  students: Student[];
}

export function useEducationApi() {
  const apiBase = useRuntimeConfig().public.apiBaseURL as string;

  function request<T>(path: string, options: Record<string, any> = {}) {
    return $fetch<T>(`${apiBase}/education/${path}`, options);
  }

  return {
    getClasses: () => request<Classroom[]>("classes"),
    getTeachers: () => request<Teacher[]>("teachers"),
    getStudents: () => request<Student[]>("students"),
    createClass: (body: { name: string; grade: number }) =>
      request<Classroom>("classes", { method: "POST", body }),
    createTeacher: (body: { name: string; subject: string | null }) =>
      request<Teacher>("teachers", { method: "POST", body }),
    createStudent: (body: { name: string }) =>
      request<Student>("students", { method: "POST", body }),
    assignTeacher: (body: { classId: string; teacherId: string }) =>
      request<Classroom>("assign-teacher", { method: "POST", body }),
    assignStudent: (body: { classId: string; studentId: string }) =>
      request<Classroom>("assign-student", { method: "POST", body }),
    unassignStudent: (body: { classId: string; studentId: string }) =>
      request<Classroom>("unassign-student", { method: "POST", body })
  };
}

import { createServer } from "node:http";
import { db, classView, createId } from "./data.js";

const port = Number(process.env.PORT ?? 3001);
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function respond(response, status, value) {
  response.writeHead(status, { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(value, null, 2));
}

async function readBody(request) {
  let raw = "";
  for await (const chunk of request) {
    raw += chunk;
    if (raw.length > 1_000_000) throw new Error("İstek gövdesi çok büyük.");
  }
  if (!raw) return {};
  try { return JSON.parse(raw); }
  catch { throw new Error("İstek gövdesi geçerli JSON değil."); }
}

function requireName(value, field = "name") {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${field} boş olmayan bir metin olmalı.`);
  return value.trim();
}

function findClass(id) { return db.classes.find(item => item.id === id); }

const server = createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    response.writeHead(204, corsHeaders);
    return response.end();
  }

  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
  const path = url.pathname.split("/").filter(Boolean);

  try {
    if (request.method === "GET" && url.pathname === "/health") return respond(response, 200, { status: "ok" });
    if (request.method === "GET" && url.pathname === "/api/teachers") return respond(response, 200, db.teachers);
    if (request.method === "POST" && url.pathname === "/api/teachers") {
      const body = await readBody(request);
      const item = { id: createId(), name: requireName(body.name), subject: body.subject?.trim() || null };
      db.teachers.push(item);
      return respond(response, 201, item);
    }
    if (request.method === "GET" && url.pathname === "/api/students") return respond(response, 200, db.students);
    if (request.method === "POST" && url.pathname === "/api/students") {
      const body = await readBody(request);
      const item = { id: createId(), name: requireName(body.name) };
      db.students.push(item);
      return respond(response, 201, item);
    }
    if (request.method === "GET" && url.pathname === "/api/classes") return respond(response, 200, db.classes.map(classView));
    if (request.method === "POST" && url.pathname === "/api/classes") {
      const body = await readBody(request);
      const grade = Number(body.grade);
      if (!Number.isInteger(grade) || grade < 1) throw new Error("grade pozitif bir tam sayı olmalı.");
      const item = { id: createId(), name: requireName(body.name), grade, teacherId: null, studentIds: [] };
      db.classes.push(item);
      return respond(response, 201, classView(item));
    }

    if (path[0] === "api" && path[1] === "classes" && path[2]) {
      const classroom = findClass(path[2]);
      if (!classroom) return respond(response, 404, { error: "Sınıf bulunamadı." });
      if (request.method === "GET" && path.length === 3) return respond(response, 200, classView(classroom));
      if (request.method === "POST" && path[3] === "teacher") {
        const { teacherId } = await readBody(request);
        if (!db.teachers.some(item => item.id === teacherId)) return respond(response, 404, { error: "Öğretmen bulunamadı." });
        classroom.teacherId = teacherId;
        return respond(response, 200, classView(classroom));
      }
      if (request.method === "DELETE" && path[3] === "teacher") {
        classroom.teacherId = null;
        return respond(response, 200, classView(classroom));
      }
      if (request.method === "POST" && path[3] === "students") {
        const { studentId } = await readBody(request);
        if (!db.students.some(item => item.id === studentId)) return respond(response, 404, { error: "Öğrenci bulunamadı." });
        if (classroom.studentIds.includes(studentId)) return respond(response, 409, { error: "Öğrenci bu sınıfa zaten atanmış." });
        if (classroom.studentIds.length >= 5) return respond(response, 409, { error: "Bir sınıfa en fazla 5 öğrenci atanabilir." });
        classroom.studentIds.push(studentId);
        return respond(response, 200, classView(classroom));
      }
      if (request.method === "DELETE" && path[3] === "students" && path[4]) {
        classroom.studentIds = classroom.studentIds.filter(id => id !== path[4]);
        return respond(response, 200, classView(classroom));
      }
    }

    return respond(response, 404, { error: "Adres bulunamadı." });
  } catch (error) {
    return respond(response, 400, { error: error.message });
  }
});

server.listen(port, () => {
  console.log(`Education Fake DB API çalışıyor: http://localhost:${port}`);
  console.log(`Örnek sınıf: http://localhost:${port}/api/classes`);
});

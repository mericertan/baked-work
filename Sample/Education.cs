using Baked.Communication;
using Newtonsoft.Json;

namespace Sample;

/// <summary>Proxies education operations from the Baked API to Education Fake DB.</summary>
public class Education(IClient<Education> _client)
{
    public Task<List<ClassroomDto>> GetClasses() => Get<List<ClassroomDto>>("api/classes");
    public Task<List<TeacherDto>> GetTeachers() => Get<List<TeacherDto>>("api/teachers");
    public Task<List<StudentDto>> GetStudents() => Get<List<StudentDto>>("api/students");

    public Task<ClassroomDto> CreateClass(string name, int grade) =>
        Post<ClassroomDto>("api/classes", new { name, grade });

    public Task<TeacherDto> CreateTeacher(string name, string? subject) =>
        Post<TeacherDto>("api/teachers", new { name, subject });

    public Task<StudentDto> CreateStudent(string name) =>
        Post<StudentDto>("api/students", new { name });

    public Task<ClassroomDto> AssignTeacher(string classId, string teacherId) =>
        Post<ClassroomDto>($"api/classes/{Escape(classId)}/teacher", new { teacherId });

    public Task<ClassroomDto> AssignStudent(string classId, string studentId) =>
        Post<ClassroomDto>($"api/classes/{Escape(classId)}/students", new { studentId });

    public Task<ClassroomDto> UnassignStudent(string classId, string studentId) =>
        Delete<ClassroomDto>($"api/classes/{Escape(classId)}/students/{Escape(studentId)}");

    async Task<T> Get<T>(string path)
    {
        var response = await _client.Send(new(path, HttpMethod.Get));
        return JsonConvert.DeserializeObject<T>(response.Content)!;
    }

    async Task<T> Post<T>(string path, object body)
    {
        var response = await _client.Send(new(path, HttpMethod.Post, new(body)));
        return JsonConvert.DeserializeObject<T>(response.Content)!;
    }

    async Task<T> Delete<T>(string path)
    {
        var response = await _client.Send(new(path, HttpMethod.Delete));
        return JsonConvert.DeserializeObject<T>(response.Content)!;
    }

    static string Escape(string value) => Uri.EscapeDataString(value);
}

public record TeacherDto(string Id, string Name, string? Subject);
public record StudentDto(string Id, string Name);
public record ClassroomDto(
    string Id,
    string Name,
    int Grade,
    string? TeacherId,
    List<string> StudentIds,
    TeacherDto? Teacher,
    List<StudentDto> Students);
